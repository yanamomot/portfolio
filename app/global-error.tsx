'use client';

import { useEffect } from 'react';
import { INK, PAPER, PRINT, RULE } from '@/lib/palette';

type GlobalErrorProps = { error: Error & { digest?: string }; reset: () => void };

/* The root layout itself failed, so nothing of the site may be imported here: not its styles, its fonts or its content.
   The words are those of src/content/lost.ts, the address that of src/content/common.ts; the colours are the literals of src/lib/palette.ts (--i-paper, --i-print, --i-ink and --i-rule). */
const EMAIL = 'yana.momot.dev@gmail.com';

const action = { font: 'inherit', fontSize: '1.375rem', fontWeight: 700, color: INK, background: 'none', border: 0, padding: 0, cursor: 'pointer' } as const;

/** The error screen for a failure of the root layout: its own html and body, inline styles, the system font. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  /* the build also renders this screen once on the server, where there is no address yet */
  const body = `Page: ${typeof window === 'undefined' ? '' : window.location.href}${error.digest ? `\nError: ${error.digest}` : ''}`;
  const report = `mailto:${EMAIL}?subject=${encodeURIComponent('Site error')}&body=${encodeURIComponent(body)}`;

  return (
    <html lang="en">
      <head>
        <title>Something broke – Yana Momot</title>
      </head>
      <body style={{ margin: 0, background: PAPER, color: PRINT, fontFamily: 'system-ui, sans-serif', lineHeight: 1.5 }}>
        <main style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 24px' }}>
          <h1 style={{ margin: 0, fontSize: '2.125rem', fontWeight: 650, lineHeight: 1.25 }}>Something broke on my side.</h1>
          <p style={{ margin: '48px 0 0', paddingTop: 24, borderTop: `1px solid ${RULE}`, fontSize: '1.375rem' }}>
            It may be a one-off. If it keeps happening, I’d like to know.
          </p>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 32px', fontSize: '1.375rem' }}>
            <button type="button" style={action} onClick={reset}>
              Try again
            </button>
            <a href={report} style={{ color: PRINT, fontWeight: 600 }}>
              Tell me about it
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}

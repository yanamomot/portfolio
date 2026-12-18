'use client';

import { useEffect } from 'react';
import { mailtoHref } from '@/content/common';
import { SITE_ERROR, reportBody } from '@/content/lost';
import { INK, PAPER, PRINT, RULE } from '@/lib/palette';

type GlobalErrorProps = { error: Error & { digest?: string }; reset: () => void };

/* The root layout itself failed, so its styles and fonts are not here, and with them the CSS tokens: every value is a
   literal. Plain constants are safe to import: the words of src/content/lost.ts, the email of src/content/common.ts
   and the colours of src/lib/palette.ts (--i-paper, --i-print, --i-ink and --i-rule). Sizes are the tokens' values:
   1.375rem is --fs-22, 2.125rem is --fs-34; weights 600 and 700 are --fw-600 and --fw-700. */
const action = { font: 'inherit', fontSize: '1.375rem', fontWeight: 700, color: INK, background: 'none', border: 0, padding: 0, cursor: 'pointer' } as const;

/** The error screen for a failure of the root layout: its own html and body, inline styles, the system font. */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  /* the build also renders this screen once on the server, where there is no address yet */
  const report = mailtoHref(SITE_ERROR.subject, reportBody(typeof window === 'undefined' ? '' : window.location.href, error.digest));

  return (
    <html lang="en">
      <head>
        <title>{SITE_ERROR.title}</title>
      </head>
      <body style={{ margin: 0, background: PAPER, color: PRINT, fontFamily: 'system-ui, sans-serif', lineHeight: 1.5 }}>
        <main style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 24px' }}>
          <h1 style={{ margin: 0, fontSize: '2.125rem', fontWeight: 600, lineHeight: 1.25 }}>{SITE_ERROR.heading}</h1>
          <p style={{ margin: '48px 0 0', paddingTop: 24, borderTop: `1px solid ${RULE}`, fontSize: '1.375rem' }}>{SITE_ERROR.line}</p>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 32px', fontSize: '1.375rem' }}>
            <button type="button" style={action} onClick={reset}>
              {SITE_ERROR.retry}
            </button>
            <a href={report} style={{ color: PRINT, fontWeight: 600 }}>
              {SITE_ERROR.report}
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}

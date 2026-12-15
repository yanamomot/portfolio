import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Atkinson_Hyperlegible_Next } from 'next/font/google';
import { SKIP_LABEL } from '@/content/common';
import { PAPER } from '@/lib/palette';
import { siteUrl } from '@/lib/site-url';
import { SiteFrame } from '@/site/SiteFrame';
import '@/pen/pen.css';
import './globals.css';

/* Atkinson Hyperlegible Next (SIL OFL 1.1, Braille Institute) as one variable family for everything that is printed.
   Her handwriting is never a font: it is the pen's own lettering, drawn by HandTitle.
   adjustFontFallback off: Next has no stored metrics for this family, so it cannot build a size-matched fallback and
   says so as a build error; the system font stands in while it loads, and the measured shift is tiny (CLS ≤ 0.014). */
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ['latin'], variable: '--font-atkinson', display: 'swap', adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  /* each page sets its own title, description, canonical, Open Graph and Twitter fields (lib/page-metadata.ts) */
};

/* themeColor = --i-paper (app/globals.css): the browser's chrome takes a literal colour */
export const viewport: Viewport = { themeColor: PAPER, colorScheme: 'light' };

type RootLayoutProps = { children: ReactNode };

export default function RootLayout({ children }: RootLayoutProps) {
  /* suppressHydrationWarning: the inline script below adds a class to <html> before hydration */
  return (
    <html lang="en" suppressHydrationWarning className={atkinson.variable}>
      <head>
        {/* pen.css holds a drawing back from the first paint only when scripts run (without them it stays visible), and
            for 1.5 s at most: if the page's scripts are still loading then, pen-late shows the drawing as the server drew it */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('pen-late')},1500)",
          }}
        />
      </head>
      <body>
        {/* the first stop of the Tab path: lands on <main> (WCAG 2.4.1) */}
        <a className="skip-link" href="#top">
          {SKIP_LABEL}
        </a>
        <SiteFrame>{children}</SiteFrame>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

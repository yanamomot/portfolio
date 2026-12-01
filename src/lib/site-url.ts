const configured = process.env.NEXT_PUBLIC_SITE_URL;

/* A production build without the variable bakes http://localhost:3000 into the sitemap, robots.txt, canonical and
   og:url, so say it loudly. Dev keeps the silent fallback. The build runs in several workers: one message each is fine. */
if (!configured && process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE === 'phase-production-build') {
  console.warn(
    '\n[site-url] NEXT_PUBLIC_SITE_URL is not set: sitemap, robots, canonical and og:url will point to http://localhost:3000. Set it to the production origin before building.\n',
  );
}

/** Where the site lives (set NEXT_PUBLIC_SITE_URL in production); the fallback is the local dev server. No trailing slash. */
export const siteUrl = (configured || 'http://localhost:3000').replace(/\/+$/, '');

/** Open Graph block of a page. A page's own `openGraph` replaces the layout's whole object, so it carries the shared fields too; `path` resolves against `metadataBase`. */
export const pageOpenGraph = (path: string) => ({ type: 'website' as const, siteName: 'Yana Momot', locale: 'en', url: path });

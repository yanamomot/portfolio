import { PHASE_PRODUCTION_BUILD } from 'next/constants';

const configured = process.env.NEXT_PUBLIC_SITE_URL;
/* Vercel's system variable: the production domain without the scheme, set at build time (Automatically expose System Environment Variables). */
const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/* A production build with neither variable would bake http://localhost:3000 into the sitemap, robots.txt, canonical and
   og:url, so it fails. Only `next dev` falls back to localhost. */
if (!configured && !vercelProduction && process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
  throw new Error('Neither NEXT_PUBLIC_SITE_URL nor VERCEL_PROJECT_PRODUCTION_URL is set: set NEXT_PUBLIC_SITE_URL to the production origin before building.');
}

/** Where the site lives: NEXT_PUBLIC_SITE_URL, else Vercel's production domain, else the local dev server. No trailing slash. */
export const siteUrl = (configured || (vercelProduction ? `https://${vercelProduction}` : 'http://localhost:3000')).replace(/\/+$/, '');

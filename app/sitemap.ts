import type { MetadataRoute } from 'next';
import { CASE_META } from '@/content/case';
import { ROUTES } from '@/content/common';
import { siteUrl } from '@/lib/site-url';

export const dynamic = 'force-static';

/* Only the case keeps a true date of its last change (CASE_META.modified). The other pages get none: the build date
   would change with every deploy, and search engines stop trusting lastmod across the site once it proves wrong. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(ROUTES).map((path) =>
    path === ROUTES.case ? { url: `${siteUrl}${path}`, lastModified: CASE_META.modified } : { url: `${siteUrl}${path}` },
  );
}

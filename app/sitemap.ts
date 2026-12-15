import type { MetadataRoute } from 'next';
import { ROUTES } from '@/content/common';
import { siteUrl } from '@/lib/site-url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(ROUTES).map((path) => ({ url: `${siteUrl}${path}` }));
}

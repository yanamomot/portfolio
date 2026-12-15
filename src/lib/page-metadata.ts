import type { Metadata } from 'next';
import { BRAND, type Route } from '@/content/common';

type PageMetadata = { title: string; description: string; path: Route };

/** A page's title, description, canonical address and its Open Graph and Twitter fields. The preview image comes from the page's opengraph-image file. */
export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: BRAND, locale: 'en_GB', title, description, url: path },
    twitter: { card: 'summary_large_image', title, description },
  };
}

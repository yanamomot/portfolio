import type { Metadata } from 'next';
import { BRAND, type Route } from '@/content/common';

/** `article`: the page is an article (the case study), with the dates it was first published and last changed. */
type PageMetadata = { title: string; description: string; path: Route; article?: { published: string; modified: string } };

/** A page's title, description, canonical address and its Open Graph and Twitter fields. The preview image comes from the page's opengraph-image file. */
export function pageMetadata({ title, description, path, article }: PageMetadata): Metadata {
  const shared = { siteName: BRAND, locale: 'en_US', title, description, url: path };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: article
      ? { ...shared, type: 'article', publishedTime: article.published, modifiedTime: article.modified }
      : { ...shared, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

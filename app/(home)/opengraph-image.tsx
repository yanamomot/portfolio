import { HOME_META } from '@/content/home';
import { OG_CONTENT_TYPE, OG_SIZE, ogAlt, ogImage } from '@/og/ogImage';

export const alt = ogAlt(HOME_META.og);
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const dynamic = 'force-static';

export default function Image() {
  return ogImage(HOME_META.og);
}

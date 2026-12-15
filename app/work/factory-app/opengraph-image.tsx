import { CASE_META } from '@/content/case';
import { OG_CONTENT_TYPE, OG_SIZE, ogAlt, ogImage } from '@/og/ogImage';

export const alt = ogAlt(CASE_META.og);
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const dynamic = 'force-static';

export default function Image() {
  return ogImage(CASE_META.og);
}

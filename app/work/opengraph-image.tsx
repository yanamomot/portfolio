import { WORK } from "@/content/site/work";
import { OG_SIZE, OG_TYPE, ogImage } from "@/site/og/og-image";

export const alt = "Selected work by Yana Momot, Lead Frontend Developer";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function OpengraphImage() {
  /* the title carries invisible word joiners; the image font has no glyph for them */
  return ogImage(WORK.hero.title.replace(/\u2060/g, ""));
}

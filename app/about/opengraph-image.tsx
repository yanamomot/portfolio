import { ABOUT_HERO } from "@/content/site/about";
import { OG_SIZE, OG_TYPE, ogImage } from "@/site/og/og-image";

export const alt = "About Yana Momot, Lead Frontend Developer";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function OpengraphImage() {
  return ogImage(ABOUT_HERO.title);
}

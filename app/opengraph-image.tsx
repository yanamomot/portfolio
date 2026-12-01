import { HOME } from "@/content/site/home";
import { OG_SIZE, OG_TYPE, ogImage } from "@/site/og/og-image";

export const alt = "Yana Momot, Lead Frontend Developer: I understand the problem before I write the code";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function OpengraphImage() {
  return ogImage(`${HOME.hero.title.plain} ${HOME.hero.title.accent}`);
}

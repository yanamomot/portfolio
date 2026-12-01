import { CASE_HEADER } from "@/content/site/case";
import { OG_SIZE, OG_TYPE, ogImage } from "@/site/og/og-image";

export const alt = "Production ERP case study by Yana Momot, Lead Frontend Developer";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function OpengraphImage() {
  return ogImage(CASE_HEADER.title);
}

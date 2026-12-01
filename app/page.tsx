import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site-url";
import { HomeHero } from "@/site/home/HomeHero";
import { SelectedWork } from "@/site/home/SelectedWork";
import { Thesis } from "@/site/home/Thesis";
import { HowIWork } from "@/site/home/HowIWork";
import { References } from "@/site/home/References";
import { Practical } from "@/site/home/Practical";
import { CtaBlock } from "@/site/CtaBlock";

export const metadata: Metadata = {
  title: { absolute: "Yana Momot · Lead Frontend Developer, React and TypeScript" },
  description:
    "I understand the problem before I write the code. For two years I led the frontend of a production ERP, from the first commit. Moving to Finland, I need work-permit sponsorship.",
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph("/"),
};

/* Home: hero, selected work, thesis (#why), how I work (#work), references, the
   practical part, then the one contact block (#contact). */
export default function Page() {
  return (
    <main id="top" tabIndex={-1}>
      <HomeHero />
      <SelectedWork />
      <Thesis />
      <HowIWork />
      <References />
      <Practical />
      <CtaBlock />
    </main>
  );
}

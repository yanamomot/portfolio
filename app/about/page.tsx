import type { Metadata } from 'next';
import { pageOpenGraph } from '@/lib/site-url';
import { AboutFaq } from '@/site/about/AboutFaq';
import { AboutHero } from '@/site/about/AboutHero';
import { Bio } from '@/site/about/Bio';
import { DesignSystem } from '@/site/about/DesignSystem';
import { KeyFacts } from '@/site/about/KeyFacts';
import { Recommendations } from '@/site/about/Recommendations';
import { UsefulTo } from '@/site/about/UsefulTo';
import { CtaBlock } from '@/site/CtaBlock';

export const metadata: Metadata = {
  title: 'About',
  description: 'A frontend lead moving to Finland: two years of commercial React and TypeScript, most of it leading the frontend of a production ERP.',
  alternates: { canonical: '/about' },
  openGraph: pageOpenGraph('/about'),
};

/* About: the pine hero with the facts card, teams I fit, why the design system stays current, the bio, key facts,
   references, FAQ, then the contact block. */
export default function AboutPage() {
  return (
    <main id="top" tabIndex={-1}>
      <AboutHero />
      <UsefulTo />
      <DesignSystem />
      <Bio />
      <KeyFacts />
      <Recommendations />
      <AboutFaq />
      <CtaBlock />
    </main>
  );
}

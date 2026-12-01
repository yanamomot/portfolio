import type { Metadata } from 'next';
import { pageOpenGraph } from '@/lib/site-url';
import { CASE_BODY, CASE_SECTIONS } from '@/content/site/case';
import { CaseHeader } from '@/site/case/CaseHeader';
import { CASE_EVIDENCE } from '@/site/case/evidence';
import { CaseSection } from '@/site/case/ReadingH2';
import { ReadingLayout } from '@/site/case/ReadingLayout';
import { NextWork } from '@/site/case/NextWork';
import { CtaBlock } from '@/site/CtaBlock';

export const metadata: Metadata = {
  title: 'Production ERP case study',
  description: 'One web app follows each mattress, from recipe to loaded truck: the React frontend of a production ERP, by the lead frontend developer.',
  alternates: { canonical: '/work/factory-erp' },
  openGraph: pageOpenGraph('/work/factory-erp'),
};

/* The ERP case: the pine header, then the "On this page" rail beside the reading column, the
   next card from Work and the CTA. The evidence of each section (map and panels, sandbox, decisions, charts) is mounted
   in its `data-slot` (src/site/case/evidence.tsx). */
export default function FactoryErpPage() {
  return (
    <main id="top" tabIndex={-1}>
      <CaseHeader />
      <ReadingLayout sections={CASE_SECTIONS}>
        {CASE_SECTIONS.map((s) => (
          <CaseSection key={s.id} section={s} evidence={CASE_EVIDENCE[s.id]}>
            {CASE_BODY[s.id] ? <p>{CASE_BODY[s.id]}</p> : null}
          </CaseSection>
        ))}
      </ReadingLayout>
      <NextWork />
      <CtaBlock />
    </main>
  );
}

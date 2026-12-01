import type { Metadata } from 'next';
import { pageOpenGraph } from '@/lib/site-url';
import { CtaBlock } from '@/site/CtaBlock';
import { WorkBrowser } from '@/site/work/WorkBrowser';
import { WorkHero } from '@/site/work/WorkHero';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Work',
  description: 'Selected work, 2024\u20132026: one production ERP in depth, and the commercial sites built around it.',
  alternates: { canonical: '/work' },
  openGraph: pageOpenGraph('/work'),
};

/* Work: a light head, the ERP card, two projects with a screen, then the two without one. Static, hover only. */
export default function WorkPage() {
  return (
    <main id="top" tabIndex={-1}>
      <section className={styles.section}>
        <div className={styles.wrap}>
          <WorkHero />
          <WorkBrowser />
        </div>
      </section>
      <CtaBlock />
    </main>
  );
}

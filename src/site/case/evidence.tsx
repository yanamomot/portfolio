import type { ReactNode } from 'react';
import { BeforeAfter } from '@/components/diagrams/BeforeAfter';
import { CALLOUTS as FLOOR } from '@/components/tours/floor/beats';
import { CALLOUTS as PLANNER } from '@/components/tours/planner/beats';
import { CALLOUTS as RECIPES } from '@/components/tours/recipes/beats';
import { Architecture } from '@/components/case/Architecture';
import { Decisions } from '@/components/case/decisions/Decisions';
import { Lessons } from '@/components/case/lessons/Lessons';
import { MapSection } from '@/components/case/map/MapSection';
import { LazySandbox } from '@/components/case/sandbox/lazy';
import { CASE_TESTIMONIAL } from '@/content/site/case';
import { Canvas } from '@/ui/Canvas';
import { Quote } from '@/ui/Quote';
import { CommitShare } from './CommitShare';
import { KioskFrame } from './KioskFrame';
import { Lightbox } from './Lightbox';
import { Outcome } from './Outcome';
import styles from './evidence.module.css';

/** The real captures the case shows, with the words of the tour callout that explains each (alt: the frame, not the caption). */
const SHOTS = {
  product: [
    { src: '/tours/planner/before', alt: 'The truck planner on demo data', title: 'The truck planner', caption: PLANNER.overview },
    { src: '/tours/recipes/after', alt: 'The recipe editor after a version is published, on demo data', title: 'The recipe editor', caption: RECIPES.publish },
  ],
  try: [
    { src: '/tours/floor/office-out-of-sequence', alt: 'The office scan view refusing a scan that is out of sequence', title: 'The office view of a refused scan', caption: FLOOR.office },
    { src: '/tours/floor/kiosk-good', alt: 'The shop-floor kiosk answering GOOD SCAN', title: 'The kiosk answering a scan', caption: FLOOR.event },
  ],
} as const;

function Shots({ shots }: { shots: readonly { src: string; alt: string; title: string; caption: string }[] }) {
  return (
    <ul className={styles.shots}>
      {shots.map((s) => (
        <li key={s.src}>
          <Lightbox {...s} />
        </li>
      ))}
    </ul>
  );
}

/** The evidence of each case section, mounted in the section's slot (ReadingH2). A canvas wraps each block. */
export const CASE_EVIDENCE: Record<string, ReactNode> = {
  'c-challenge': (
    <Canvas className={styles.block}>
      <BeforeAfter />
    </Canvas>
  ),
  'c-outcome': <Outcome />,
  'c-approach': (
    <Canvas className={styles.block}>
      <Architecture />
    </Canvas>
  ),
  'c-product': (
    <>
      <Canvas className={styles.block}>
        <MapSection />
      </Canvas>
      <Shots shots={SHOTS.product} />
    </>
  ),
  'c-calls': <Decisions after={{ scan: <KioskFrame /> }} />,
  'c-try': (
    <>
      <Canvas tone="dark" className={styles.block}>
        <LazySandbox />
      </Canvas>
      <Shots shots={SHOTS.try} />
    </>
  ),
  'c-bugs': <Lessons part="bugs" />,
  'c-lessons': <Lessons part="lessons" />,
  'c-own': (
    <Canvas className={styles.block}>
      <CommitShare />
    </Canvas>
  ),
  'c-team': <Quote size="lead" text={CASE_TESTIMONIAL.text} name={CASE_TESTIMONIAL.name} role={CASE_TESTIMONIAL.role} />,
};

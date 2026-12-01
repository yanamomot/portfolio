import type { ReactNode } from 'react';
import { CASE_LEADS, EVIDENCE_SLOTS, type CaseSectionDef } from '@/content/site/case';
import { Eyebrow } from '@/ui/Eyebrow';
import styles from './ReadingH2.module.css';

/** A section head: the eyebrow, then the H2 at the page's H2 size. */
function ReadingH2({ id, eyebrow, children }: { id: string; eyebrow: string; children: ReactNode }) {
  return (
    <>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className={styles.h2}>
        {children}
      </h2>
    </>
  );
}

/** One reading section: anchor id for the rail, eyebrow and H2, the lead where there is one, the copy, and the slot where the section's evidence (map, tours, sandbox, charts) is mounted. */
export function CaseSection({ section, children, evidence }: { section: CaseSectionDef; children: ReactNode; evidence?: ReactNode }) {
  const titleId = `${section.id}-title`;
  const lead = CASE_LEADS[section.id];
  return (
    <section id={section.id} aria-labelledby={titleId} className={styles.section}>
      <ReadingH2 id={titleId} eyebrow={section.eyebrow}>
        {section.title}
      </ReadingH2>
      {lead && <p className={styles.lead}>{lead}</p>}
      <div className={styles.copy}>{children}</div>
      {EVIDENCE_SLOTS.has(section.id) && (
        <div data-slot={section.id} className={styles.slot}>
          {evidence}
        </div>
      )}
    </section>
  );
}

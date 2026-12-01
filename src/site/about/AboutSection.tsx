import type { ReactNode } from 'react';
import { Eyebrow } from '@/ui/Eyebrow';
import { Reveal } from '@/ui/Reveal';
import styles from './AboutSection.module.css';

type Props = { id?: string; labelId: string; eyebrow?: string; title: string; lead?: ReactNode; /** A smaller top gap: follows a section on the same ground. */ flush?: boolean; children: ReactNode };

/** The 5 / 7 split used by the bio and the key facts: eyebrow, h2 and lead on the left, the content on the right. */
export function AboutSection({ id, labelId, eyebrow, title, lead, flush, children }: Props) {
  return (
    <section id={id} className={flush ? `${styles.section} ${styles.flush}` : styles.section} aria-labelledby={labelId}>
      <div className={styles.grid}>
        <Reveal>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 id={labelId} className={styles.title}>
            {title}
          </h2>
          {lead && <p className={styles.lead}>{lead}</p>}
        </Reveal>
        <Reveal i={1}>{children}</Reveal>
      </div>
    </section>
  );
}

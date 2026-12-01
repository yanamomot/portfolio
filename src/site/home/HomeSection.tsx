import type { ReactNode } from 'react';
import { Eyebrow } from '@/ui/Eyebrow';
import { Reveal } from '@/ui/Reveal';
import styles from './HomeSection.module.css';

type Props = {
  id?: string;
  /** Id of the h2; the section is named by it. */
  labelId: string;
  eyebrow?: string;
  title: ReactNode;
  titleSize?: 'thesis' | 'h2';
  lead?: ReactNode;
  align?: 'start' | 'center';
  /** A smaller top gap: the section follows one whose bottom gap already reads as the break. */
  flush?: boolean;
  /** The pale sage ground (References). */
  tinted?: boolean;
  /** Shown above the eyebrow, inside the same entrance (the thesis tiles). */
  above?: ReactNode;
  children?: ReactNode;
};

/** The home page's section frame: container, eyebrow, h2 and lead entering together. */
export function HomeSection({ id, labelId, eyebrow, title, titleSize = 'h2', lead, align = 'start', flush, tinted, above, children }: Props) {
  const cls = [styles.section, flush && styles.flush, tinted && styles.tinted, align === 'center' && styles.center].filter(Boolean).join(' ');
  return (
    <section id={id} aria-labelledby={labelId} className={cls}>
      <div className={styles.wrap}>
        <Reveal className={styles.copy}>
          {above}
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 id={labelId} className={`${styles.title} ${styles[titleSize]}`}>
            {title}
          </h2>
          {lead && <p className={styles.lead}>{lead}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

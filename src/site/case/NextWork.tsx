import { NEXT_WORK } from '@/content/site/case';
import { WORK } from '@/content/site/work';
import { Eyebrow } from '@/ui/Eyebrow';
import { Picture } from '../Picture';
import styles from './NextWork.module.css';

/** The end of the case: the next card from Work (its first project), linking to the Work page. */
export function NextWork() {
  const next = WORK.cards[0];
  return (
    <section className={styles.next} aria-labelledby="next-work-title">
      <Eyebrow>{NEXT_WORK.eyebrow}</Eyebrow>
      <a className={styles.card} href={NEXT_WORK.href}>
        <div className={styles.peek}>
          <Picture base={next.cover} sizes="(max-width: 900px) 90vw, 560px" alt={`${next.name}, a real screen`} />
        </div>
        <div className={styles.meta}>
          <h2 id="next-work-title" className={styles.name}>
            {next.name}
          </h2>
          <p>{next.line}</p>
          <span className={styles.chip}>{next.role}</span>
          <span className={styles.go}>
            {NEXT_WORK.link} <span aria-hidden="true">→</span>
          </span>
        </div>
      </a>
    </section>
  );
}

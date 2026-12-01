import { WORK } from '@/content/site/work';
import { Eyebrow } from '@/ui/Eyebrow';
import { Reveal } from '@/ui/Reveal';
import styles from './WorkHero.module.css';

/** The light page head: eyebrow, the h1 and the lead, entering together. */
export function WorkHero() {
  const h = WORK.hero;
  return (
    <Reveal className={styles.head}>
      <Eyebrow>{h.eyebrow}</Eyebrow>
      <h1 className={styles.title}>{h.title}</h1>
      <p className={styles.lead}>{h.lead}</p>
    </Reveal>
  );
}

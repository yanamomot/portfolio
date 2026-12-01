import { WORK } from '@/content/site/work';
import { Reveal } from '@/ui/Reveal';
import { Eyebrow } from '@/ui/Eyebrow';
import { CaseCard } from './CaseCard';
import { ProjectCard } from './ProjectCard';
import styles from './WorkBrowser.module.css';

/** The ERP card, the three sites with a screenshot, then what I also did. No filter: one ERP and three sites need none. */
export function WorkBrowser() {
  return (
    <>
      <Reveal>
        <CaseCard {...WORK.case} />
      </Reveal>
      <ul className={styles.cards}>
        {WORK.cards.map((c, i) => (
          <li key={c.name}>
            <Reveal i={i} className={styles.cardWrap}>
              <ProjectCard {...c} />
            </Reveal>
          </li>
        ))}
      </ul>
      <Reveal className={styles.also}>
        <Eyebrow>{WORK.also.title}</Eyebrow>
        <ul>
          {WORK.also.items.map((p) => (
            <li key={p.name}>
              <b>{p.name}</b>
              {p.line}
            </li>
          ))}
        </ul>
      </Reveal>
    </>
  );
}

import type { WORK } from '@/content/site/work';
import { Picture } from '../Picture';
import styles from './ProjectCard.module.css';

type Card = (typeof WORK.cards)[number];

/** A project with a screenshot: the live site's capture in a frame, name (↗: it opens the live site in a new tab), the role and one line. */
export function ProjectCard({ name, line, role, cover, url }: Card) {
  return (
    <a className={styles.card} href={url} target="_blank" rel="noopener noreferrer">
      <div className={styles.peek}>
        <Picture base={cover} sizes="(max-width: 900px) 90vw, 620px" alt={`${name}, a real screen`} />
      </div>
      <div className={styles.meta}>
        <h3>
          {name} <span aria-hidden="true">↗</span>
        </h3>
        <span className={styles.chip}>{role}</span>
        <p>{line}</p>
      </div>
    </a>
  );
}

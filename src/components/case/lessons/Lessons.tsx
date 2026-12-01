import { RecipeVersions } from '@/components/diagrams/RecipeVersions';
import { Caption } from '@/components/ui/Caption';
import { Card } from '@/components/ui/Card';
import { bugs, bugsTitle, differently, lessons } from '@/content/case/lessons';
import { Deeper } from '../decisions/Deeper';
import styles from './Lessons.module.css';

/* the network incident's diagram lives in the Network decision's Deeper; here the story is one incident of my own */
const PICTURE = { draft: <RecipeVersions compact /> } as const;

/**
 * One incident of mine with what it taught me; behind two openers, the other bugs the live floor found and what I would
 * change. The case page splits them: `bugs` is the bug opener (Debugging), `lessons` the incident and what I'd change.
 */
export function Lessons({ part = 'all' }: { part?: 'all' | 'bugs' | 'lessons' }) {
  const showLessons = part !== 'bugs';
  const showBugs = part !== 'lessons';
  return (
    <div className={styles.wrap}>
      {showLessons &&
        lessons.map((l) => (
          <Card as="article" key={l.id}>
            <h3 className={styles.title}>{l.title}</h3>
            <p className={styles.story}>
              <span className={styles.when}>{l.when}.</span> {l.story}
            </p>
            <p className={styles.lesson}>
              <Caption className={styles.label}>Lesson</Caption>
              {l.lesson}
            </p>
            <Deeper label="See it">{PICTURE[l.id]}</Deeper>
          </Card>
        ))}
      <div className={styles.more}>
        {showBugs && (
          <Deeper label={bugsTitle}>
            <ul className={styles.rows} aria-label={bugsTitle}>
              {bugs.map((b) => (
                <li key={b.symptom} className={styles.row}>
                  <span className={styles.symptom}>{b.symptom}</span>
                  <span className={styles.fix}>{b.fix}</span>
                </li>
              ))}
            </ul>
          </Deeper>
        )}
        {showLessons && (
          <Deeper label={differently.title}>
            <ul className={styles.rows} aria-label={differently.title}>
              {differently.items.map((d) => (
                <li key={d.title} className={styles.row}>
                  <span className={styles.symptom}>{d.title}</span>
                  <span className={styles.fix}>{d.why}</span>
                </li>
              ))}
            </ul>
          </Deeper>
        )}
      </div>
    </div>
  );
}

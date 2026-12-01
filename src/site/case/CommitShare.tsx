import type { CSSProperties } from 'react';
import { COMMIT_SHARE } from '@/content/site/case';
import styles from './CommitShare.module.css';

/** "2024 Q4" into the two short lines under a bar: "Q4" and "’24". */
const label = (quarter: string) => {
  const [year, q] = quarter.split(' ');
  return [q, `’${year.slice(2)}`] as const;
};

/** My share of the frontend commits per quarter: one bar and its number each. A list, so a screen reader hears the same numbers. */
export function CommitShare() {
  return (
    <figure className={styles.figure}>
      <ol className={styles.bars} aria-label="My share of frontend commits per quarter">
        {COMMIT_SHARE.map((c, i) => {
          const pct = Math.round((c.mine / c.all) * 100);
          const [q, y] = label(c.quarter);
          const partial = i === COMMIT_SHARE.length - 1;
          return (
            <li key={c.quarter} className={styles.item} style={{ '--v': pct } as CSSProperties}>
              <b className={styles.value}>
                {pct}
                <span className={styles.pct}>%</span>
              </b>
              <i className={styles.bar} aria-hidden="true" />
              <span className={styles.quarter}>
                {q}
                <span className={styles.year}>{y}</span>
                {partial ? <span className="visually-hidden"> (so far)</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
      <figcaption className={styles.caption}>Share of the frontend commits that are mine, by quarter. The last quarter is not over yet.</figcaption>
    </figure>
  );
}

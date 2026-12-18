import type { FC } from 'react';
import styles from './Facts.module.css';

/** A value is one line, or several parallel items (two places of study), each on its own line. */
type FactsProps = { rows: readonly (readonly [label: string, value: string | readonly string[]])[] };

/** Label and value rows, a rule above each. */
export const Facts: FC<FactsProps> = ({ rows }) => (
  <dl className={styles.root}>
    {rows.map(([label, value]) => (
      <div key={label} className={styles.row}>
        <dt className={styles.label}>{label}</dt>
        {typeof value === 'string' ? (
          <dd className={styles.value}>{value}</dd>
        ) : (
          <dd className={`${styles.value} ${styles.lines}`}>
            {value.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </dd>
        )}
      </div>
    ))}
  </dl>
);

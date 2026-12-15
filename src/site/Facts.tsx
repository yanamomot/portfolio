import type { FC } from 'react';
import styles from './Facts.module.css';

type FactsProps = { rows: readonly (readonly [label: string, value: string])[] };

/** Label and value rows, a rule above each. */
export const Facts: FC<FactsProps> = ({ rows }) => (
  <dl className={styles.root}>
    {rows.map(([label, value]) => (
      <div key={label} className={styles.row}>
        <dt className={styles.label}>{label}</dt>
        <dd className={styles.value}>{value}</dd>
      </div>
    ))}
  </dl>
);

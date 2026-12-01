'use client';

import { useState, type ReactNode } from 'react';
import styles from './Deeper.module.css';

/** A native details/summary: its text is in the HTML from the start; `lazy` (a demo) mounts only once it is first opened. */
export function Deeper({ label, children, lazy }: { label: string; children: ReactNode; lazy?: ReactNode }) {
  const [opened, setOpened] = useState(false);
  return (
    <details className={styles.details} onToggle={(e) => e.currentTarget.open && setOpened(true)}>
      <summary className={styles.summary}>{label}</summary>
      <div className={styles.body}>
        {children}
        {opened ? lazy : null}
      </div>
    </details>
  );
}

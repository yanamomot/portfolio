import type { FC, ReactNode } from 'react';
import { PenMark } from './PenMark';
import styles from './Underlined.module.css';

/** A phrase of running text the pen underlines; it never breaks, so the stroke lies under all of it (Underlined.module.css says when it must). */
export const Underlined: FC<{ children: ReactNode }> = ({ children }) => (
  <span className={styles.root}>
    <PenMark>{children}</PenMark>
  </span>
);

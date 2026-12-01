import type { ReactNode } from 'react';
import styles from './Eyebrow.module.css';

export function Eyebrow({ children, onDark = false }: { children: ReactNode; onDark?: boolean }) {
  return <p className={onDark ? `${styles.eyebrow} ${styles.onDark}` : styles.eyebrow}>{children}</p>;
}

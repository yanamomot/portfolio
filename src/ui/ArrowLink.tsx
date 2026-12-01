import type { ReactNode } from 'react';
import styles from './ArrowLink.module.css';

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={styles.link} href={href}>
      {children}
      <span className={styles.arrow} aria-hidden="true">→</span>
    </a>
  );
}

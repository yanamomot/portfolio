import type { FC, ReactNode } from 'react';
import styles from './Lost.module.css';

type LostProps = {
  /** The page's H1: in her hand for the 404, printed for the error screen. */
  heading: ReactNode;
  line: string;
  /** The actions, on the right. */
  children: ReactNode;
};

/** The first screen of a page with nothing under it (404 and the error screen): the H1, a rule, one line and the actions. */
export const Lost: FC<LostProps> = ({ heading, line, children }) => (
  <section className={styles.root}>
    {heading}
    <div className={styles.under}>
      <p className={styles.line}>{line}</p>
      <p className={styles.actions}>{children}</p>
    </div>
  </section>
);

/** The error screen's H1 in print: it must not depend on the pen's code, which may be what just failed. */
export const PrintedTitle: FC<{ children: ReactNode }> = ({ children }) => <h1 className={styles.printed}>{children}</h1>;

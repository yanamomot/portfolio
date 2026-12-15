import type { FC, ReactNode } from 'react';
import styles from './Row.module.css';

type TitleProps = { as: 'h2' | 'h3'; children: ReactNode };

/** A heading set in print, 24 px bold: the title of a block row and of the sections that have no row. */
export const PrintTitle: FC<TitleProps> = ({ as: Tag, children }) => <Tag className={styles.title}>{children}</Tag>;

type RowProps = {
  as: 'h2' | 'h3';
  title: ReactNode;
  /** The text takes columns 5–10 instead of 5–9. */
  wide?: boolean;
  /** Columns 10–12: a drawing or a note beside the text. */
  aside?: ReactNode;
  /** Full width under the text: a screen. */
  below?: ReactNode;
  children: ReactNode;
};

/** A block row: a rule on top, the title in columns 1–4, the text in 5–9. No card, no frame, no tint. */
export const Row: FC<RowProps> = ({ as, title, wide = false, aside, below, children }) => (
  <div className={styles.row}>
    <div className={styles.head}>
      <PrintTitle as={as}>{title}</PrintTitle>
    </div>
    <div className={wide ? `${styles.body} ${styles.wide}` : styles.body}>{children}</div>
    {aside ? <div className={styles.aside}>{aside}</div> : null}
    {below ? <div className={styles.below}>{below}</div> : null}
  </div>
);

/** Rows one under another, with the air between them. */
export const Rows: FC<{ children: ReactNode }> = ({ children }) => <div className={styles.rows}>{children}</div>;

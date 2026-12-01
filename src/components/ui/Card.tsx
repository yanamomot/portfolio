import type { ReactNode } from 'react';
import styles from './Card.module.css';

type Props = {
  as?: 'div' | 'article' | 'li';
  /** The card answers hover and focus-within; its own link or button stays the only focus stop. */
  interactive?: boolean;
  className?: string;
  children: ReactNode;
};

/** A raised surface for one self-contained thing (a figure, a decision, a lesson). Never nested in another card. */
export function Card({ as: Tag = 'div', interactive = false, className, children }: Props) {
  return (
    <Tag className={[styles.card, className].filter(Boolean).join(' ')} data-interactive={interactive ? 'true' : undefined}>
      {children}
    </Tag>
  );
}

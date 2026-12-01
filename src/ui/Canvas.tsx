import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import styles from './Canvas.module.css';

type Tone = 'surface' | 'dark';

type Props = {
  as?: 'div' | 'section' | 'a' | 'figure' | 'footer';
  tone?: Tone;
  interactive?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> & { href?: string; target?: string; rel?: string };

const TONE: Record<Tone, string> = {
  surface: styles.surface,
  dark: styles.dark,
};

export function Canvas({ as = 'div', tone = 'surface', interactive = false, className, children, ...rest }: Props) {
  const Tag = as as ElementType;
  const cls = [styles.canvas, TONE[tone], interactive && styles.interactive, className].filter(Boolean).join(' ');
  return (
    <Tag {...rest} className={cls}>
      {children}
    </Tag>
  );
}

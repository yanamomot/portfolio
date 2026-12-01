'use client';

import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';

type Props = {
  as?: ElementType;
  /** Stagger step: the delay is `i` × the stagger token. */
  i?: number;
  className?: string;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>;

/** A below-the-fold entrance (src/ui/motion.css): hidden only under html.js, shown on scroll, always shown under reduced motion. */
export function Reveal({ as: Tag = 'div', i = 0, className, children, style, ...rest }: Props) {
  const { ref, shown } = useReveal();
  const cls = ['rise', shown && 'shown', className].filter(Boolean).join(' ');
  return (
    <Tag {...rest} ref={ref} className={cls} style={{ '--i': i, ...style } as CSSProperties}>
      {children}
    </Tag>
  );
}

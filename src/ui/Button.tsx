import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

type Variant = 'action' | 'glass' | 'dark' | 'head';

type LinkProps = { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>;
type NativeProps = { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;
type Props = { variant: Variant; children: ReactNode } & (LinkProps | NativeProps);

export function Button({ variant, className, children, ...rest }: Props) {
  const cls = [styles.btn, styles[variant], className].filter(Boolean).join(' ');
  if (rest.href !== undefined) {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {children}
      </a>
    );
  }
  const { type = 'button', ...native } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button {...native} type={type} className={cls}>
      {children}
    </button>
  );
}

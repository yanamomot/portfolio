import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

type ButtonVariant = 'primary' | 'cancel' | 'danger' | 'green';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: ButtonVariant;
};

/**
 * BtnCustomLayout: primary = typeBtn "apply" + color "blue", cancel =
 * "link&calendar", danger = "apply" + color "red", green = "apply" + color
 * "dark-green" (the order form's ORDER). A real <button>, so it
 * gets the Tab stop and Enter / Space the original lacks.
 */
export function Button({ variant, className, type = 'button', ...rest }: Props) {
  return <button {...rest} type={type} className={[styles.button, styles[variant], className].filter(Boolean).join(' ')} />;
}

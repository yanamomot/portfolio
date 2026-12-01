import type { ReactNode, Ref } from "react";
import styles from "./Button.module.css";

type ButtonProps = {
  /**
   * primary: the one action; secondary: its pair; link: an underlined move in the text (no face); quiet: the same move
   * repeated down a list (the route's nine tour entries), at the caption's size in --ink-2 so it recedes behind the
   * rows it serves.
   */
  variant: "primary" | "secondary" | "link" | "quiet";
  href?: string;
  /** A link to another site: opens in a new tab without a referrer, and says so to a screen reader. Only with href. */
  external?: boolean;
  onClick?: () => void;
  /**
   * aria-disabled, not disabled: the button keeps focus when the press that disables it is its own (a demo's play or
   * skip); a press does nothing while it is set. Only for a button, not a link.
   */
  disabled?: boolean;
  /** id of the text that says why the button is off (aria-describedby); only for a button. */
  describedBy?: string;
  /** A longer accessible name that starts with the visible text (label in name); only for a button. */
  ariaLabel?: string;
  /** Layout only (a demo row lets its action wrap); the look stays the variant's. */
  className?: string;
  /** The button element (not the link), e.g. to take focus back when a dialog it opened closes. */
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
};

export function Button({ variant, href, external, onClick, disabled, describedBy, ariaLabel, className: extra, ref, children }: ButtonProps) {
  const className = [styles.button, styles[variant], extra].filter(Boolean).join(" ");
  if (href) {
    return (
      <a className={className} href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
        {external && <span className="visually-hidden">(opens in a new tab)</span>}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      className={className}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      aria-describedby={describedBy}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

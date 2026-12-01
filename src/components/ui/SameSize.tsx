import type { ElementType, ReactNode } from "react";
import styles from "./SameSize.module.css";

type Props = {
  /** Every other text the cell can show, laid out invisibly under the shown one: it keeps the largest one's size. */
  alternatives: readonly string[];
  /** The shown content (a label, or the live element that holds the current answer). */
  children: ReactNode;
  /** The cell: a `span` (inline, centred: a button label) or a `div` (a block of text lines). */
  as?: "span" | "div";
  /** The invisible copies' element: a `p` where the shown content is a paragraph. */
  ghostAs?: ElementType;
  /** Typography of the invisible copies, so they lay out exactly like the shown content. */
  ghostClassName?: string;
  className?: string;
} & { [K in `data-${string}`]?: string };

/**
 * The "stable size" pattern: a button label, a caption or an answer line that changes keeps one size, as the largest
 * of its possible texts, so the page around it never moves. One implementation for every changing text of
 * the site; the copies are `aria-hidden` and have no text node.
 */
export function SameSize({ alternatives, children, as: Cell = "span", ghostAs: Ghost = "span", ghostClassName, className, ...data }: Props) {
  const classes = [Cell === "div" ? styles.block : styles.cell, className].filter(Boolean).join(" ");
  const ghost = [styles.ghost, ghostClassName].filter(Boolean).join(" ");
  return (
    <Cell className={classes} {...data}>
      {typeof children === "string" ? <span>{children}</span> : children}
      {alternatives.map((text) => (
        <Ghost key={text} className={ghost} aria-hidden="true" data-text={text} />
      ))}
    </Cell>
  );
}

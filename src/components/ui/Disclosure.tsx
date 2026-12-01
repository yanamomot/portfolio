import type { ReactNode } from "react";
import styles from "./Disclosure.module.css";

type DisclosureProps = {
  /** What is inside, as the reader asks for it: "More numbers", "Stack", "Controls". */
  label: string;
  /** How many things are inside, shown in brackets after the label. */
  count?: number;
  className?: string;
  children: ReactNode;
};

/**
 * The deeper layer of a section or card, on demand: a native details/summary, so it opens from the keyboard (Enter,
 * Space), says expanded or collapsed itself, works without scripts and prints. The hidden words stay in the DOM. One
 * per section or card, never nested, never around the section's proof or a tour.
 */
export function Disclosure({ label, count, className, children }: DisclosureProps) {
  return (
    <details className={[styles.details, className].filter(Boolean).join(" ")}>
      <summary className={styles.summary}>{count === undefined ? label : `${label} (${count})`}</summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}

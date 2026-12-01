import type { ReactNode } from "react";
import styles from "./Caption.module.css";

type CaptionProps = {
  /** A span inside a line (a field, a row), a p or div where it stands alone (an eyebrow, a frame's caption). */
  as?: "span" | "p" | "div";
  /** An eyebrow: the stitch (the seam's mark) stands before the text. One per section, never inside a line. */
  stitch?: boolean;
  /** Layout only (a run-in on a phone, a grid area); the look stays the caption's. */
  className?: string;
  id?: string;
  children: ReactNode;
};

/** The page's one small uppercase label: what the next line, value or frame is. Never a heading. */
export function Caption({ as: Tag = "span", stitch = false, className, id, children }: CaptionProps) {
  return (
    <Tag id={id} className={[styles.caption, stitch ? styles.stitch : "", className].filter(Boolean).join(" ")}>
      {children}
    </Tag>
  );
}

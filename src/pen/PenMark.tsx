'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { INK } from '@/lib/palette';
import { strokes, underlineFor } from './paths';
import { usePen } from './Pen';
import styles from './PenMark.module.css';

type PenMarkProps = {
  children: ReactNode;
};

const UNDERLINE = strokes.underline;

/** The same stroke as a picture, for a phrase that breaks with no script: a background that PenMark.module.css repeats
 *  under every line (box-decoration-break: clone). Its weight is the phone's --pen-mark-width (pen.css): only a narrow
 *  window or a large text setting breaks a phrase. */
const BROKEN_UNDERLINE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${UNDERLINE.viewBox}" preserveAspectRatio="none"><path d="${UNDERLINE.d}" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`,
)}")`;
const BROKEN_STYLE: CSSProperties & { '--pen-underline-image': string } = { '--pen-underline-image': BROKEN_UNDERLINE };

/** One line of the phrase, in px from the phrase's origin: where its words start, how wide they run, where its line ends. */
type Line = { left: number; width: number; bottom: number };

/** Two lines in the same place to the pixel: the same strokes. */
const sameLine = (a: Line, b: Line | undefined): boolean =>
  b !== undefined && Math.round(a.left) === Math.round(b.left) && Math.round(a.width) === Math.round(b.width) && Math.round(a.bottom) === Math.round(b.bottom);

/** The box the phrase's line runs in: the nearest ancestor that is not inline. */
function lineBox(element: HTMLElement): HTMLElement | null {
  let at = element.parentElement;
  while (at && getComputedStyle(at).display.startsWith('inline')) at = at.parentElement;
  return at;
}

/** The lines the words run on: the boxes of one line (a word in another tag sits a fraction higher or lower) are joined. */
function linesOf(words: HTMLElement, origin: DOMRect, lineHeight: number): Line[] {
  const range = document.createRange();
  range.selectNodeContents(words);
  const joined: { left: number; right: number; top: number; bottom: number }[] = [];
  for (const box of Array.from(range.getClientRects())) {
    if (box.width === 0) continue;
    const middle = (box.top + box.bottom) / 2;
    const line = joined.find(({ top, bottom }) => middle > top && middle < bottom);
    if (!line) {
      joined.push({ left: box.left, right: box.right, top: box.top, bottom: box.bottom });
      continue;
    }
    line.left = Math.min(line.left, box.left);
    line.right = Math.max(line.right, box.right);
    line.top = Math.min(line.top, box.top);
    line.bottom = Math.max(line.bottom, box.bottom);
  }
  return joined
    .sort((a, b) => a.bottom - b.bottom)
    .map(({ left, right, top, bottom }) => ({
      left: left - origin.left,
      width: right - left,
      // a text box is the font's height and its line is line-height tall around it: the one stroke hangs from the line's end
      bottom: bottom + (lineHeight - (bottom - top)) / 2 - origin.top,
    }));
}

/**
 * The lines the phrase runs on, so each gets a stroke of the calm wave at its own length: one line as a rule; while the
 * phrase is longer than its line (a narrow phone, a large text setting, wider spacing a reader's own style sheet sets)
 * it is marked `data-broken`, breaks, and the pen writes a stroke under each line, one after another. Measured
 * unbroken, when the line's width changes and once the fonts are in.
 */
function useLines(
  root: RefObject<HTMLSpanElement | null>,
  words: RefObject<HTMLSpanElement | null>,
  origin: RefObject<HTMLSpanElement | null>,
): Line[] | null {
  const [lines, setLines] = useState<Line[] | null>(null);
  useEffect(() => {
    const phrase = root.current;
    const text = words.current;
    const zero = origin.current;
    const box = phrase && lineBox(phrase);
    if (!phrase || !text || !zero || !box) return;
    // a measure that finds the same lines (to the pixel, as the strokes are keyed) keeps the old ones: no render
    const keep = (next: Line[]): void =>
      setLines((last) => (last && last.length === next.length && last.every((line, i) => sameLine(line, next[i])) ? last : next));
    const measure = (): void => {
      phrase.removeAttribute('data-broken');
      const style = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      // scrollWidth, not the box: the box stops at the line (max-width: 100%) while the words run on past it
      const broken = phrase.scrollWidth > Math.ceil(room);
      phrase.toggleAttribute('data-broken', broken);
      const from = zero.getBoundingClientRect();
      if (broken) {
        keep(linesOf(text, from, parseFloat(getComputedStyle(phrase).lineHeight)));
        return;
      }
      // one line: the stroke runs the phrase's width and hangs from its box, as .underline does before this runs
      const whole = phrase.getBoundingClientRect();
      keep([{ left: whole.left - from.left, width: whole.width, bottom: whole.bottom - from.top }]);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    // the web font can land after the first measure and change the phrase's width, not the line's
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [root, words, origin]);
  return lines;
}

/**
 * A blue-pen underline drawn by hand under its child, written when the reader reaches it (writer.ts); inside another
 * pen root (the home hero) it is written as part of that root's gesture. Underlined keeps the phrase on one line; when
 * it cannot, each line gets a stroke of its own. Before the script measures, the one stroke is the wave stretched to the
 * phrase (.underline). Decorative: the SVGs are hidden from assistive tech.
 */
export function PenMark({ children }: PenMarkProps) {
  const root = useRef<HTMLSpanElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const origin = useRef<HTMLSpanElement>(null);
  usePen(root);
  const lines = useLines(root, words, origin);

  return (
    <span ref={root} className={styles.root} style={BROKEN_STYLE} data-pen-root="" data-lines={lines ? '' : undefined}>
      <span ref={words}>{children}</span>
      <span ref={origin} className={styles.origin} aria-hidden="true">
        {lines?.map(({ left, width, bottom }) => {
          // the wave at one size along this line, not one wave stretched to it
          const stroke = underlineFor(width);
          return (
            // keyed by its place: a line that moves gets a fresh drawing, as the writer rewrites a stroke to its box
            <svg
              key={`${Math.round(left)} ${Math.round(width)} ${Math.round(bottom)}`}
              className={`${styles.mark} ${styles.line}`}
              style={{ left, width, top: bottom }}
              viewBox={stroke.viewBox}
              preserveAspectRatio="none"
              focusable="false"
            >
              <path d={stroke.d} pathLength={1} data-pen-stroke="underline" />
            </svg>
          );
        })}
      </span>
      <svg
        className={`${styles.mark} ${styles.underline}`}
        viewBox={UNDERLINE.viewBox}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d={UNDERLINE.d} pathLength={1} data-pen-stroke="underline" />
      </svg>
    </span>
  );
}

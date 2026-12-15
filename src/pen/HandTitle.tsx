import type { CSSProperties, FC } from 'react';
import { DESCENT, HAND, LINE, SLANT } from './handParams';
import { ASCENT, lettering, toHand } from './letters';
import { Pen } from './Pen';
import styles from './HandTitle.module.css';

/** The first screen's H1 is written in at most this many seconds (docs/design/pen.md). */
export const H1_MOST_SECONDS = 1.6;

/** Written lines: at least one. */
type TitleLines = readonly [string, ...string[]];

type HandTitleProps = {
  as: 'h1' | 'h2';
  id?: string;
  /** The title as text: what screen readers and search engines read. The drawing is decorative. */
  text: string;
  /** The written lines from 640 px up; `text` on one line when absent. They read as `text` (curly apostrophes written straight). */
  wide?: TitleLines;
  /** The written lines on a phone; `text` on one line when absent. */
  narrow?: TitleLines;
  /** `display` is the page's H1; `title` a section title. */
  size: 'display' | 'title';
  /** On the first screen: written on load (Pen). */
  first?: boolean;
  /** The whole title is written in at most this many seconds. */
  most?: number;
};

/** A stroke's line is the title's weight times its pressure (HandTitle.module.css). */
type StrokeStyle = CSSProperties & { '--hand-press': string };
const pressed = (pressure: number): StrokeStyle => ({ '--hand-press': pressure.toFixed(2) });

const Lines: FC<{ lines: TitleLines; className?: string }> = ({ lines, className }) => {
  const written = lines.map((line) => lettering(line, HAND));
  const width = Math.max(...written.map((line) => line.width)) + 8;
  const height = ASCENT + LINE * (lines.length - 1) + DESCENT;
  return (
    <svg
      className={className ? `${styles.drawing} ${className}` : styles.drawing}
      viewBox={`0 ${-ASCENT} ${width} ${height}`}
      style={{ width: `calc(${width} * var(--hand-unit))`, aspectRatio: `${width} / ${height}` }}
      aria-hidden="true"
      focusable="false"
    >
      {written.map(({ strokes }, row) => (
        <g key={row} transform={`translate(0 ${row * LINE}) skewX(${SLANT})`}>
          {strokes.map(({ d, pressure }, index) => (
            <path key={index} d={d} pathLength={1} data-pen-stroke="note" style={pressed(pressure)} />
          ))}
        </g>
      ))}
    </svg>
  );
};

/**
 * A title written in her hand at display size, from the pen's own letters (never a font). The text is in the heading
 * for screen readers and search; the drawing is written once when the reader reaches it, and with reduced motion or no
 * script it is simply there.
 */
export const HandTitle: FC<HandTitleProps> = ({ as: Tag, id, text, wide = [text], narrow = [text], size, first = false, most }) => {
  // the drawing is what the page shows and `text` what is read: a title edited in one place only fails the build
  for (const lines of [wide, narrow]) {
    if (lines.join(' ') !== toHand(text)) throw new Error(`HandTitle: the drawn lines "${lines.join(' ')}" do not read as the text "${text}"`);
  }
  // one drawing when both widths are written the same, so the markup does not carry the same paths twice
  const sameLines = wide.length === narrow.length && wide.every((line, row) => line === narrow[row]);
  return (
    <Tag id={id} className={`${styles.root} ${styles[size]}`}>
      <span className="visually-hidden">{text}</span>
      <Pen first={first} most={most} className={styles.pen}>
        {sameLines ? (
          <Lines lines={wide} />
        ) : (
          <>
            <Lines lines={wide} className={styles.wide} />
            <Lines lines={narrow} className={styles.narrow} />
          </>
        )}
      </Pen>
    </Tag>
  );
};

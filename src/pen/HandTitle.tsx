import type { CSSProperties, FC } from 'react';
import { DESCENT, HAND, HAND_SIZES, LINE, SLANT } from './handParams';
import { ASCENT, lettering, toHand } from './letters';
import { Pen } from './Pen';
import styles from './HandTitle.module.css';

/** Every title is written at this pace, in letter units per second (a small letter is 22): one hand on every page and
 *  screen, so a title's time follows its length alone, the home H1 in about 2 s (docs/design/pen.md). */
const TITLE_UNITS_PER_SECOND = 1725;

/** Written lines: at least one. */
type TitleLines = readonly [string, ...string[]];

type HandTitleProps = {
  as: 'h1' | 'h2';
  id?: string;
  /** The title as text: what screen readers and search engines read. The drawing is decorative. */
  text: string;
  /**
   * Ways to write the title in lines, widest first; `text` on one line when absent. Each reads as `text` (curly
   * apostrophes written straight). The title shows the first that fits its column at its size: it never shrinks, it
   * breaks into more lines. Only when even the last does not fit (a column under about 320 px) is it scaled down.
   */
  lines?: readonly [TitleLines, ...TitleLines[]];
  /** `display` is the page's H1; `title` a section title. */
  size: keyof typeof HAND_SIZES;
  /** On the first screen: written on load (Pen). */
  first?: boolean;
  /** `center` centres each written line under the widest, for a title in a centred block (Closing); lines start at the left by default. */
  align?: 'start' | 'center';
};

/** A stroke's line is the title's weight times its pressure (HandTitle.module.css). */
type StrokeStyle = CSSProperties & { '--hand-press': string };
const pressed = (pressure: number): StrokeStyle => ({ '--hand-press': pressure.toFixed(2) });

/** The windows HAND_SIZES are given at (handParams.ts). */
const NARROW_VIEW = 360;
const WIDE_VIEW = 1440;
const ROOT_PX = 16;

const round = (value: number): number => Math.round(value * 10000) / 10000;

/** The length that is `at[0]` px in a NARROW_VIEW window and `at[1]` in a WIDE_VIEW one, held at the ends; `scale` multiplies all of it. */
function fluid([narrow, wide]: readonly [number, number], scale = 1): string {
  const slope = (wide - narrow) / (WIDE_VIEW - NARROW_VIEW);
  const rem = (px: number) => `${round((px * scale) / ROOT_PX)}rem`;
  return `clamp(${rem(narrow)}, ${rem(narrow - slope * NARROW_VIEW)} + ${round(slope * scale)} * 100vw, ${rem(wide)})`;
}

/** A drawing's width in letter units: its widest line and a margin for the slant. */
const widthOf = (lines: TitleLines): number => Math.max(...lines.map((line) => lettering(line, HAND).width)) + 8;

/**
 * The CSS that sizes the title and shows the first of its ways that fits the title's width (its own container): the
 * narrowest way by default, and every wider one from the width it needs at the size it has in this window, the widest
 * last so it wins. The line's weight, in the drawing's units (a px there is one letter unit), runs from the narrow end
 * to the wide one in the same straight line, held at the ends; 100vw there counts the window's px as a number.
 */
function fitting(scope: string, size: HandTitleProps['size'], ways: readonly TitleLines[]): string {
  const { small, line } = HAND_SIZES[size];
  const stroke = [(line[0] * 22) / small[0], (line[1] * 22) / small[1]] as const;
  const strokeSlope = (stroke[1] - stroke[0]) / (WIDE_VIEW - NARROW_VIEW);
  const rules = [
    `${scope} { --hand-unit: calc(${fluid(small)} / 22); --hand-stroke: clamp(${round(Math.min(...stroke))}px, ${round(stroke[0] - strokeSlope * NARROW_VIEW)}px + ${round(strokeSlope)} * 100vw, ${round(Math.max(...stroke))}px); }`,
  ];
  if (ways.length > 1) {
    rules.push(`${scope} [data-way] { display: none; } ${scope} [data-way='${ways.length - 1}'] { display: block; }`);
    const wider = ways.slice(0, -1).map((lines, way) => `@container (width >= ${fluid(small, widthOf(lines) / 22)}) { ${scope} [data-way] { display: none; } ${scope} [data-way='${way}'] { display: block; } }`);
    rules.push(...wider.reverse());
  }
  return rules.join(' ');
}

const Lines: FC<{ lines: TitleLines; way?: number; align: 'start' | 'center' }> = ({ lines, way, align }) => {
  const written = lines.map((line) => lettering(line, HAND));
  const width = widthOf(lines);
  const widest = Math.max(...written.map((line) => line.width));
  const height = ASCENT + LINE * (lines.length - 1) + DESCENT;
  return (
    <svg
      className={styles.drawing}
      data-way={way}
      viewBox={`0 ${-ASCENT} ${width} ${height}`}
      style={{ width: `calc(${width} * var(--hand-unit))`, aspectRatio: `${width} / ${height}` }}
      aria-hidden="true"
      focusable="false"
    >
      {written.map(({ strokes, width: lineWidth }, row) => (
        <g key={row} transform={`translate(${align === 'center' ? (widest - lineWidth) / 2 : 0} ${row * LINE}) skewX(${SLANT})`}>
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
export const HandTitle: FC<HandTitleProps> = ({ as: Tag, id, text, lines = [[text]], size, first = false, align = 'start' }) => {
  // the drawing is what the page shows and `text` what is read: a title edited in one place only fails the build
  for (const way of lines) {
    if (way.join(' ') !== toHand(text)) throw new Error(`HandTitle: the drawn lines "${way.join(' ')}" do not read as the text "${text}"`);
  }
  const key = text.replace(/[^a-z0-9]+/gi, '-');
  const scope = `.${styles.root}[data-hand-title='${key}']`;
  // the fitting rules sit after the heading, not in it: inside, their text would join the heading's for anything that
  // reads it without CSS (a crawler, a feed); after it, no `:first-child` around the title moves
  return (
    <>
      <Tag id={id} className={[styles.root, styles[size], lines.length > 1 ? styles.fits : ''].filter(Boolean).join(' ')} data-hand-title={key}>
        <span className="visually-hidden">{text}</span>
        <Pen first={first} pace={TITLE_UNITS_PER_SECOND} className={styles.pen}>
          {lines.length === 1 ? <Lines lines={lines[0]} align={align} /> : lines.map((way, index) => <Lines key={index} lines={way} way={index} align={align} />)}
        </Pen>
      </Tag>
      <style>{fitting(scope, size, lines)}</style>
    </>
  );
};

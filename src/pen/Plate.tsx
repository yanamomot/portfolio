import type { CSSProperties, FC } from 'react';
import { HANDWRITTEN_NOTE_LABEL } from '@/content/common';
import { Picture } from '@/ui/Picture';
import { HandLetters } from './HandNote';
import { ASCENT, NOTE_LINE, SMALL_LETTER, noteLines } from './letters';
import { Pen } from './Pen';
import { handLoop, loopEdge, pointer, type Point, type Rect } from './shapes';
import styles from './Plate.module.css';

/** A rectangle in the source pixels of the 1920 px wide capture. */
export type Crop = Rect;

/** One loop per decision, drawn round `at`. A note gets an arrow down to the loop unless it sits closer than MIN_ARROW to it. */
export type PlateMark = {
  /** What the loop is drawn round, in source pixels. */
  at: Crop;
  /** Up to five lower-case words in her hand, above the screen. */
  note?: string;
};

export type PlateProps = {
  /** A capture without width and extension, e.g. `/work/planner` (see Picture). */
  src: string;
  /** Height of the capture at 1920 px wide. */
  height: number;
  alt: string;
  crop: Crop;
  /** The crop under 640 px, where the plate is narrow; `crop` when absent. */
  cropPhone?: Crop;
  marks?: readonly PlateMark[];
  /** Under the plate, e.g. "Truck planner, real screen, demo data." */
  caption?: string;
  /** The plate's width from 640 px up as a CSS length, for the image's `sizes`; under 640 the plate is the page width. */
  width?: string;
};

const SOURCE_WIDTH = 1920;
const WIDE_WIDTH = '100vw';
const PHONE = '(max-width: 639.98px)';
/**
 * A note's small letters, in source pixels: about 12 px on a wide plate a little wider than its crop, and about 10 px on
 * a phone, where the plate shows its crop at about three quarters of its size.
 */
const NOTE_SMALL = { wide: 12.5, phone: 14 } as const;
/** A note takes at most this share of the crop's width before it breaks into a second line. */
const NOTE_SHARE = 0.6;
/** Where over the mark the note's middle sits (a share of the mark's width), and how far it keeps from the crop's sides. */
const NOTE_OVER = 0.62;
const NOTE_EDGE = 8;
/** Room for the arrow between the note's last line and the top of the mark. */
const ARROW_ROOM = 44;
const MIN_ARROW = 24;
/** The arrow leaves the note at this share of its width, a little under its last line. */
const ARROW_FROM = 0.35;
const ARROW_DROP = 4;

/** Fails the build when a rect has no size or does not lie inside `outer`: the plate would show a wrong picture or no mark. */
function assertInside(name: string, rect: Rect, outer: Rect, outerName: string): void {
  const { x, y, w, h } = rect;
  if (w <= 0 || h <= 0) throw new Error(`Plate: the ${name} has no size (${w} × ${h})`);
  if (x < outer.x || y < outer.y || x + w > outer.x + outer.w || y + h > outer.y + outer.h) {
    throw new Error(`Plate: the ${name} (x ${x}, y ${y}, ${w} × ${h}) is not inside the ${outerName} (x ${outer.x}, y ${outer.y}, ${outer.w} × ${outer.h})`);
  }
}

/** The crops lie in the capture and every mark in every crop (a loop outside a crop is cut off on that layout). */
function assertPlate({ src, height, crop, cropPhone, marks = [] }: PlateProps): void {
  const capture: Rect = { x: 0, y: 0, w: SOURCE_WIDTH, h: height };
  const crops: [string, Crop][] = cropPhone ? [['crop', crop], ['phone crop', cropPhone]] : [['crop', crop]];
  for (const [name, rect] of crops) {
    assertInside(`${name} of ${src}`, rect, capture, 'capture');
    marks.forEach(({ at }, index) => assertInside(`mark ${index} of ${src}`, at, rect, name));
  }
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** How far the loop's stroke rises above its box, in source pixels, so the note keeps clear of it. */
const reachAbove = (box: Rect): number => box.h * 0.09 + clamp(box.h * 0.12, 8, 24) + 6;

type Note = { lines: ReturnType<typeof noteLines>; x: number; baseline: number; scale: number };
/** Everything drawn over one crop, in source pixels with the crop's top left at 0 0; `room` is the space above the screen. */
type Layout = { crop: Crop; room: number; marks: string[]; arrows: string[]; notes: Note[] };

/** Lays the marks and their notes over a crop: each note above the screen, over its mark, with an arrow down to it. */
function layout(crop: Crop, marks: readonly PlateMark[], seed: string, small: number): Layout {
  const scale = small / SMALL_LETTER;
  const drawn = marks.map((mark, index) => {
    const box: Rect = { x: mark.at.x - crop.x, y: mark.at.y - crop.y, w: mark.at.w, h: mark.at.h };
    const ink = handLoop(box, `${seed}:${index}`);
    if (!mark.note) return { ink, note: null, arrow: null, top: 0 };

    const lines = noteLines(mark.note, (crop.w * NOTE_SHARE) / scale);
    const width = Math.max(...lines.map((line) => line.width)) * scale;
    const height = lines.length * NOTE_LINE * scale;
    const x = clamp(box.x + box.w * NOTE_OVER - width / 2, NOTE_EDGE, crop.w - width - NOTE_EDGE);
    const bottom = Math.min(0, box.y - reachAbove(box)) - ARROW_ROOM;
    const top = bottom - height;
    const from: Point = [x + width * ARROW_FROM, bottom + ARROW_DROP];
    const to = loopEdge(box, from);
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const side = from[0] < to[0] ? -1 : 1;
    const arrow = length < MIN_ARROW ? null : pointer(from, to, clamp(length * 0.18, 8, 46) * side, clamp(length * 0.12, 9, 15));
    return { ink, note: { lines, x, baseline: top + ASCENT * scale, scale }, arrow, top };
  });

  return {
    crop,
    room: Math.max(0, ...drawn.map(({ top }) => -top)),
    marks: drawn.map(({ ink }) => ink),
    arrows: drawn.flatMap(({ arrow }) => (arrow ? [arrow] : [])),
    notes: drawn.flatMap(({ note }) => (note ? [note] : [])),
  };
}

/** The pen over one crop. The viewBox has the canvas's proportions (room above + screen), so nothing is stretched. */
const PlateInk: FC<{ layout: Layout; className?: string }> = ({ layout: { crop, room, marks, arrows, notes }, className }) => (
  <svg
    className={[styles.ink, className].filter(Boolean).join(' ')}
    viewBox={`0 ${-room} ${crop.w} ${crop.h + room}`}
    aria-hidden="true"
    focusable="false"
  >
    {marks.map((d) => (
      <path key={d} d={d} pathLength={1} data-pen-stroke="loop" />
    ))}
    {arrows.map((d) => (
      <path key={d} d={d} pathLength={1} data-pen-stroke="arrow" />
    ))}
    {notes.map(({ lines, x, baseline, scale }) => (
      <g key={`${x} ${baseline}`} transform={`translate(${x} ${baseline}) scale(${scale})`}>
        <HandLetters lines={lines} />
      </g>
    ))}
  </svg>
);

/** The custom properties that place the capture for one crop; `room` reserves the space above it for the notes. */
const cropVars = (prefix: 'wide' | 'phone', { crop, room }: Layout) => ({
  [`--${prefix}-x`]: crop.x,
  [`--${prefix}-y`]: crop.y,
  [`--${prefix}-w`]: crop.w,
  [`--${prefix}-h`]: crop.h,
  [`--${prefix}-room`]: room,
});

/**
 * A real screen as a printed plate: a sharp capture cropped to what the text is about, at full contrast,
 * with her pen on it. Each loop is drawn in her hand round its zone, its note is written above the screen with an arrow
 * down, and the whole is written once when the reader reaches it (writer.ts): mark, arrow, then the words. Everything
 * is laid out here, on the server. The ink is decorative; the notes are also in the DOM as text. With reduced motion or
 * no script the plate shows written.
 */
export const Plate: FC<PlateProps> = (props) => {
  assertPlate(props);
  const { src, height, alt, crop, cropPhone, marks = [], caption, width = WIDE_WIDTH } = props;
  const wide = layout(crop, marks, src, NOTE_SMALL.wide);
  const phone = cropPhone ? layout(cropPhone, marks, `${src}:phone`, NOTE_SMALL.phone) : null;
  const notes = marks.flatMap(({ note }) => (note ? [note] : []));

  // the drawn width of the capture is its full width, which is wider than the plate by the crop's share
  const scale = (part: Crop) => (SOURCE_WIDTH / part.w).toFixed(3);
  const sizes = `${PHONE} calc(100vw * ${scale(cropPhone ?? crop)}), calc(${width} * ${scale(crop)})`;
  // React's CSSProperties has no custom properties; these are plain numbers read by Plate.module.css
  const vars = { ...cropVars('wide', wide), ...(phone ? cropVars('phone', phone) : {}) } as CSSProperties;

  return (
    <Pen as="figure" className={phone ? `${styles.root} ${styles.hasPhone}` : styles.root} style={vars}>
      <div className={styles.canvas}>
        <div className={styles.screen}>
          <Picture
            base={src}
            width={SOURCE_WIDTH}
            height={height}
            alt={alt}
            sizes={sizes}
            className={styles.image}
          />
        </div>
        {marks.length > 0 ? <PlateInk layout={wide} className={phone ? styles.wideOnly : undefined} /> : null}
        {marks.length > 0 && phone ? <PlateInk layout={phone} className={styles.phoneOnly} /> : null}
      </div>
      {notes.length > 0 ? <p className="visually-hidden">{`${HANDWRITTEN_NOTE_LABEL}: ${notes.join('; ')}.`}</p> : null}
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </Pen>
  );
};

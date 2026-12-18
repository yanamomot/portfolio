import type { CSSProperties, FC } from 'react';
import { HANDWRITTEN_NOTE_LABEL } from '@/content/common';
import { Picture } from '@/ui/Picture';
import { HandLetters } from './HandNote';
import { ASCENT, NOTE_LINE, SMALL_LETTER, noteLines, type Lettering } from './letters';
import { Pen } from './Pen';
import { handLoop, loopEdge, type Point, type Rect } from './shapes';
import styles from './Plate.module.css';

/** A rectangle in the source pixels of the 1920 px wide capture. */
export type Crop = Rect;

/** One loop per decision, drawn round `at`. A note is written above the screen with an arrow down to the loop. */
export type PlateMark = {
  /** What the loop is drawn round, in source pixels. */
  at: Crop;
  /** A few lower-case words in her hand, above the screen. */
  note?: string;
};

/** The plate's width in one layout of the page, for the image's `sizes`: a CSS length, under `media` when given. */
export type PlateFrame = { media?: string; width: string };

export type PlateProps = {
  /**
   * A capture without kind, width and extension, e.g. `/work/planner`. One file set is exported for it, `-view-<w>`
   * at VIEW_WIDTHS: the smallest rectangle holding both `crop` and `cropPhone` (made by a script kept outside the repo,
   * with the masked captures).
   */
  src: string;
  /** Height of the capture at 1920 px wide. */
  height: number;
  alt: string;
  /** What a plate WIDE px wide shows. */
  crop: Crop;
  /** What a plate NARROW px wide shows; `crop` when absent. Between the two the view zooms smoothly. */
  cropPhone?: Crop;
  marks?: readonly PlateMark[];
  /** Under the plate, e.g. "Truck plan, real screen, demo data." */
  caption?: string;
  /** The plate's width in each layout of the page, first match wins, the last with no media: for the image's `sizes`. */
  frames: readonly [...PlateFrame[], { media?: never; width: string }];
};

/** A size at a NARROW plate and at a WIDE one, in CSS px. */
type Span = readonly [number, number];

const SOURCE_WIDTH = 1920;
const VIEW_WIDTHS = [1280, 1600, 1920, 2560, 3200] as const;
/**
 * The plate is drawn for widths from NARROW to WIDE CSS px: at NARROW it shows `cropPhone`, at WIDE `crop`, and every
 * size on it (the view's scale and place, the note, the pen's line) runs in a straight line between the two, so it
 * changes smoothly and in proportion, never in a step. Outside the range it keeps the nearer end (--plate-w).
 */
const NARROW = 320;
const WIDE = 1280;
/** A note's small letters, the pen's line and the room between the note and the screen, at NARROW and at WIDE. */
const NOTE_SMALL: Span = [8.5, 11.5];
const PEN_LINE: Span = [1.5, 2];
const NOTE_GAP: Span = [8, 14];
/** A note is on one line while it takes at most this share of the plate; on a narrower plate it breaks into lines. */
const NOTE_SHARE = 0.62;
/** The lines a broken note is held to, in letter units: they fit that share of the narrowest plate. */
const NOTE_BROKEN_WIDTH = (NOTE_SHARE * NARROW * SMALL_LETTER) / NOTE_SMALL[0];
/** Where over the loop the arrow lands, a share of the loop's width. */
const NOTE_OVER = 0.62;
/** The arrow's shaft, drawn in a 16 × 100 box that is stretched to its height only. */
const SHAFT = 'M8 0 C5 28 11 62 8 100';
/** Its head, a 16 × 12 drawing with the tip at the bottom middle; two flicks out from the tip, as a hand draws it. */
const HEAD = ['M8 11.5 C6.6 8.6 4.6 5.4 2.2 2.6', 'M8 11.5 C9.2 8.4 11 5.6 13.6 3.2'];

const round = (value: number): number => Math.round(value * 10000) / 10000;

/** The CSS length that is `span[0]` on a NARROW plate and `span[1]` on a WIDE one, in a straight line between. */
function along([narrow, wide]: Span): string {
  const slope = (wide - narrow) / (WIDE - NARROW);
  return `calc(${round(narrow - slope * NARROW)}px + ${round(slope)} * var(--plate-w))`;
}

/** The value of a Span on a plate `width` px wide (the same line as `along`). */
const valueAt = ([narrow, wide]: Span, width: number): number => narrow + ((wide - narrow) * (width - NARROW)) / (WIDE - NARROW);

/** Fails the build when a rect has no size or does not lie inside `outer`: the plate would show a wrong picture or no mark. */
function assertInside(name: string, rect: Rect, outer: Rect, outerName: string): void {
  const { x, y, w, h } = rect;
  if (w <= 0 || h <= 0) throw new Error(`Plate: the ${name} has no size (${w} × ${h})`);
  if (x < outer.x || y < outer.y || x + w > outer.x + outer.w || y + h > outer.y + outer.h) {
    throw new Error(`Plate: the ${name} (x ${x}, y ${y}, ${w} × ${h}) is not inside the ${outerName} (x ${outer.x}, y ${outer.y}, ${outer.w} × ${outer.h})`);
  }
}

/**
 * The crops lie in the capture and every mark in both crops. Between the two the view's edges move monotonically from
 * one crop's to the other's, so a mark inside both is inside every view on the way. One note per plate: the room holds one.
 */
function assertPlate({ src, height, crop, cropPhone, marks = [] }: PlateProps): void {
  const capture: Rect = { x: 0, y: 0, w: SOURCE_WIDTH, h: height };
  const crops: [string, Crop][] = cropPhone ? [['crop', crop], ['phone crop', cropPhone]] : [['crop', crop]];
  for (const [name, rect] of crops) {
    assertInside(`${name} of ${src}`, rect, capture, 'capture');
    marks.forEach(({ at }, index) => assertInside(`mark ${index} of ${src}`, at, rect, name));
  }
  if (marks.filter(({ note }) => note).length > 1) throw new Error(`Plate: ${src} has more than one note; the room above the screen holds one`);
}

/** The smallest rectangle holding both crops: the exported view. */
function union(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

/** A point of the capture on the screen, from its top left, on a NARROW plate (which shows `narrow`) and a WIDE one. */
const placeOn = (point: Point, narrow: Crop, wide: Crop, scale: Span): [Span, Span] => [
  [(point[0] - narrow.x) * scale[0], (point[0] - wide.x) * scale[1]],
  [(point[1] - narrow.y) * scale[0], (point[1] - wide.y) * scale[1]],
];

/** The arrow's tip on the loop round `box`, in source pixels: the loop's top edge at NOTE_OVER of its width. */
const tipOn = (box: Rect): Point => loopEdge(box, [box.x + box.w * NOTE_OVER, box.y - box.h]);

/** The narrowest plate a note `width` letter units long fits on in one line, or null when it never does. */
function oneLineFrom(width: number): number | null {
  for (let plate = NARROW; plate <= WIDE; plate += 1) {
    if ((width * valueAt(NOTE_SMALL, plate)) / SMALL_LETTER <= NOTE_SHARE * plate) return plate;
  }
  return null;
}

/** How many small letters (22 units) tall `lines` are, for the room's height. */
const lettersTall = (lines: readonly Lettering[]): number => round((lines.length * NOTE_LINE) / SMALL_LETTER);

/** A note's drawing, line under line, sized in --note-small (one small letter, 22 units). */
const NoteDrawing: FC<{ lines: readonly Lettering[]; className?: string }> = ({ lines, className }) => {
  const width = Math.max(...lines.map((line) => line.width));
  const height = lines.length * NOTE_LINE;
  // React's CSSProperties has no custom properties; the drawing's size in small letters, read by Plate.module.css
  const size = { '--note-across': round(width / SMALL_LETTER), '--note-down': round(height / SMALL_LETTER) } as CSSProperties;
  return (
    <svg className={[styles.note, className].filter(Boolean).join(' ')} viewBox={`0 ${-ASCENT} ${width} ${height}`} style={size} aria-hidden="true" focusable="false">
      <HandLetters lines={lines} />
    </svg>
  );
};

/**
 * A note above the screen with its arrow down to the loop. Its letters, the room it stands in and the arrow grow with
 * the plate in proportion. It is written on one line where that fits (NOTE_SHARE) and in broken lines on a narrower
 * plate, by a container query of its own: the width is known only here.
 */
const PlateNote: FC<{ id: string; note: string; tip: [Span, Span] }> = ({ id, note, tip }) => {
  const oneLine = noteLines(note);
  const broken = noteLines(note, NOTE_BROKEN_WIDTH);
  const from = broken.length > 1 ? oneLineFrom(Math.max(...oneLine.map((line) => line.width))) : NARROW;
  const lines = from === null ? broken : oneLine;
  const breaks = from !== null && from > NARROW;
  const scope = `.${styles.mark}[data-plate-note='${id}']`;
  // React's CSSProperties has no custom properties; these are read by Plate.module.css
  const vars = {
    '--note-small': along(NOTE_SMALL),
    '--note-gap': along(NOTE_GAP),
    '--note-tall-one': lettersTall(lines),
    '--note-tall-broken': lettersTall(broken),
    '--tip-x': along(tip[0]),
    '--tip-y': along(tip[1]),
  } as CSSProperties;

  return (
    <div className={styles.mark} style={vars} data-plate-note={id}>
      {breaks ? (
        <style>{`@container plate (width < ${from}px) { ${scope} { --note-tall: var(--note-tall-broken); } ${scope} .${styles.oneLine} { display: none; } ${scope} .${styles.broken} { display: block; } }`}</style>
      ) : null}
      <div className={styles.room} />
      <NoteDrawing lines={lines} className={styles.oneLine} />
      {breaks ? <NoteDrawing lines={broken} className={styles.broken} /> : null}
      <svg className={styles.shaft} viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={SHAFT} pathLength={1} data-pen-stroke="arrow" />
      </svg>
      <svg className={styles.head} viewBox="0 0 16 12" aria-hidden="true" focusable="false">
        {HEAD.map((d) => (
          <path key={d} d={d} pathLength={1} data-pen-stroke="arrow" />
        ))}
      </svg>
    </div>
  );
};

/** The image's `sizes`: it is drawn wider than the plate, by the view's scale, in every layout of the page. */
function sizesOf(frames: PlateProps['frames'], view: Rect, scale: Span): string {
  const slope = (scale[1] - scale[0]) / (WIDE - NARROW);
  const base = round(view.w * (scale[0] - slope * NARROW));
  const per = round(view.w * slope);
  return frames.map(({ media, width }) => `${media ? `${media} ` : ''}calc(${base}px + ${per} * clamp(${NARROW}px, ${width}, ${WIDE}px))`).join(', ');
}

/**
 * A real screen as a printed plate: a sharp capture cropped to what the text is about, at full contrast, with her pen
 * on it. The view zooms smoothly from the wide crop on a wide plate to the phone crop on a narrow one, and the loop,
 * the note and the pen's line scale with it, so the plate looks the same at every width, only larger or smaller. Each
 * loop is drawn in her hand round its zone, its note is written above the screen with an arrow down, and the whole is
 * written once when the reader reaches it (writer.ts): mark, arrow, then the words. Everything is laid out here, on
 * the server. The ink is decorative; the notes are also in the DOM as text. With reduced motion or no script the plate
 * shows written.
 */
export const Plate: FC<PlateProps> = (props) => {
  assertPlate(props);
  const { src, alt, crop, cropPhone = props.crop, marks = [], caption, frames } = props;
  const view = union(crop, cropPhone);
  const scale: Span = [NARROW / cropPhone.w, WIDE / crop.w];
  const [left, top] = placeOn([view.x, view.y], cropPhone, crop, scale);
  const notes = marks.flatMap(({ at, note }) => (note ? [{ note, tip: placeOn(tipOn(at), cropPhone, crop, scale) }] : []));
  const name = src.split('/').pop() ?? src;
  // the exported view on the screen: the image and the loops share this box, so they zoom together
  const box: CSSProperties = { left: along(left), top: along(top), width: along([view.w * scale[0], view.w * scale[1]]), height: along([view.h * scale[0], view.h * scale[1]]) };
  // React's CSSProperties has no custom properties; these are CSS lengths read by Plate.module.css and pen.css
  const vars = { '--screen-h': along([cropPhone.h * scale[0], crop.h * scale[1]]), '--pen-mark-width': along(PEN_LINE) } as CSSProperties;

  return (
    <Pen as="figure" className={styles.root} style={vars}>
      <div className={styles.canvas}>
        {notes.map(({ note, tip }, index) => (
          <PlateNote key={note} id={`${name}-${index}`} note={note} tip={tip} />
        ))}
        <div className={styles.stage}>
          <div className={styles.screen}>
            <Picture base={`${src}-view`} widths={VIEW_WIDTHS} width={view.w} height={view.h} alt={alt} sizes={sizesOf(frames, view, scale)} className={styles.view} style={box} />
          </div>
          {marks.length > 0 ? (
            // the view is wider than the screen when zoomed in: its loops are clipped a little outside the screen, so the
            // part of the view out of sight never widens the page, and a loop that reaches past the screen's edge still shows
            <div className={styles.ink}>
              <div className={styles.inkOrigin}>
                <svg className={styles.loops} style={box} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} aria-hidden="true" focusable="false">
                  {marks.map(({ at }, index) => (
                    <path key={index} d={handLoop(at, `${src}:${index}`)} pathLength={1} data-pen-stroke="loop" />
                  ))}
                </svg>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      {notes.length > 0 ? <p className="visually-hidden">{`${HANDWRITTEN_NOTE_LABEL}: ${notes.map(({ note }) => note).join('; ')}.`}</p> : null}
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </Pen>
  );
};

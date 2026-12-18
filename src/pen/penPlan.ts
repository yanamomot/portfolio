/*
 * When each stroke of a pen mark is written. Pure timing, no DOM: writer.ts hands in each stroke's kind and length in
 * screen pixels and plays the plan with CSS transitions. Times are seconds from the start of the writing.
 *
 * One hand writes everything at one speed (PEN_PX_PER_SECOND), so a long stroke takes longer and a short one stays quick,
 * and a short note is over sooner than a long one. The order is the mark itself (a loop or an underline), a short
 * lift, the arrow, a short lift, then the note stroke after stroke with no pause, so its pen runs on
 * at one steady speed. The mark and the arrow ease in and out; the note's strokes are too short to ease, so each runs
 * linearly and the next starts as it ends.
 */

/** The hand's speed on screen, for every stroke. */
const PEN_PX_PER_SECOND = 1000;
/** A flick is never quicker than this, so a short stroke or an arrow head is still seen being drawn. */
const FLICK_MIN_SECONDS = 0.25;
/** The pen leaves the mark, and the arrow, for this long before the next gesture. */
const MARK_LIFT_SECONDS = 0.12;
const ARROW_LIFT_SECONDS = 0.2;
/** A whole mark takes at most this long; a longer plan is played faster, never cut. */
const PEN_MOST_SECONDS = 3;

/** CSS timing functions: a mark lands softly, runs and settles; the note runs at one speed. */
const EASE_MARK = 'cubic-bezier(0.4, 0, 0.3, 1)';
const EASE_NOTE = 'linear';

/** The values of `data-pen-stroke`: `arrow` an arrow to a note, `note` handwriting; the others are the mark itself. */
export const STROKE_KINDS = ['loop', 'underline', 'arrow', 'note'] as const;
export type StrokeKind = (typeof STROKE_KINDS)[number];

export type PenStroke<T> = { item: T; kind: StrokeKind; length: number };
export type PenStep<T> = { item: T; start: number; seconds: number; ease: string };
export type PenPlan<T> = { steps: PenStep<T>[]; end: number };

const STAGED: readonly StrokeKind[] = ['arrow', 'note'];

export function planPen<T>(strokes: readonly PenStroke<T>[], most = PEN_MOST_SECONDS): PenPlan<T> {
  const steps: PenStep<T>[] = [];
  let end = 0;
  const add = (item: T, start: number, seconds: number, ease: string) => {
    steps.push({ item, start, seconds, ease });
    end = Math.max(end, start + seconds);
  };
  const ofKind = (kinds: readonly StrokeKind[]) => strokes.filter(({ kind }) => kinds.includes(kind));
  const secondsFor = (length: number) => length / PEN_PX_PER_SECOND;

  // the marks start together, but the lines under a phrase that broke (PenMark) follow one another, as a hand underlines line by line
  let lineAt = 0;
  strokes
    .filter(({ kind }) => !STAGED.includes(kind))
    .forEach(({ item, kind, length }) => {
      const seconds = Math.max(FLICK_MIN_SECONDS, secondsFor(length));
      const start = kind === 'underline' ? lineAt : 0;
      add(item, start, seconds, EASE_MARK);
      if (kind === 'underline') lineAt = start + seconds + MARK_LIFT_SECONDS;
    });

  // an arrow's shaft and then its head (Plate draws them apart), one after another as one hand draws them
  let arrowAt = end > 0 ? end + MARK_LIFT_SECONDS : 0;
  ofKind(['arrow']).forEach(({ item, length }) => {
    const seconds = Math.max(FLICK_MIN_SECONDS, secondsFor(length));
    add(item, arrowAt, seconds, EASE_MARK);
    arrowAt += seconds;
  });

  let at = end > 0 ? end + ARROW_LIFT_SECONDS : 0;
  ofKind(['note']).forEach(({ item, length }) => {
    const seconds = secondsFor(length);
    add(item, at, seconds, EASE_NOTE);
    at += seconds;
  });

  const pace = end > most ? most / end : 1;
  return {
    steps: steps.map((step) => ({ ...step, start: step.start * pace, seconds: step.seconds * pace })),
    end: end * pace,
  };
}

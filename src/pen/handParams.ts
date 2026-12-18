/* How a title is written in her hand: shared by HandTitle on the page and the link-preview images (src/og). */

/** A practised hand: letters a little closer than the pen's notes (tracking 1) and words held together. */
export const HAND = { lively: true, tracking: 0.88, wordGap: 22 } as const;
/** Baseline to baseline, and how far the descenders reach, in letter units (a small letter is 22); ASCENT is in letters.ts. */
export const LINE = 80;
export const DESCENT = 20;
/** A forward lean of a few degrees, as a quick hand writes. */
export const SLANT = -6;

/**
 * A title's two sizes. Each runs smoothly with the window (HandTitle.tsx): a small letter is `small[0]` px high in a
 * 360 px window and `small[1]` in a 1440 px one, at the default font size, in a straight line between and held at the
 * ends. Its line is `line` px on screen at those ends and runs between them in the drawing's own units, so the weight
 * changes as smoothly as the size.
 */
export const HAND_SIZES = {
  display: { small: [20, 34], line: [2.8, 4] },
  title: { small: [15, 26], line: [2, 3] },
} as const;

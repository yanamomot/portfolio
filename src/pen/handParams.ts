/* How a title is written in her hand: shared by HandTitle on the page and the link-preview images (src/og). */

/** A practised hand: letters a little closer than the pen's notes (tracking 1) and words held together. */
export const HAND = { lively: true, tracking: 0.88, wordGap: 22 } as const;
/** Baseline to baseline, and how far the descenders reach, in letter units (a small letter is 22); ASCENT is in letters.ts. */
export const LINE = 80;
export const DESCENT = 20;
/** A forward lean of a few degrees, as a quick hand writes. */
export const SLANT = -6;

/** The pen's hand-drawn marks, one shape of each. One path each, no fill. */

import { pointAt } from './pathGeometry';

export type MarkKind = 'loop' | 'underline';

type Stroke = {
  viewBox: string;
  d: string;
};

type Point = readonly [number, number];

/** The hand's underline as first drawn ('M2 5C30 2 60 7 100 4S170 3 198 5'), its two cubics with the S written out. */
const WAVE: readonly (readonly [Point, Point, Point, Point])[] = [
  [[2, 5], [30, 2], [60, 7], [100, 4]],
  [[100, 4], [140, 1], [170, 3], [198, 5]],
];
const WAVE_START = 2;
const WAVE_PERIOD = 196;
/** Points along one wave, every pixel of x or so, for reading its height anywhere. */
const WAVE_POINTS: readonly Point[] = WAVE.flatMap(([p0, p1, p2, p3]) =>
  Array.from({ length: 100 }, (_, step): Point => {
    const t = step / 100;
    const u = 1 - t;
    const mix = (i: 0 | 1) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i];
    return [mix(0), mix(1)];
  }),
);

/** The wave's height at `x` px along a line: the wave repeats every period. */
function waveAt(x: number): number {
  const along = WAVE_START + (((x - WAVE_START) % WAVE_PERIOD) + WAVE_PERIOD) % WAVE_PERIOD;
  const after = WAVE_POINTS.findIndex(([px]) => px >= along);
  const right = pointAt(WAVE_POINTS, after === -1 ? WAVE_POINTS.length - 1 : after);
  const left = pointAt(WAVE_POINTS, Math.max(0, after - 1));
  if (right[0] === left[0]) return right[1];
  return left[1] + ((right[1] - left[1]) * (along - left[0])) / (right[0] - left[0]);
}

/** Every this many px the line through the wave gets a point; a cubic through each pair keeps it smooth. */
const WAVE_STEP = 8;
/** The calm wave: the hand's wave drawn this much longer... */
const WAVE_STRETCH = 1.7;
/** ...and this much shallower, about its middle height. */
const WAVE_DEPTH = 0.7;
const WAVE_MIDDLE = 4.5;

/**
 * The underline for a line `width` px long, drawn in px (viewBox `0 0 width 8`): the calm wave at one size,
 * repeated along the line and cut where the line ends. A short line is as wavy as a long one, where one wave stretched
 * to the width would be cramped under two words and flat under a whole line.
 */
export function underlineFor(width: number): Stroke {
  const from = WAVE_START;
  const to = Math.max(from + 1, width - WAVE_START);
  const count = Math.max(2, Math.ceil((to - from) / WAVE_STEP));
  const points = Array.from({ length: count + 1 }, (_, i): Point => {
    const x = from + ((to - from) * i) / count;
    return [x, WAVE_MIDDLE + (waveAt(x / WAVE_STRETCH) - WAVE_MIDDLE) * WAVE_DEPTH];
  });
  const at = (i: number): Point => pointAt(points, Math.min(points.length - 1, Math.max(0, i)));
  const fixed = (n: number) => Number(n.toFixed(1));
  // Catmull-Rom through the points, written as cubics
  const curves = points.slice(1).map((end, index) => {
    const [p0, p1, p3] = [at(index - 1), at(index), at(index + 2)];
    const c1 = [p1[0] + (end[0] - p0[0]) / 6, p1[1] + (end[1] - p0[1]) / 6];
    const c2 = [end[0] - (p3[0] - p1[0]) / 6, end[1] - (p3[1] - p1[1]) / 6];
    return `C${[...c1, ...c2, ...end].map(fixed).join(' ')}`;
  });
  const [x0, y0] = at(0);
  return { viewBox: `0 0 ${fixed(width)} 8`, d: `M${fixed(x0)} ${fixed(y0)}${curves.join('')}` };
}

export const strokes = {
  /** Uneven oval around a zone; the two ends stop short of each other. */
  loop: {
    viewBox: '0 0 400 160',
    d: 'M52 22C120 6 290 4 354 28C392 46 396 108 352 132C290 158 110 156 52 134C12 116 8 52 40 30C52 22 70 16 96 12',
  },
  /** Wavy line under one line of text: the calm wave, 200 px of it; PenMark draws it to each line's own length. */
  underline: underlineFor(200),
} as const satisfies Record<MarkKind, Stroke>;

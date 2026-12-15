/*
 * Plain arithmetic on the pen's path data, so the pen never has to ask the browser how long a stroke is. Every path the
 * pen draws (paths.ts, letters.ts) is written with absolute M, L, C and S commands only.
 */

type Point = readonly [number, number];

/** The point at `index`: callers stay inside the list, so a miss is a bug and throws. */
export function pointAt(points: readonly Point[], index: number): Point {
  const point = points[index];
  if (!point) throw new Error(`No point ${index} in a list of ${points.length}`);
  return point;
}

/** Straight pieces a cubic is cut into to estimate its length: under 1 % off for the pen's gentle curves. */
const CUBIC_STEPS = 8;

const COMMAND = /([MLCS])([^MLCS]*)/g;
const PAIR = /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g;

const pairs = (args: string): Point[] => Array.from(args.matchAll(PAIR), ([, x, y]): Point => [Number(x), Number(y)]);

function cubicLength(from: Point, c1: Point, c2: Point, to: Point): number {
  let length = 0;
  let previous = from;
  for (let step = 1; step <= CUBIC_STEPS; step += 1) {
    const t = step / CUBIC_STEPS;
    const u = 1 - t;
    const point: Point = [
      u * u * u * from[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * to[0],
      u * u * u * from[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * to[1],
    ];
    length += Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    previous = point;
  }
  return length;
}

/** The length of a path in its own units. A command the pen does not use throws, rather than timing a stroke wrongly. */
export function pathLength(d: string): number {
  let length = 0;
  let at: Point = [0, 0];
  let lastControl: Point | null = null;
  for (const [, command, args] of d.matchAll(COMMAND)) {
    if (command === undefined || args === undefined) throw new Error(`The pen cannot read the path "${d}".`);
    const points = pairs(args);
    if (command === 'M') {
      at = points.at(-1) ?? at;
      lastControl = null;
    } else if (command === 'L') {
      for (const point of points) {
        length += Math.hypot(point[0] - at[0], point[1] - at[1]);
        at = point;
      }
      lastControl = null;
    } else if (command === 'C') {
      for (let i = 0; i + 2 < points.length; i += 3) {
        length += cubicLength(at, pointAt(points, i), pointAt(points, i + 1), pointAt(points, i + 2));
        lastControl = pointAt(points, i + 1);
        at = pointAt(points, i + 2);
      }
    } else if (command === 'S') {
      for (let i = 0; i + 1 < points.length; i += 2) {
        const mirrored: Point = lastControl ? [2 * at[0] - lastControl[0], 2 * at[1] - lastControl[1]] : at;
        length += cubicLength(at, mirrored, pointAt(points, i), pointAt(points, i + 1));
        lastControl = pointAt(points, i);
        at = pointAt(points, i + 1);
      }
    } else {
      throw new Error(`The pen cannot time the path command "${command}".`);
    }
  }
  return length;
}

const round = (value: number): number => Math.round(value * 100) / 100;

/** The path with every point moved by `-origin` and stretched by `sx`, `sy`: a stretched drawing redrawn in pixels. */
export const stretchPath = (d: string, sx: number, sy: number, origin: Point = [0, 0]): string =>
  d.replace(PAIR, (_, x: string, y: string) => `${round((Number(x) - origin[0]) * sx)} ${round((Number(y) - origin[1]) * sy)}`);

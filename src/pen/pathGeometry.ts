/*
 * Plain arithmetic on the pen's path data, so the pen never has to ask the browser how long a stroke is. Every path the
 * pen draws (paths.ts, letters.ts) is written with absolute M and C commands only.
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

/** A command letter and its numbers. Any letter is caught, so one the pen does not use reaches the throw below. */
const COMMAND = /([A-Za-z])([^A-Za-z]*)/g;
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
  for (const [, command, args] of d.matchAll(COMMAND)) {
    if (command === undefined || args === undefined) throw new Error(`The pen cannot read the path "${d}".`);
    const points = pairs(args);
    if (command === 'M') {
      at = pointAt(points, points.length - 1);
    } else if (command === 'C') {
      for (let i = 0; i + 2 < points.length; i += 3) {
        length += cubicLength(at, pointAt(points, i), pointAt(points, i + 1), pointAt(points, i + 2));
        at = pointAt(points, i + 2);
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

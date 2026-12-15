import { pointAt } from './pathGeometry';

/**
 * Pen marks generated for the real size of the thing they mark. Nothing here is a fixed drawing that gets stretched:
 * each mark is a few points placed in pixels from the box it marks and joined into one smooth cubic line. The hand's
 * wobble is low in frequency and small (a few pixels). Same seed, same mark.
 */

export type Point = readonly [number, number];
export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));
const format = (value: number): string => value.toFixed(1);

/** A small seeded generator (mulberry32), so a mark does not change between renders or between server and client. */
function random(seed: string): () => number {
  let state = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i += 1) {
    state = Math.imul(state ^ seed.charCodeAt(i), 3432918353);
    state = (state << 13) | (state >>> 19);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const unit = ([x, y]: Point): Point => {
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
};

/**
 * One smooth open line through the points: every join gets the direction of its neighbours and handles a third of the
 * segment long, so the curvature never jumps and a segment never bulges beyond its ends however far apart they are.
 */
export function smooth(points: readonly Point[]): string {
  const last = points.length - 1;
  const tangent = (i: number): Point => {
    const before = pointAt(points, Math.max(0, i - 1));
    const after = pointAt(points, Math.min(last, i + 1));
    return unit([after[0] - before[0], after[1] - before[1]]);
  };
  const [startX, startY] = pointAt(points, 0);
  let d = `M${format(startX)} ${format(startY)}`;
  for (let i = 0; i < last; i += 1) {
    const [x0, y0] = pointAt(points, i);
    const [x1, y1] = pointAt(points, i + 1);
    const reach = Math.hypot(x1 - x0, y1 - y0) / 3;
    const [tx0, ty0] = tangent(i);
    const [tx1, ty1] = tangent(i + 1);
    d += `C${format(x0 + tx0 * reach)} ${format(y0 + ty0 * reach)} ${format(x1 - tx1 * reach)} ${format(y1 - ty1 * reach)} ${format(x1)} ${format(y1)}`;
  }
  return d;
}

const signedPower = (value: number, exponent: number): number => Math.sign(value) * Math.abs(value) ** exponent;

/** The loop's two radii round a box: a little wider than the box, so the line never touches what it marks. */
const loopRadii = (box: Rect): Point => [(box.w / 2) * 1.18 + clamp(box.w * 0.08, 8, 24), (box.h / 2) * 1.18 + clamp(box.h * 0.12, 8, 24)];

/**
 * A loop round the box: a superellipse (it holds the corners of a wide or tall block without turning into a flat
 * sausage), started upper left, once and a bit round, closing slightly inside where it began. Same seed, same loop.
 */
export function handLoop(box: Rect, seed: string): string {
  const next = random(`circle:${seed}`);
  const roundness = 2.6;
  const [a, b] = loopRadii(box);
  const centreX = box.x + box.w / 2;
  const centreY = box.y + box.h / 2;
  const start = -Math.PI * (0.62 + next() * 0.1);
  const sweepAngle = Math.PI * 2 * 1.06;
  const steps = 18;
  const phase = next() * Math.PI * 2;
  const points: Point[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = start + sweepAngle * t;
    const shrink = 1 - 0.035 * t + Math.sin(phase + t * Math.PI * 2) * 0.012;
    points.push([
      centreX + a * shrink * signedPower(Math.cos(angle), 2 / roundness),
      centreY + b * shrink * signedPower(Math.sin(angle), 2 / roundness),
    ]);
  }
  return smooth(points);
}

/** Points of a quadratic curve from `from` to `to` that bows sideways by `bow`. */
function curve(from: Point, to: Point, bow: number): Point[] {
  const [nx, ny] = unit([-(to[1] - from[1]), to[0] - from[0]]);
  const control: Point = [(from[0] + to[0]) / 2 + nx * bow, (from[1] + to[1]) / 2 + ny * bow];
  return [0, 0.25, 0.5, 0.75, 1].map((t): Point => {
    const u = 1 - t;
    return [u * u * from[0] + 2 * u * t * control[0] + t * t * to[0], u * u * from[1] + 2 * u * t * control[1] + t * t * to[1]];
  });
}

/** A curved arrow from `tail` to `tip`, bowed sideways by `bow`, as one path: the shaft, then a head of two quick flicks `wing` long. */
export function pointer(tail: Point, tip: Point, bow: number, wing: number): string {
  const shaft = curve(tail, tip, bow);
  const end = pointAt(shaft, 4);
  const before = pointAt(shaft, 3);
  const heading = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const flick = (spread: number): string => {
    const angle = heading + Math.PI + spread;
    return smooth([end, [end[0] + Math.cos(angle) * wing * 0.5, end[1] + Math.sin(angle) * wing * 0.5], [end[0] + Math.cos(angle) * wing, end[1] + Math.sin(angle) * wing]]);
  };
  return smooth(shaft) + flick(0.5) + flick(-0.5);
}

/** Where a line coming from `toward` meets the loop round `box` (the loop's ellipse, a hair outside it). */
export function loopEdge(box: Rect, toward: Point): Point {
  const [a, b] = loopRadii(box);
  const centreX = box.x + box.w / 2;
  const centreY = box.y + box.h / 2;
  const angle = Math.atan2((toward[1] - centreY) / (b + 6), (toward[0] - centreX) / (a + 6));
  return [centreX + (a + 6) * Math.cos(angle), centreY + (b + 6) * Math.sin(angle)];
}

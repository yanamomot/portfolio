import type { CropRegion } from '@/components/erp-kit';

/**
 * The camera window never cuts text. A beat carries the text boxes round it (`text`, flat [x, y, w, h, ...]
 * in design px, read from its captures: public/tours/<stop>/text.json).
 * For any camera size, snapFrame re-centres and re-zooms the landed framing a little, and trims the
 * window's edges only where text still crosses them, so the window stays mostly content.
 */
export type TextBoxes = number[];

/** The boxes of a flat `text` array. */
export function boxesOf(text: TextBoxes | undefined): CropRegion[] {
  const out: CropRegion[] = [];
  if (!text) return out;
  for (let i = 0; i + 3 < text.length; i += 4) out.push({ x: text[i], y: text[i + 1], width: text[i + 2], height: text[i + 3] });
  return out;
}

/** Where the camera window lies on the screen (design px) for a frame `{x, y, scale}` in a camera of `size`. */
export function cameraWindow(
  frame: { x: number; y: number; scale: number },
  size: { width: number; height: number },
  designWidth: number,
  designHeight: number,
): CropRegion {
  const x = Math.max(0, -frame.x / frame.scale);
  const y = Math.max(0, -frame.y / frame.scale);
  const right = Math.min(designWidth, (size.width - frame.x) / frame.scale);
  const bottom = Math.min(designHeight, (size.height - frame.y) / frame.scale);
  return { x, y, width: right - x, height: bottom - y };
}

/** Sub-pixel slack (design px) when an edge meets the lit frame or the screen's border: rounding, never a cut. */
const PX_SLACK = 0.5;
/** Float slack for comparing scales and scores (a tie keeps the earlier, plainer candidate). */
const EPSILON = 1e-9;
/**
 * The lit window stays this far inside the camera (camera px): ScreenTour's CUE_INSET, the 3 px device edge plus 8 px
 * of screen, and half a pixel of rounding.
 */
const CAMERA_EDGE_INSET = 11.5;
/** Score cost of a shift, per share of the window moved: the claim stays near the centre unless moving keeps much more. */
const SHIFT_COST = 0.15;
/** Score cost of a zoom step, per share of scale changed: the beat keeps its own zoom unless changing keeps much more. */
const ZOOM_COST = 0.2;
/** Most edge moves (and line steps of one move) before clearWindow gives up: far above any real screen's need. */
const MAX_ROUNDS = 50;
const MAX_STEPS = 500;

/**
 * The part of `window` that holds `keep` and cuts no text box (each box whole inside or wholly out): each edge that cuts
 * text moves in, in one step, to the first line no box crosses within the window's other span, the edge that loses
 * the least screen first; then the others again over the smaller window. Null when an edge that cuts text cannot be
 * cleared without cutting into `keep`.
 */
function clearWindow(window: CropRegion, keep: CropRegion, boxes: CropRegion[]): CropRegion | null {
  let r = { ...window };
  const crossesX = (x: number, b: CropRegion) => b.x < x && x < b.x + b.width && b.y < r.y + r.height && b.y + b.height > r.y;
  const crossesY = (y: number, b: CropRegion) => b.y < y && y < b.y + b.height && b.x < r.x + r.width && b.x + b.width > r.x;
  /**
   * The first clear line from `from` moving in (`step` +1 or -1), along x or y; `band`: only runs in keep's rows (for
   * x) or columns (for y) count, the others are left out past their rows or columns in a later round.
   */
  const inBand = (axis: 'x' | 'y', b: CropRegion) =>
    axis === 'x' ? b.y < keep.y + keep.height && b.y + b.height > keep.y : b.x < keep.x + keep.width && b.x + b.width > keep.x;
  const clear = (axis: 'x' | 'y', from: number, step: 1 | -1, band = false) => {
    let v = from;
    for (let guard = 0; guard < MAX_STEPS; guard++) {
      const hits = boxes.filter((b) => (axis === 'x' ? crossesX(v, b) : crossesY(v, b)) && (!band || inBand(axis, b)));
      if (hits.length === 0) return v;
      v = step > 0
        ? Math.max(...hits.map((b) => (axis === 'x' ? b.x + b.width : b.y + b.height))) + 1
        : Math.min(...hits.map((b) => (axis === 'x' ? b.x : b.y))) - 1;
    }
    return v;
  };
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const right = r.x + r.width;
    const bottom = r.y + r.height;
    const moves: CropRegion[] = [];
    let dirty = false;
    const left = clear('x', r.x, 1);
    if (left !== r.x) {
      dirty = true;
      if (left <= keep.x + PX_SLACK) moves.push({ ...r, x: left, width: right - left });
    }
    const end = clear('x', right, -1);
    if (end !== right) {
      dirty = true;
      if (end >= keep.x + keep.width - PX_SLACK) moves.push({ ...r, width: end - r.x });
    }
    const top = clear('y', r.y, 1);
    if (top !== r.y) {
      dirty = true;
      if (top <= keep.y + PX_SLACK) moves.push({ ...r, y: top, height: bottom - top });
    }
    const foot = clear('y', bottom, -1);
    if (foot !== bottom) {
      dirty = true;
      if (foot >= keep.y + keep.height - PX_SLACK) moves.push({ ...r, height: foot - r.y });
    }
    if (!dirty) return r;
    // a side edge whose clear line would cut into keep: leave its crossing runs out past their rows instead (the
    // bottom up over runs below keep, the top down past runs above it), and the same across for a top or bottom edge
    if (moves.length === 0) {
      // an edge cleared of keep's rows (or columns) only: the runs it still crosses lie past keep, left out next round
      const bandLeft = clear('x', r.x, 1, true);
      if (bandLeft !== r.x && bandLeft <= keep.x + PX_SLACK) moves.push({ ...r, x: bandLeft, width: right - bandLeft });
      const bandEnd = clear('x', right, -1, true);
      if (bandEnd !== right && bandEnd >= keep.x + keep.width - PX_SLACK) moves.push({ ...r, width: bandEnd - r.x });
      const bandTop = clear('y', r.y, 1, true);
      if (bandTop !== r.y && bandTop <= keep.y + PX_SLACK) moves.push({ ...r, y: bandTop, height: bottom - bandTop });
      const bandFoot = clear('y', bottom, -1, true);
      if (bandFoot !== bottom && bandFoot >= keep.y + keep.height - PX_SLACK) moves.push({ ...r, height: bandFoot - r.y });
      const sideHits = boxes.filter((b) => crossesX(r.x, b) || crossesX(right, b));
      const below = sideHits.filter((b) => b.y >= keep.y + keep.height);
      const above = sideHits.filter((b) => b.y + b.height <= keep.y);
      if (below.length) moves.push({ ...r, height: Math.min(...below.map((b) => b.y)) - 1 - r.y });
      if (above.length) {
        const y = Math.max(...above.map((b) => b.y + b.height)) + 1;
        moves.push({ ...r, y, height: bottom - y });
      }
      const rowHits = boxes.filter((b) => crossesY(r.y, b) || crossesY(bottom, b));
      const rightOf = rowHits.filter((b) => b.x >= keep.x + keep.width);
      const leftOf = rowHits.filter((b) => b.x + b.width <= keep.x);
      if (rightOf.length) moves.push({ ...r, width: Math.min(...rightOf.map((b) => b.x)) - 1 - r.x });
      if (leftOf.length) {
        const x = Math.max(...leftOf.map((b) => b.x + b.width)) + 1;
        moves.push({ ...r, x, width: right - x });
      }
    }
    if (moves.length === 0) return null;
    r = moves.reduce((a, b) => (b.width * b.height > a.width * a.height ? b : a));
  }
  return null;
}

export interface Frame {
  x: number;
  y: number;
  scale: number;
}

/** A landed framing and the part of its window the camera shows (its edges stopped short of text). */
export interface Snapped {
  frame: Frame;
  clip: CropRegion;
  window: CropRegion;
}

const SHIFTS = [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3];
/** Fine shifts along one axis: a run that crosses both the lit frame and an edge clears with a few px of move. */
const NUDGES = [-0.04, -0.02, -0.01, 0.01, 0.02, 0.04];
const MOVES: [number, number][] = [
  ...SHIFTS.flatMap((sx) => SHIFTS.map((sy) => [sx, sy] as [number, number])),
  ...NUDGES.flatMap((n) => [[n, 0] as [number, number], [0, n] as [number, number]]),
];
const ZOOMS = [1, 1.08, 1.16, 1.25, 1.4, 1.56, 0.93, 0.85];

/**
 * The landed framing whose window keeps the most content with no edge through a text box: the base framing, or one a
 * little re-centred (up to 30 % of the window, or nudged 1–4 % along one axis) or re-zoomed (−15 % to +56 %, or to the screen's whole width or height,
 * within `minScale`–`maxScale`), its edges
 * then trimmed by clearWindow only where text still crosses them. `keepAt` is the lit frame and its outline for a
 * framing: it stays whole and clear of the camera's edge. Scored by the share of the window kept, less a little for
 * each shift and zoom step. Pure; the tours cache it per beat and camera size.
 */
export function snapFrame(
  base: Frame,
  size: { width: number; height: number },
  designWidth: number,
  designHeight: number,
  keepAt: (frame: Frame) => CropRegion,
  boxes: CropRegion[],
  limits: { minScale: number; maxScale: number },
): Snapped {
  const centre = { x: (size.width / 2 - base.x) / base.scale, y: (size.height / 2 - base.y) / base.scale };
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
  const baseWindow = cameraWindow(base, size, designWidth, designHeight);
  let best: (Snapped & { score: number }) | null = null;
  // zoom steps round the base, and the scales that show the screen's whole width or height (no side edges to cut)
  const zooms = [...ZOOMS, size.width / designWidth / base.scale, size.height / designHeight / base.scale];
  for (const zoom of zooms) {
    const scale = base.scale * zoom;
    if (zoom !== 1 && (scale < limits.minScale - EPSILON || scale > limits.maxScale + EPSILON)) continue;
    const w = size.width / scale;
    const h = size.height / scale;
    for (const [sx, sy] of MOVES) {
        const frame = {
          x: clamp(size.width / 2 - (centre.x + sx * w) * scale, size.width - designWidth * scale),
          y: clamp(size.height / 2 - (centre.y + sy * h) * scale, size.height - designHeight * scale),
          scale,
        };
        const window = cameraWindow(frame, size, designWidth, designHeight);
        const keep = keepAt(frame);
        // the lit frame stays clear of the camera's edge, except where that edge is the screen's own border
        const inset = CAMERA_EDGE_INSET / scale;
        const clearOfEdge =
          (window.x <= PX_SLACK || keep.x >= window.x + inset - PX_SLACK) &&
          (window.y <= PX_SLACK || keep.y >= window.y + inset - PX_SLACK) &&
          (window.x + window.width >= designWidth - PX_SLACK || keep.x + keep.width <= window.x + window.width - inset + PX_SLACK) &&
          (window.y + window.height >= designHeight - PX_SLACK || keep.y + keep.height <= window.y + window.height - inset + PX_SLACK);
        if (!clearOfEdge && (sx !== 0 || sy !== 0 || zoom !== 1)) continue;
        const clip = clearWindow(window, keep, boxes);
        if (!clip) continue;
        const kept = (clip.width * clip.height) / (window.width * window.height);
        const score = kept - SHIFT_COST * (Math.abs(sx) + Math.abs(sy)) - ZOOM_COST * Math.abs(zoom - 1);
        if (!best || score > best.score + EPSILON) best = { frame, clip, window, score };
    }
  }
  if (!best) return { frame: base, clip: baseWindow, window: baseWindow };
  return { frame: best.frame, clip: best.clip, window: best.window };
}


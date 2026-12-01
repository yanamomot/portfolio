'use client';

import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type JSX,
} from 'react';
import { createPortal } from 'react-dom';
import { FitFrame, type CropRegion } from '@/components/erp-kit';
import { Button } from '@/components/ui/Button';
import { SameSize } from '@/components/ui/SameSize';
import { tourControls } from '@/content/tour';
import { boxesOf, cameraWindow, snapFrame, type Frame, type Snapped } from './edges';
import { SWAP_MS, shownCaptures, whenDecoded } from './swap';
import { useRovingStop } from './useRovingStop';
import { useTourText } from './useTourText';
import type { ScreenTourProps, ScreenView, Sides, TourBeat, TourPhase } from './types';
import styles from './ScreenTour.module.css';
import { observeResize } from '@/lib/observeResize';

export type { ScreenTourProps, ScreenView, Sides, TourBeat, TourPhase } from './types';

/** Camera move between beats; the CSS transition uses the same value. */
const MOVE_MS = 700;
/** Largest camera zoom: a small region may grow a little past 1:1, never more (text stays crisp). */
const MAX_ZOOM = 1.25;
/** Legibility floor of a focus beat: never under this scale (14 px product text stays ≥ 8.4 px). */
const LEGIBLE_SCALE = 0.8;

/** The lit frame is the region plus this much screen on every side, in camera px (never tight to a field). */
const CUE_PAD = 12;
/** The lit frame's outline width (ScreenTour.module.css .cue / .glow): it lies outside the padded box. */
const CUE_OUTLINE = 2;
/**
 * The lit frame's padding on each side for `beat` at `scale` (camera px): CUE_PAD, or less on a side where the beat
 * names its `cueRoom` (the free screen round its region up to the nearest text, design px, measured on the capture),
 * so the outline passes before a neighbour's text. Where there is no room at all the outline lies on the region's own
 * edge (a negative pad of its width), never across the neighbour.
 */
function cuePad(beat: TourBeat, scale: number): Sides {
  const room = sides(beat.cueRoom ?? Infinity);
  const one = (r: number) => Math.max(-CUE_OUTLINE, Math.min(CUE_PAD, r * scale - CUE_OUTLINE));
  return { top: one(room.top), right: one(room.right), bottom: one(room.bottom), left: one(room.left) };
}

/** A pad or a room given as one number for every side, or per side. */
function sides(v: number | Sides): Sides {
  return typeof v === 'number' ? { top: v, right: v, bottom: v, left: v } : v;
}
/** The lit window stays this far inside the camera: the 3px device edge plus 8px of screen. */
const CUE_INSET = 3 + 8;
/** Margin a framed region keeps from the camera edge (its outline then clears CUE_INSET). */
const FRAME_MARGIN = CUE_INSET + CUE_PAD;
/** Default framing: the region takes about this share of the camera width… */
const TARGET_FILL = 0.6;
/** …and is always visibly closer than the overview. */
const MIN_FOCUS_STEP = 1.35;
/** Share of the camera that must be in view to start (and keep) the guide. */
const IN_VIEW = 0.5;
/** After the last scroll event this long, the visitor has stopped scrolling: the spotlight comes back. */
const SCROLL_IDLE_MS = 180;
/** After a landing, how long the camera's box is watched for a move no event reports (a stop sheet still unfolding). */
const SETTLE_WATCH_MS = 1000;
/** How long a scroll that brings the camera into view for a keyboard step is waited for, at most. */
const SCROLL_WATCH_MS = 2000;
/** Gap between the lit frame and its popover, and the popover's distance from the viewport edge. */
const POP_GAP = 14;
/** A popover over the camera keeps this far from its edge (or sits wholly outside it). */
const POP_CAMERA_INSET = 12;
const VIEW_MARGIN = 12;
/** The narrowest a popover gets when a wide frame leaves no room for its own width (14rem). */
const POP_MIN_WIDTH = 224;
/** Static stack instead of the camera: a narrow window (< 900px: a phone or a portrait tablet). */
const STACK_BELOW_PX = 900;
const STATIC_QUERIES = [`(max-width: ${STACK_BELOW_PX - 1}px)`];
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
/**
 * Every stack crop is a FitFrame crop (the overview's crop is the whole screen), so all of them share one device
 * frame and one left-aligned column: FitFrame scales the whole screen only at or above `minScale`, never reached.
 */
const ALWAYS_CROP = Number.POSITIVE_INFINITY;
/** Smallest scale for focus and event crops on the static stack. */
export const STACK_MIN_SCALE = 0.75;
/** Screen kept round a region on a stack crop, in design px. */
export const STACK_PAD = 16;
/** Every crop on the static stack has this width (or the stack's, when narrower): one left-aligned column. */
const STACK_MAX_PX = 960;

/* ---------- static stack or camera: read from media queries, server = camera (overview in the HTML) ---------- */

const subscribeStatic = (onChange: () => void) => {
  const lists = STATIC_QUERIES.map((q) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener?.('change', onChange));
  return () => lists.forEach((l) => l.removeEventListener?.('change', onChange));
};
const readStatic = () => STATIC_QUERIES.some((q) => window.matchMedia(q).matches);
const readStaticOnServer = () => false;
/** Reduced motion keeps the guide and cuts instead of travelling: read when a move starts, never to branch markup. */
const moveMs = () => (typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches ? 0 : MOVE_MS);

/* ---------- camera geometry ---------- */

interface Size {
  width: number;
  height: number;
}

const round = (n: number, digits: number) => Number(n.toFixed(digits)) || 0;

/**
 * How the camera frames a beat in a camera of `size`. The overview shows the whole screen. A focus or event region
 * is scaled to take about TARGET_FILL of the camera width (or the beat's own `zoom`), never less than a visible
 * step closer than the overview, never more than MAX_ZOOM or than fits with FRAME_MARGIN all round; then centred
 * as far as the screen allows (a region at the screen's edge sits towards that side of the camera).
 */
const fitsAt = (r: CropRegion, size: Size) =>
  Math.min((size.width - 2 * FRAME_MARGIN) / r.width, (size.height - 2 * FRAME_MARGIN) / r.height);

/** The legibility floor of a beat: its own `minScale` (a claim of giant display text), else LEGIBLE_SCALE. */
const floorOf = (beat: TourBeat): number => beat.minScale ?? LEGIBLE_SCALE;

/**
 * What the camera frames and lights for a focus or event beat in a camera of `size`: its `frame` (or region) and its
 * region when that fits at LEGIBLE_SCALE; otherwise its `focusPart` (framed and lit); otherwise null, and the tour
 * shows the static stack at this width (see legibleAt).
 */
function framing(beat: TourBeat, size: Size): { frame: CropRegion; lit: CropRegion } | null {
  // the focus part, when the beat names one, is what the camera frames and lights: only the claim
  if (beat.focusPart) return fitsAt(beat.focusPart, size) >= floorOf(beat) ? { frame: beat.focusPart, lit: beat.focusPart } : null;
  const whole = beat.frame ?? beat.region;
  if (fitsAt(whole, size) >= floorOf(beat)) return { frame: whole, lit: beat.region };
  if (fitsAt(beat.region, size) >= floorOf(beat)) return { frame: beat.region, lit: beat.region };
  return null;
}

/** Every focus and event beat can be shown at the legibility floor in a camera of `size`. */
function legibleAt(beats: TourBeat[], size: Size): boolean {
  return beats.every((b) => b.kind === 'overview' || framing(b, size) !== null);
}

/** The framing a beat gets before its window is snapped clear of text: centred on its frame, at its zoom. */
function baseFrame(beat: TourBeat, size: Size, designWidth: number, designHeight: number): Frame {
  const overview = Math.min(size.width / designWidth, size.height / designHeight);
  // the whole screen, centred where the camera's shape is not the screen's (cameraRatio)
  if (beat.kind === 'overview')
    return { x: Math.max(0, (size.width - designWidth * overview) / 2), y: Math.max(0, (size.height - designHeight * overview) / 2), scale: overview };
  // the camera frames `frame` when the beat names one (context kept in view round a smaller lit region), or the
  // beat's focusPart when the whole would fall under the legibility floor
  const r = framing(beat, size)?.frame ?? beat.frame ?? beat.region;
  const fits = fitsAt(r, size);
  const wanted = beat.zoom ?? Math.max((TARGET_FILL * size.width) / r.width, overview * MIN_FOCUS_STEP);
  const scale = Math.max(overview, Math.min(MAX_ZOOM, fits, Math.max(wanted, floorOf(beat))));
  // centred, then kept on the screen: the screen always fills the camera (an unclamped centre on a region near the
  // screen's edge shows the empty camera beyond it, which reads as a broken window)
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
  const x = clamp(size.width / 2 - (r.x + r.width / 2) * scale, size.width - designWidth * scale);
  const y = clamp(size.height / 2 - (r.y + r.height / 2) * scale, size.height - designHeight * scale);
  return { x, y, scale };
}

/** The lit frame with its padding and outline, in design px, for a beat framed at `frame`. */
function litBox(beat: TourBeat, frame: Frame, size: Size): CropRegion {
  const region = framing(beat, size)?.lit ?? beat.region;
  const pad = cuePad(beat, frame.scale);
  const o = CUE_OUTLINE / frame.scale;
  const left = region.x - pad.left / frame.scale - o;
  const top = region.y - pad.top / frame.scale - o;
  return {
    x: left,
    y: top,
    width: region.x + region.width + pad.right / frame.scale + o - left,
    height: region.y + region.height + pad.bottom / frame.scale + o - top,
  };
}

/** Snapped framings, per beat and camera size (snapFrame is a small search: run once per beat and size). */
const snapped = new WeakMap<TourBeat, Map<string, Snapped>>();

/**
 * A beat's landed framing in a camera of `size`, snapped so no edge of its window cuts text (tour/edges.ts):
 * re-centred or re-zoomed a little where that keeps more content, its edges trimmed only where text still crosses
 * them. Without text boxes (or for the overview), the base framing and its whole window.
 */
function snapOf(beat: TourBeat, size: Size, designWidth: number, designHeight: number): Snapped {
  const base = baseFrame(beat, size, designWidth, designHeight);
  if (beat.kind === 'overview' || !beat.text || !(size.width > 0)) {
    const window = cameraWindow(base, size, designWidth, designHeight);
    return { frame: base, clip: window, window };
  }
  const key = `${size.width}x${size.height}`;
  let cache = snapped.get(beat);
  if (!cache) snapped.set(beat, (cache = new Map()));
  const hit = cache.get(key);
  if (hit) return hit;
  const overview = Math.min(size.width / designWidth, size.height / designHeight);
  const result = snapFrame(base, size, designWidth, designHeight, (f) => litBox(beat, f, size), boxesOf(beat.text), {
    minScale: Math.max(overview, floorOf(beat)),
    maxScale: MAX_ZOOM,
  });
  cache.set(key, result);
  return result;
}

function cameraFrame(beat: TourBeat, size: Size, designWidth: number, designHeight: number): Frame {
  return snapOf(beat, size, designWidth, designHeight).frame;
}

/** The largest scale a tour shows its screen at in a camera of `size` (its image is fetched for that width). */
export function topScale(beats: TourBeat[], size: Size, designWidth: number, designHeight: number): number {
  return Math.max(...beats.map((b) => cameraFrame(b, size, designWidth, designHeight).scale));
}

function cameraTransform(beat: TourBeat, size: Size, designWidth: number, designHeight: number): string {
  const { x, y, scale } = cameraFrame(beat, size, designWidth, designHeight);
  return `translate(${round(x, 2)}px, ${round(y, 2)}px) scale(${round(scale, 6)})`;
}

/**
 * Where the framed region lands in the camera (camera px, padded, kept inside the camera): the "lit window"
 * that marks what a focus or event callout is about, since a region much smaller than the camera is shown
 * together with its surroundings.
 */
function cueRect(beat: TourBeat, size: Size, designWidth: number, designHeight: number) {
  const { x, y, scale } = cameraFrame(beat, size, designWidth, designHeight);
  const region = framing(beat, size)?.lit ?? beat.region;
  const pad = cuePad(beat, scale);
  const left = Math.max(CUE_INSET, region.x * scale + x - pad.left);
  const top = Math.max(CUE_INSET, region.y * scale + y - pad.top);
  const right = Math.min(size.width - CUE_INSET, (region.x + region.width) * scale + x + pad.right);
  const bottom = Math.min(size.height - CUE_INSET, (region.y + region.height) * scale + y + pad.bottom);
  return { left: round(left, 2), top: round(top, 2), width: round(right - left, 2), height: round(bottom - top, 2) };
}

/** The step badge's size (ScreenTour.module.css .badge) and how far it stays inside the camera's edge. */
const BADGE_PX = 26;
const BADGE_INSET = 4;

/** The gap between the step badge and the lit frame it stands beside. */
const BADGE_GAP = 6;

/**
 * Where the step badge stands (camera px, its top-left): beside the lit frame's top-left corner, on the first
 * side that covers no text box of the beat and stays inside the camera: left of the frame's top edge, above it, right
 * of it, below it; else on the corner itself. Without text boxes: left of the frame, else above it.
 */
function badgeAt(beat: TourBeat, size: Size, designWidth: number, designHeight: number): { left: number; top: number } {
  const cue = cueRect(beat, size, designWidth, designHeight);
  const f = cameraFrame(beat, size, designWidth, designHeight);
  const boxes = boxesOf(beat.text);
  const g = BADGE_GAP;
  const B = BADGE_PX;
  const candidates = [
    { left: cue.left - g - B, top: cue.top },
    { left: cue.left, top: cue.top - g - B },
    { left: cue.left + cue.width + g, top: cue.top },
    { left: cue.left, top: cue.top + cue.height + g },
    { left: cue.left + cue.width - B, top: cue.top - g - B },
    { left: cue.left - g - B, top: cue.top + cue.height - B },
  ];
  const inCamera = (p: { left: number; top: number }) =>
    p.left >= BADGE_INSET && p.top >= BADGE_INSET && p.left + B <= size.width - BADGE_INSET && p.top + B <= size.height - BADGE_INSET;
  const onText = (p: { left: number; top: number }) => {
    const r = { x: (p.left - f.x) / f.scale, y: (p.top - f.y) / f.scale, width: B / f.scale, height: B / f.scale };
    return boxes.some((b) => b.x < r.x + r.width && r.x < b.x + b.width && b.y < r.y + r.height && r.y < b.y + b.height);
  };
  const clear = candidates.find((p) => inCamera(p) && !onText(p));
  if (clear) return clear;
  return { left: Math.max(BADGE_INSET, cue.left - B / 2), top: Math.max(BADGE_INSET, cue.top - B / 2) };
}

/**
 * The part of the screen a landed camera shows (design px) when its snapped window's edges are trimmed short of text
 * (tour/edges.ts); null when the whole window shows (the overview, a clean window).
 */
function landedClip(beat: TourBeat, size: Size, designWidth: number, designHeight: number): CropRegion | null {
  if (beat.kind === 'overview' || !(size.width > 0)) return null;
  const { clip, window } = snapOf(beat, size, designWidth, designHeight);
  const same = (a: number, b: number) => Math.abs(a - b) < 0.5;
  if (same(clip.x, window.x) && same(clip.y, window.y) && same(clip.width, window.width) && same(clip.height, window.height)) return null;
  return clip;
}

/** The stage's clip for a landed clip (inset from the screen's own edges, design px), or none. */
function clipStyle(clip: CropRegion | null, designWidth: number, designHeight: number): string | undefined {
  if (!clip) return undefined;
  const r = (n: number) => Math.max(0, Math.round(n * 10) / 10);
  return `inset(${r(clip.y)}px ${r(designWidth - clip.x - clip.width)}px ${r(designHeight - clip.y - clip.height)}px ${r(clip.x)}px)`;
}

/**
 * A region with `pad` (STACK_PAD unless the beat names its own; one number or per side) of screen round it (regions fit element edges: the
 * device frame never touches them).
 */
function padded(r: CropRegion, designWidth: number, designHeight: number, pad: number | Sides = STACK_PAD): CropRegion {
  const p = sides(pad);
  const x = Math.max(0, r.x - p.left);
  const y = Math.max(0, r.y - p.top);
  return {
    x,
    y,
    width: Math.min(designWidth, r.x + r.width + p.right) - x,
    height: Math.min(designHeight, r.y + r.height + p.bottom) - y,
  };
}

/**
 * The cuts a focus or event crop shows on the static stack, for crops at most `cropWidth` px wide: its region when
 * that fits at STACK_MIN_SCALE, otherwise its stack region (a phone) — one cut, or several bands shown stacked in
 * one crop — each narrowed from the right if even that is too wide (the left edge is where reading starts). A
 * region that already fits is shown as it is (left-aligned, never widened into its neighbours).
 */
function stackBands(beat: TourBeat, cropWidth: number, designWidth: number, designHeight: number): CropRegion[] {
  // a beat with its own floor (giant display text) is shown whole, scaled down to the column, never cut
  const maxWidth = beat.minScale ? Infinity : Math.floor(cropWidth / STACK_MIN_SCALE);
  // the claim the camera frames (its focus part, or the stack's own claim) is what a crop shows too, when it fits
  const region = padded(beat.stackClaim ?? beat.focusPart ?? beat.region, designWidth, designHeight, beat.stackPad);
  if (!(cropWidth > 0) || region.width <= maxWidth || !beat.stackRegion) {
    return [!(cropWidth > 0) || region.width <= maxWidth ? region : { ...region, width: maxWidth }];
  }
  const bands = Array.isArray(beat.stackRegion) ? beat.stackRegion : [beat.stackRegion];
  return bands.map((b) => {
    const r = padded(b, designWidth, designHeight, beat.stackPad);
    return r.width <= maxWidth ? r : { ...r, width: maxWidth };
  });
}

/* ---------- one timer chain: pausable, one pending step at a time ---------- */

interface Pending {
  action: () => void;
  remaining: number;
  armedAt: number;
}

interface Chain {
  /** Replaces whatever was pending with `action` after `ms` (runs only while `canRun`). */
  schedule: (ms: number, action: () => void) => void;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
}

function createChain(canRun: () => boolean): Chain {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: Pending | null = null;
  const disarm = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  const arm = () => {
    if (!pending || timer !== null || !canRun()) return;
    pending.armedAt = Date.now();
    timer = setTimeout(() => {
      timer = null;
      const step = pending;
      pending = null;
      step?.action();
    }, pending.remaining);
  };
  return {
    schedule(ms, action) {
      disarm();
      pending = { action, remaining: ms, armedAt: 0 };
      arm();
    },
    cancel() {
      disarm();
      pending = null;
    },
    pause() {
      if (timer === null || !pending) return;
      disarm();
      pending.remaining = Math.max(0, pending.remaining - (Date.now() - pending.armedAt));
    },
    resume: arm,
  };
}

/* ---------- popover placement ---------- */

interface ViewRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
type PopSide = 'right' | 'left' | 'bottom' | 'top';
/** A popover place; `fits` is false for the last resort, when no place met every rule (see placePopover). */
interface PopPlace {
  side: PopSide;
  left: number;
  top: number;
  fits: boolean;
}

/**
 * Where the popover goes beside the lit frame (viewport px): right, else left, else below, else above — the first
 * side where it fits; along that side it is aligned with the frame and kept in view. It never covers the frame.
 *
 * `bounds` (viewport px) is the part of the page it may sit on: the tour's own sheet below the copy, clear of a sticky
 * strip over the page. Outside it lie the page's text (the stop copy, the route rail, the next sheet, which also
 * paints over it), so a place that leaves it is refused like one past the viewport. `avoid` (the beat dots) is kept
 * clear when a place across the camera's edge is the only one left, wherever another such place allows.
 * When no side fits it goes on the side with the most room, still kept inside the bounds.
 */
function placePopover(
  frame: ViewRect,
  pop: { width: number; height: number },
  view: { width: number; height: number },
  camera?: ViewRect,
  bounds?: ViewRect,
  avoid: ViewRect[] = [],
): PopPlace {
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  /** Where the popover may lie: the viewport less VIEW_MARGIN, cut to the bounds when given. */
  const area = (() => {
    const left = Math.max(VIEW_MARGIN, bounds?.left ?? -Infinity);
    const top = Math.max(VIEW_MARGIN, bounds?.top ?? -Infinity);
    const right = Math.min(view.width - VIEW_MARGIN, bounds ? bounds.left + bounds.width : Infinity);
    const bottom = Math.min(view.height - VIEW_MARGIN, bounds ? bounds.top + bounds.height : Infinity);
    return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
  })();
  const areaRight = area.left + area.width;
  const areaBottom = area.top + area.height;
  const along = {
    y: clamp(frame.top, area.top, areaBottom - pop.height),
    x: clamp(frame.left, area.left, areaRight - pop.width),
  };
  const room: Record<PopSide, number> = {
    right: areaRight - (frame.left + frame.width) - POP_GAP,
    left: frame.left - POP_GAP - area.left,
    bottom: areaBottom - (frame.top + frame.height) - POP_GAP,
    top: frame.top - POP_GAP - area.top,
  };
  const at = (side: PopSide): PopPlace => {
    if (side === 'right') return { side, left: frame.left + frame.width + POP_GAP, top: along.y, fits: true };
    if (side === 'left') return { side, left: frame.left - POP_GAP - pop.width, top: along.y, fits: true };
    if (side === 'bottom') return { side, left: along.x, top: frame.top + frame.height + POP_GAP, fits: true };
    return { side, left: along.x, top: frame.top - POP_GAP - pop.height, fits: true };
  };
  const box = (p: { left: number; top: number }): ViewRect => ({ left: p.left, top: p.top, ...pop });
  const meets = (a: ViewRect, b: ViewRect) =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
  const within = (a: ViewRect, b: ViewRect, inset: number) =>
    a.left >= b.left + inset &&
    a.top >= b.top + inset &&
    a.left + a.width <= b.left + b.width - inset &&
    a.top + a.height <= b.top + b.height - inset;
  /** In the area and off the frame: the least any place must be. */
  const allowed = (p: { left: number; top: number }) => !meets(box(p), frame) && within(box(p), area, -0.5);
  /** The popover sits fully inside the camera (POP_CAMERA_INSET from its edge) or fully outside it, never across. */
  const clean = (p: { left: number; top: number }) => {
    if (!allowed(p)) return false;
    const b = box(p);
    return !camera || !meets(b, camera) || within(b, camera, POP_CAMERA_INSET - 0.5);
  };
  const settle = (side: PopSide) => {
    const p = at(side);
    if (clean(p) || !camera) return p;
    const horizontal = side === 'right' || side === 'left';
    // 1. inside the camera: keep the main axis, bring the cross axis inside the camera's inset
    const inside = horizontal
      ? { ...p, top: clamp(p.top, camera.top + POP_CAMERA_INSET, camera.top + camera.height - POP_CAMERA_INSET - pop.height) }
      : { ...p, left: clamp(p.left, camera.left + POP_CAMERA_INSET, camera.left + camera.width - POP_CAMERA_INSET - pop.width) };
    if (clean(inside)) return inside;
    // 2. outside the camera: push it past the camera's edge on its own side
    const outside =
      side === 'right'
        ? { ...p, left: Math.max(p.left, camera.left + camera.width + POP_CAMERA_INSET) }
        : side === 'left'
          ? { ...p, left: Math.min(p.left, camera.left - POP_CAMERA_INSET - pop.width) }
          : side === 'bottom'
            ? { ...p, top: Math.max(p.top, camera.top + camera.height + POP_CAMERA_INSET) }
            : { ...p, top: Math.min(p.top, camera.top - POP_CAMERA_INSET - pop.height) };
    return clean(outside) ? outside : null;
  };
  const order: PopSide[] = ['right', 'left', 'bottom', 'top'];
  const need = (side: PopSide) => (side === 'right' || side === 'left' ? pop.width : pop.height);
  // first, off the screen: on the tour's own sheet beside the camera (a host that names its bounds, e.g. the dialog,
  // which leaves a free column for it), so the tip never covers the screen text it explains
  if (camera && bounds) {
    for (const side of order) {
      const p = at(side);
      const outside =
        side === 'right'
          ? { ...p, left: Math.max(p.left, camera.left + camera.width + POP_CAMERA_INSET) }
          : side === 'left'
            ? { ...p, left: Math.min(p.left, camera.left - POP_CAMERA_INSET - pop.width) }
            : side === 'bottom'
              ? { ...p, top: Math.max(p.top, camera.top + camera.height + POP_CAMERA_INSET) }
              : { ...p, top: Math.min(p.top, camera.top - POP_CAMERA_INSET - pop.height) };
      if (clean(outside) && !meets(box(outside), camera) && !avoid.some((a) => meets(box(outside), a))) return outside;
    }
  }
  // then on the screen it explains: inside the camera, in the dimmed screen beside the frame (outside it, the
  // popover would sit on whatever the page has there, e.g. the route rail)
  if (camera) {
    for (const side of order) {
      const p = at(side);
      const horizontal = side === 'right' || side === 'left';
      const inside = horizontal
        ? { ...p, top: clamp(p.top, camera.top + POP_CAMERA_INSET, camera.top + camera.height - POP_CAMERA_INSET - pop.height) }
        : { ...p, left: clamp(p.left, camera.left + POP_CAMERA_INSET, camera.left + camera.width - POP_CAMERA_INSET - pop.width) };
      if (clean(inside) && within(box(inside), camera, POP_CAMERA_INSET - 0.5)) return inside;
    }
  }
  for (const side of order) {
    if (room[side] < need(side)) continue;
    const p = settle(side);
    if (p && clean(p)) return p;
  }
  // A frame that leaves no whole side, inside the camera or on the sheet round it: below (else above) the frame,
  // across the camera's edge onto the sheet; aligned with the frame, else with a camera edge, the dots kept clear
  // where one of those allows.
  if (camera) {
    const xs = [
      along.x,
      clamp(camera.left + POP_CAMERA_INSET, area.left, areaRight - pop.width),
      clamp(camera.left + camera.width - POP_CAMERA_INSET - pop.width, area.left, areaRight - pop.width),
    ];
    const across = (['bottom', 'top'] as const).flatMap((side) => xs.map((left) => ({ ...at(side), left })));
    const free = across.find((p) => allowed(p) && !avoid.some((a) => meets(box(p), a)));
    const any = free ?? across.find(allowed);
    if (any) return any;
  }
  const roomiest = order.reduce((a, b) => (room[b] / need(b) > room[a] / need(a) ? b : a));
  const last = { ...at(roomiest), fits: false };
  if (!bounds) return last;
  const horizontal = roomiest === 'right' || roomiest === 'left';
  // on a page that names its bounds it is kept inside them across its side too (it may then meet the frame's edge,
  // never cover the page's text or fall under its next sheet)
  return horizontal
    ? { ...last, left: clamp(last.left, area.left, areaRight - pop.width) }
    : { ...last, top: clamp(last.top, area.top, areaBottom - pop.height) };
}

/**
 * The part of the page the popover may sit on (viewport px): the tour's host sheet (the nearest
 * [data-tour-bounds], VIEW_MARGIN inside its edges) from the tour's own top down, so never on the copy above the tour,
 * a rail beside the sheet or the next sheet below; and below the sticky header over the page (--head-stuck, 0 where it does not stick). Without a
 * host: the viewport below that strip.
 */
function popBounds(tour: HTMLElement, view: { width: number; height: number }): ViewRect {
  const strip = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head-stuck')) || 0;
  const host = tour.closest<HTMLElement>('[data-tour-bounds]')?.getBoundingClientRect();
  const top = Math.max(strip, tour.getBoundingClientRect().top, host ? host.top + VIEW_MARGIN : -Infinity);
  const left = host ? host.left + VIEW_MARGIN : 0;
  const right = host ? host.right - VIEW_MARGIN : view.width;
  const bottom = host ? host.bottom - VIEW_MARGIN : view.height;
  return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

/** The lit frame in viewport px (the camera's box plus the lit window inside it). */
function frameInView(camera: HTMLElement, cue: { left: number; top: number; width: number; height: number }): ViewRect {
  const box = camera.getBoundingClientRect();
  return { left: box.left + cue.left, top: box.top + cue.top, width: cue.width, height: cue.height };
}

/** Share of a frame that lies inside the viewport. */
function shareInView(frame: ViewRect, view: { width: number; height: number }): number {
  const w = Math.max(0, Math.min(frame.left + frame.width, view.width) - Math.max(frame.left, 0));
  const h = Math.max(0, Math.min(frame.top + frame.height, view.height) - Math.max(frame.top, 0));
  return frame.width > 0 && frame.height > 0 ? (w * h) / (frame.width * frame.height) : 0;
}
/** The popover and the spotlight stand by their frame only while this much of it is in the viewport. */
const FRAME_IN_VIEW = 0.8;

/**
 * The spotlight's shape: the whole viewport minus its holes (the lit frame and the popover, or the camera while it
 * travels), as one even-odd path, so the dim never covers what it points at.
 */
/* holes round as the lit frame and the popover do (--radius: 4px) */
function spotlightPath(view: { width: number; height: number }, holes: (ViewRect & { radius?: number })[], area?: ViewRect): string {
  const n = (v: number) => Math.round(v * 10) / 10;
  const hole = ({ left: x, top: y, width: w, height: h, radius = 4 }: ViewRect & { radius?: number }) => {
    const k = Math.min(radius, w / 2, h / 2);
    return `M${n(x + k)} ${n(y)}H${n(x + w - k)}A${k} ${k} 0 0 1 ${n(x + w)} ${n(y + k)}V${n(y + h - k)}A${k} ${k} 0 0 1 ${n(x + w - k)} ${n(y + h)}H${n(x + k)}A${k} ${k} 0 0 1 ${n(x)} ${n(y + h - k)}V${n(y + k)}A${k} ${k} 0 0 1 ${n(x + k)} ${n(y)}Z`;
  };
  if (!area) return `path(evenodd, "M0 0H${view.width}V${view.height}H0Z${holes.map(hole).join('')}")`;
  // inside a dialog the dim covers only the screen (the dialog's own head and dots stay clear): a hole is cut to
  // that area, and one that lies outside it (the popover on the dialog's free field) is not needed
  const left = Math.max(0, area.left);
  const top = Math.max(0, area.top);
  const right = Math.min(view.width, area.left + area.width);
  const bottom = Math.min(view.height, area.top + area.height);
  const cut = holes.flatMap((h) => {
    const l = Math.max(h.left, left);
    const t = Math.max(h.top, top);
    const r = Math.min(h.left + h.width, right);
    const b = Math.min(h.top + h.height, bottom);
    return r > l && b > t ? [{ ...h, left: l, top: t, width: r - l, height: b - t }] : [];
  });
  return `path(evenodd, "M${n(left)} ${n(top)}H${n(right)}V${n(bottom)}H${n(left)}Z${cut.map(hole).join('')}")`;
}

/* ---------- the component ---------- */

interface Guide {
  /** The beat the guide is on (0 = the overview): the dots, the popover's number and text and the screen follow it at
   * once; the camera follows once that screen is in place (swap.ts). */
  index: number;
  /** The beat the camera frames or moves to: `index` once its screen is shown (decoded and cross-faded in). */
  camera: number;
  /** The beat the camera has landed on: the screen's beat-owned state follows it (never mid-move). */
  shown: number;
  /** The camera has landed on `index`: the region is lit. */
  landed: boolean;
  /** The event has happened (the screen is in its after phase). */
  after: boolean;
  /** The beat is ready to explain: landed, and on the event beat its change has played (`eventMs`). */
  settled: boolean;
  /** The guide is running: false before it starts and once the visitor ends it (Esc, close). */
  guiding: boolean;
  /** The polite live text: the popover's text, only after a visitor move (never on the first, automatic landing). */
  live: string;
}

/**
 * A guided focus over one real Full HD screen. When the
 * stop is half in view the camera eases from the overview onto the first focus beat and waits; a popover beside
 * the lit frame explains it and offers Next (on the event: Replay); a spotlight dims the viewport round the frame.
 * Nothing moves on by itself after a landing. Narrow windows get a static stack of crops with inline callouts.
 */
export function ScreenTour({ label, designWidth, designHeight, beats: givenBeats, renderScreen, cameraRatio, loadText }: ScreenTourProps): JSX.Element {

  // A base from the tour's own label, not useId: the same on the server and the client whatever the tour is
  // mounted in (useId inside a code-split island once differed and broke every aria idref). One tour per label.
  const idBase = `tour-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
  const narrow = useSyncExternalStore(subscribeStatic, readStatic, readStaticOnServer);
  /** The camera at this width cannot show a focus beat at the legibility floor (and it names no focusPart). */
  const [tooSmall, setTooSmall] = useState(false);
  const isStatic = narrow || tooSmall;
  // the stop's text boxes, loaded once the camera is in use (a tour in a dialog loads them as the dialog opens; the
  // guide starts on the overview, which does not snap, so they are in before the first focus beat)
  const { beats } = useTourText(givenBeats, loadText, !isStatic);
  const last = beats.length - 1;
  /** Guided beats are the focus and event beats; the overview is the first paint and the screen at rest. */
  const guided = last;

  const cameraRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLOListElement>(null);
  /** While the legibility fallback shows the stack: an empty, hidden box with the camera's own CSS, measured. */
  const probeRef = useRef<HTMLDivElement>(null);
  /** The camera width that fell under the legibility floor: the tour comes back only in a larger camera. */
  const fellAt = useRef(0);
  const popRef = useRef<HTMLDivElement>(null);
  const tourRef = useRef<HTMLElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  /** The beat whose focus move already scrolled the camera into view (one try per move, never a scroll loop). */
  const focusScrolled = useRef<number | null>(null);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [stackWidth, setStackWidth] = useState(0);
  const [size, setSize] = useState<Size | null>(null);
  /* a refit (first measurement, resize) snaps; only a beat change glides */
  const [snap, setSnap] = useState(true);
  const [guide, setGuide] = useState<Guide>({
    index: 0,
    camera: 0,
    shown: 0,
    landed: true,
    after: false,
    settled: true,
    guiding: false,
    live: '',
  });
  /** The dots are one tab stop (the current step's), arrow keys inside. */
  const roving = useRovingStop(Math.max(guide.index - 1, 0), guided);

  const [inViewState, setInViewState] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  /** Popover placement, in px of the tour's own box (it lives in the tour, after the dots, in reading order). */
  const [place, setPlace] = useState<{ side: PopSide; left: number; top: number; glide: boolean } | null>(null);
  /** The beat the popover was last placed for (null: not placed in this guide). */
  const placedFor = useRef<number | null>(null);
  /** The spotlight's clip path (viewport px) and whether a change of it sweeps with the camera; null when dark. */
  const [spot, setSpot] = useState<{ path: string; sweep: boolean } | null>(null);
  /** The lit frame in viewport px once the camera has landed: the outline and glow drawn above the spotlight. */
  const [glow, setGlow] = useState<ViewRect | null>(null);
  /** The popover has shown in this guide: it stays mounted through later moves (focus stays inside, Esc works). */
  const [popLive, setPopLive] = useState(false);
  /** Enough of the lit frame is in the viewport for the popover to stand by it. */
  const [frameShown, setFrameShown] = useState(true);
  /** The furthest beat visited: its dots stay marked after the guide ends. */
  const [visited, setVisited] = useState(0);
  /** Bumped when the camera's box has moved under a placed popover without a scroll (the stop sheet still unfolding). */
  const [relayout, setRelayout] = useState(0);
  /** The beat whose lit frame (glow, spotlight) has gone out: it names litMs; reset on every move. */
  const [litOver, setLitOver] = useState<number | null>(null);
  /** The camera's viewport box the popover, the holes and the glow were last placed from. */
  const placedFrom = useRef<ViewRect | null>(null);

  const inView = useRef(false);
  const started = useRef(false);
  const prevSpot = useRef<{ lit: boolean; index: number }>({ lit: false, index: 0 });
  const scrollingRef = useRef(false);
  const focusPending = useRef(false);
  const sizeRef = useRef<Size | null>(null);
  const chain = useRef<Chain | null>(null);
  chain.current ??= createChain(
    () =>
      inView.current &&
      !scrollingRef.current &&
      (typeof document === 'undefined' || document.visibilityState !== 'hidden'),
  );

  /**
   * Moves the camera to beat `index` and waits there: land (the region lights) → on the event, its change plays
   * for `eventMs` → settled (the popover explains it). One pending step at a time. `visitor`: a visitor asked for
   * this beat, so once it settles its text is announced and focus moves into the popover; the automatic first
   * landing does neither. Index 0 with `guiding` false is the screen at rest (the guide has ended).
   */
  const go = (index: number, visitor: boolean, guiding = true) => {
    const c = chain.current!;
    started.current = true;
    setLitOver(null);
    setSnap(false);
    setGuide((g) => ({ ...g, index, landed: false, after: false, settled: false, guiding, live: '' }));
    if (!guiding) setPopLive(false);
    landing.current = { index, visitor, guiding };
    // the camera already frames this beat's screen: it lands where it is (or completes its move); otherwise the swap
    // effect below moves it once the beat's screen is in place
    if (guideRef.current.camera === index) {
      c.cancel();
      land();
    }
  };
  /** The step after a move: land on the beat `go` asked for, after MOVE_MS (the camera's glide). */
  const landing = useRef<{ index: number; visitor: boolean; guiding: boolean } | null>(null);
  const land = () => {
    const c = chain.current!;
    const step = landing.current;
    if (!step) return;
    const { index, visitor, guiding } = step;
    c.schedule(moveMs(), () => {
      const event = beats[index].kind === 'event';
      setGuide((g) => ({ ...g, shown: index, landed: true, after: event }));
      if (guiding) setVisited((v) => Math.max(v, index));
      const settle = () => {
        // a visitor's move: focus goes into the popover, and its text is spoken there (the dialog's name); the
        // live region speaks only if focus could not move (announceOnly)
        if (visitor && guiding) focusPending.current = true;
        if (guiding) setPopLive(true);
        setGuide((g) => ({ ...g, settled: true }));
      };
      const eventMs = event ? (beats[index].eventMs ?? 0) : 0;
      if (eventMs > 0) c.schedule(eventMs, settle);
      else settle();
    });
  };
  const landRef = useRef(land);
  const next = () => {
    // on the event beat Replay waits until the change has played
    if (guide.index === last && !guide.settled) return;
    go(guide.index < last ? guide.index + 1 : 0, true);
  };
  /** The beat the guide was on when the visitor hid the tip: "Show tip" brings the popover back there. */
  const endedAt = useRef(1);
  /** Esc or close: the guide ends, the camera eases back to the whole screen at rest, focus returns to the dots. */
  const end = () => {
    endedAt.current = Math.max(1, guide.index);
    const back = dotRefs.current[Math.max(0, guide.index - 1)];
    if (popRef.current?.contains(document.activeElement)) back?.focus();
    go(0, false, false);
  };

  const goRef = useRef(go);
  const guideRef = useRef(guide);
  const endRef = useRef(end);
  useLayoutEffect(() => {
    goRef.current = go;
    guideRef.current = guide;
    endRef.current = end;
    landRef.current = land;
  });

  /* the controls work only once the island runs: until then they keep their room but are not shown */
  const [ready, setReady] = useState(false);
  /** Where the spotlight and the glow go: the page, or the modal dialog the tour is in (the top layer paints over the
   * page, so a layer left in the body would sit under the dialog, unseen). */
  const [layerHost, setLayerHost] = useState<HTMLElement | null>(null);
  useEffect(() => setReady(true), []);
  // again when the layout flips (a camera that appears later, e.g. inside a dialog, finds its host then)
  useEffect(() => {
    setLayerHost(tourRef.current?.closest('dialog') ?? document.body);
  }, [isStatic]);

  // Camera size: the CSS decides it (aspect + the stop's height reserve); read before paint, re-read on resize.
  useLayoutEffect(() => {
    const el = cameraRef.current;
    if (isStatic || !el) return;
    const measure = () => {
      const nextSize = { width: el.clientWidth, height: el.clientHeight };
      const prev = sizeRef.current;
      if (prev && prev.width === nextSize.width && prev.height === nextSize.height) return;
      sizeRef.current = nextSize;
      setSize(nextSize);
      setSnap(true);
      // a focus beat would fall under the legibility floor here: this width shows the static stack instead
      if (nextSize.width > 0 && !legibleAt(beats, nextSize)) {
        fellAt.current = nextSize.width;
        setTooSmall(true);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    const unobserve = observeResize([el], measure);
    return () => {
      window.removeEventListener('resize', measure);
      unobserve();
    };
  }, [isStatic, beats]);

  // Back from the legibility fallback: the camera this tour would get is measured on the probe (the camera's own CSS
  // in the same place, hidden), never predicted, and the tour comes back only when that camera is legible and wider
  // than the one that fell back, so a scrollbar the stack adds or removes can never flip it back and forth.
  useLayoutEffect(() => {
    const el = probeRef.current;
    if (!tooSmall || narrow || !el) return;
    const measure = () => {
      const probe = { width: el.clientWidth, height: el.clientHeight };
      if (probe.width > fellAt.current && legibleAt(beats, probe)) setTooSmall(false);
    };
    measure();
    window.addEventListener('resize', measure);
    const unobserve = observeResize([el], measure);
    return () => {
      window.removeEventListener('resize', measure);
      unobserve();
    };
  }, [tooSmall, narrow, beats]);

  // Static stack: its width decides how much of a wide region fits at the 0.75 floor.
  useLayoutEffect(() => {
    const el = stackRef.current;
    if (!isStatic || !el) return;
    const measure = () => setStackWidth(Math.min(el.clientWidth, STACK_MAX_PX));
    measure();
    return observeResize([el], measure);
  }, [isStatic]);

  const stageRef = useRef<HTMLDivElement>(null);

  // Screen first, then the camera: once the new beat's screen is committed, a beat that shows other captures
  // waits until they are decoded and cross-faded in at the old framing; one on the same captures moves at once.
  const framedCaptures = useRef('');
  useLayoutEffect(() => {
    if (isStatic) return;
    if (guide.camera === guide.index) {
      framedCaptures.current = shownCaptures(stageRef.current);
      return;
    }
    const index = guide.index;
    const moveTo = () => {
      setGuide((g) => (g.index === index ? { ...g, camera: index } : g));
      landRef.current();
    };
    if (shownCaptures(stageRef.current) === framedCaptures.current) {
      moveTo();
      return;
    }
    let cancelled = false;
    const decoding = whenDecoded(stageRef.current);
    const swap = () => {
      if (!cancelled) chain.current!.schedule(moveMs() === 0 ? 0 : SWAP_MS, moveTo);
    };
    if (decoding) void decoding.then(swap);
    else swap();
    return () => {
      cancelled = true;
    };
  }, [guide.index, guide.camera, isStatic]);

  // Start when half in view; pause out of view and in a hidden tab.
  useEffect(() => {
    const el = cameraRef.current;
    const c = chain.current!;
    if (isStatic || !el) return;
    const onVisibility = () => (document.visibilityState === 'hidden' ? c.pause() : c.resume());
    document.addEventListener('visibilitychange', onVisibility);
    // Back from the static stack (a resize across 900 px): the cleanup below cancelled the pending step, so land
    // the camera again where it was going (a landed, settled beat simply waits).
    const pickUp = () => {
      const g = guideRef.current;
      if (g.landed && g.settled) return;
      goRef.current(g.index, false, g.guiding);
    };
    const show = (visible: boolean) => {
      inView.current = visible;
      setInViewState(visible);
    };
    if (typeof IntersectionObserver === 'undefined') {
      // nothing to wait for: start at once
      show(true);
      if (started.current) pickUp();
      else goRef.current(0, false);
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        c.cancel();
      };
    }
    if (started.current) pickUp();
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        show(entry.isIntersecting && entry.intersectionRatio >= IN_VIEW);
        if (!inView.current) return c.pause();
        if (started.current) return c.resume();
        goRef.current(0, false);
      },
      { threshold: [0, IN_VIEW] },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      c.cancel();
    };
  }, [isStatic]);

  // a beat that names litMs lights its frame only that long after landing (the dialog it names closes onto other rows)
  const litMs = beats[guide.index].litMs;
  useEffect(() => {
    if (!guide.landed || litMs === undefined || guide.camera !== guide.index) return;
    const timer = setTimeout(() => setLitOver(guide.index), litMs);
    return () => clearTimeout(timer);
  }, [guide.landed, guide.camera, guide.index, litMs]);
  const litDone = guide.landed && litOver === guide.index;

  /** The beat the camera frames (its lit frame, spotlight and popover place); the guide's beat once its screen is in. */
  const current = beats[guide.camera];
  const overviewBeat = current.kind === 'overview';
  // the overview's frame is the whole screen in the camera (its popover sits on the screen, no lit outline).
  // Memoized for its reference: the placement layout effect and the focus effect below depend on it, and a new
  // object every render would re-run them on every render (it changes only with the beat or the camera size).
  const cue = useMemo(
    () =>
      size && size.width > 0
        ? overviewBeat
          ? { left: CUE_INSET, top: CUE_INSET, width: size.width - 2 * CUE_INSET, height: size.height - 2 * CUE_INSET }
          : cueRect(current, size, designWidth, designHeight)
        : null,
    [size, overviewBeat, current, designWidth, designHeight],
  );
  // the popover appears on the first settled beat and stays through later moves, travelling with the camera
  const open = ready && guide.guiding && cue !== null && (popLive || (guide.landed && guide.settled));
  const lit = ready && guide.guiding && inViewState && !scrolling && frameShown;

  // Scrolling lifts the spotlight and pauses the guide (it never blocks the scroll); the popover sits in the tour,
  // so it rides with its frame; once the visitor stops, both settle again.
  useEffect(() => {
    if (isStatic) return;
    const c = chain.current!;
    let idle: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (!scrollingRef.current) {
        scrollingRef.current = true;
        setScrolling(true);
        c.pause();
      }
      if (idle !== null) clearTimeout(idle);
      idle = setTimeout(() => {
        idle = null;
        scrollingRef.current = false;
        setScrolling(false);
        c.resume();
      }, SCROLL_IDLE_MS);
    };
    // in a modal dialog the dialog's own box scrolls (no window scroll): its scroll lifts and re-places the same way
    const box = layerHost && layerHost !== document.body ? layerHost : null;
    window.addEventListener('scroll', onScroll, { passive: true });
    box?.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      box?.removeEventListener('scroll', onScroll);
      if (idle !== null) clearTimeout(idle);
      scrollingRef.current = false;
    };
  }, [isStatic, layerHost]);

  // Popover and spotlight geometry, measured before paint from the lit frame's target place in the viewport. On a move
  // the spotlight's holes (frame and popover) and the popover travel with the camera to the new beat (700 ms, the
  // camera's curve), so nothing jumps at landing; the lit outline and glow light up above the dim once landed. The
  // popover and the spotlight stand by the frame only while at least FRAME_IN_VIEW of it is in the viewport.
  useLayoutEffect(() => {
    const cam = cameraRef.current;
    const root = tourRef.current;
    if (!cam || !root || !guide.guiding || !cue) {
      setPlace(null);
      placedFor.current = null;
      setSpot(null);
      setGlow(null);
      prevSpot.current = { lit: false, index: guide.camera };
      return;
    }
    if (scrolling) return;
    const view = { width: document.documentElement.clientWidth || window.innerWidth, height: window.innerHeight };
    const frame = frameInView(cam, cue);
    const shown = shareInView(frame, view) >= FRAME_IN_VIEW;
    setFrameShown(shown);
    if (!shown) {
      // nothing is placed now: the settle watch has no placement to compare the camera with
      placedFrom.current = null;
      setSpot(null);
      setGlow(null);
      prevSpot.current = { lit: false, index: guide.camera };
      return;
    }
    const camBox = cam.getBoundingClientRect();
    const camera = { left: camBox.left, top: camBox.top, width: camBox.width, height: camBox.height };
    placedFrom.current = camera;
    const pop = popRef.current;
    /** The overview's popover stands beside the camera, not inside its frame: it needs its own hole. */
    let popOutside = false;
    let popHole: ViewRect & { radius: number } = { left: frame.left + frame.width / 2, top: frame.top + frame.height / 2, width: 0, height: 0, radius: 0 };
    if (pop) {
      // measured at its own width (the CSS one): a narrowing from an earlier placement is undone first
      pop.style.width = '';
      let popSize = { width: pop.offsetWidth, height: pop.offsetHeight };
      const bounds = popBounds(root, view);
      const dots = root.querySelector<HTMLElement>('[data-tour-dots]')?.getBoundingClientRect();
      const avoid = dots ? [dots] : [];
      // the overview: beside the camera on the sheet when the host leaves room there, else on the screen itself,
      // in the camera's lower left corner (the whole screen is its frame), in view and below a sticky strip over the page
      const besideCamera = {
        side: 'right' as const,
        left: camera.left + camera.width + POP_CAMERA_INSET,
        top: Math.max(bounds.top, camera.top),
        fits: true,
      };
      const besideFits =
        !!root.closest('[data-tour-bounds]') &&
        camera.width > 0 &&
        besideCamera.left + popSize.width <= bounds.left + bounds.width && besideCamera.top + popSize.height <= Math.min(view.height, bounds.top + bounds.height);
      popOutside = overviewBeat && besideFits;
      let at: PopPlace = overviewBeat && besideFits
        ? besideCamera
        : overviewBeat
        ? {
            side: 'bottom',
            left: Math.max(VIEW_MARGIN, camera.left + POP_CAMERA_INSET),
            top: Math.max(
              bounds.top,
              Math.min(view.height - VIEW_MARGIN - popSize.height, camera.top + camera.height - POP_CAMERA_INSET - popSize.height),
            ),
            fits: true,
          }
        : placePopover(frame, popSize, view, camera, bounds, avoid);
      // A frame too wide for a whole popover beside it anywhere: the popover narrows to the dimmed screen on the
      // frame's roomier side (never under POP_MIN_WIDTH; its text then runs under the number, see .pop) and is placed
      // again; if even that finds no clean place, it keeps its own width.
      if (!at.fits) {
        const room = Math.max(
          frame.left - POP_GAP - (camera.left + POP_CAMERA_INSET),
          camera.left + camera.width - POP_CAMERA_INSET - (frame.left + frame.width) - POP_GAP,
        );
        const width = Math.floor(Math.min(popSize.width, room));
        if (width >= POP_MIN_WIDTH) {
          pop.style.width = `${width}px`;
          const narrow = { width: pop.offsetWidth, height: pop.offsetHeight };
          const again = placePopover(frame, narrow, view, camera, bounds, avoid);
          if (again.fits) {
            at = again;
            popSize = narrow;
          } else pop.style.width = '';
        }
      }
      const rootBox = root.getBoundingClientRect();
      // it glides only to a new beat's frame; its first placement, a refit and a re-placement (the sheet settling)
      // put it in place at once, so it never travels across the frame
      const glide = !snap && placedFor.current !== null && placedFor.current !== guide.camera;
      placedFor.current = guide.camera;
      setPlace({ side: at.side, left: at.left - rootBox.left, top: at.top - rootBox.top, glide });
      popHole = { left: at.left, top: at.top, ...popSize, radius: 4 };
    }
    // a change of the holes sweeps with the camera only on a move between two lit beats
    const sweep = prevSpot.current.lit && prevSpot.current.index !== guide.camera && !snap;
    prevSpot.current = { lit: true, index: guide.camera };
    // the overview's popover lies inside its frame (the whole camera): a second, overlapping hole would fill again
    // under the even-odd rule and dim the popover
    // the frame's time is over (litMs): no dim and no outline, the popover stays
    const inDialog = root.closest('dialog') !== null;
    setSpot(
      litDone
        ? null
        : { path: spotlightPath(view, overviewBeat && !popOutside ? [frame] : [frame, popHole], inDialog ? camera : undefined), sweep },
    );
    setGlow(guide.landed && !overviewBeat && !litDone ? frame : null);
  }, [guide.guiding, guide.landed, cue, scrolling, guide.camera, open, snap, relayout, overviewBeat, litDone]);

  // The fixed layers (holes, glow) are placed in viewport px once per landing. A stop sheet may still be settling
  // (its unfold is a transform, which no scroll or resize event reports): for a while after a landing, if the
  // camera's box has moved and come to rest without a scroll, everything is placed again (SETTLE_WATCH_MS).
  useEffect(() => {
    if (!guide.landed || !guide.guiding || isStatic || typeof requestAnimationFrame !== 'function') return;
    let frame = 0;
    const until = Date.now() + SETTLE_WATCH_MS;
    let last: ViewRect | null = null;
    const tick = () => {
      const cam = cameraRef.current;
      const from = placedFrom.current;
      if (!cam || !from || Date.now() > until) return;
      const r = cam.getBoundingClientRect();
      const now = { left: r.left, top: r.top, width: r.width, height: r.height };
      const same = (a: ViewRect, b: ViewRect) =>
        Math.abs(a.left - b.left) < 0.5 && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.width - b.width) < 0.5;
      if (!scrollingRef.current && !same(now, from) && last && same(now, last)) return setRelayout((n) => n + 1);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [guide.landed, guide.guiding, guide.index, isStatic, relayout]);

  // Focus moves into the popover only after a visitor's move, once the beat has settled and the popover is placed
  // (it is hidden until then, and a hidden button cannot take focus). Its name (the callout) is spoken there; the
  // live region speaks only if focus could not move.
  useEffect(() => {
    if (!open || !guide.settled || !focusPending.current) return;
    const cam = cameraRef.current;
    // Whether the frame is in view now, measured here (the frameShown state may still be the last placement's): a
    // step whose frame is in view never scrolls.
    const viewNow = () => ({ width: document.documentElement.clientWidth || window.innerWidth, height: window.innerHeight });
    const shownNow = () => (cam && cue ? shareInView(frameInView(cam, cue), viewNow()) >= FRAME_IN_VIEW : frameShown);
    /** Focus could not enter the popover: it stays in the tour, on this beat's dot, and the live region speaks. */
    const fallBack = () => {
      focusPending.current = false;
      focusScrolled.current = null;
      if (!tourRef.current?.contains(document.activeElement)) dotRefs.current[Math.max(0, guide.index - 1)]?.focus();
      const text = beats[guide.index].callout;
      setGuide((g) => ({ ...g, live: text }));
    };
    if (shownNow()) {
      if (place && frameShown) {
        primaryRef.current?.focus();
        focusPending.current = false;
        focusScrolled.current = null;
        if (document.activeElement !== primaryRef.current) fallBack();
        return;
      }
      // in view but not placed for it yet (this commit read the state before the placement's update, or the camera
      // came into view without a scroll the tour hears): place again, which runs this effect again
      setRelayout((n) => n + 1);
      return;
    }
    if (focusScrolled.current === guide.index) return;
    // The frame is too far out of view for the popover to stand by it (a keyboard move from a dot near the viewport
    // edge), so it is never placed: bring the camera into view once, without waiting for a place. Its
    // step is spoken at once (a backstop if focus never gets in). Once the camera has stood still for SCROLL_IDLE_MS
    // (whatever scrolled: the window or the tour dialog), the popover is placed again if the frame is now in view,
    // which runs this effect again and focus enters it; if it is still out of view, focus stays on the dot.
    focusScrolled.current = guide.index;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cam?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    const text = beats[guide.index].callout;
    setGuide((g) => ({ ...g, live: text }));
    if (!cam || typeof requestAnimationFrame !== 'function') return fallBack();
    const until = Date.now() + SCROLL_WATCH_MS;
    let top = cam.getBoundingClientRect().top;
    let stillSince = Date.now();
    let frame = 0;
    const watch = () => {
      const now = cam.getBoundingClientRect().top;
      if (Math.abs(now - top) >= 0.5) {
        top = now;
        stillSince = Date.now();
      }
      if (Date.now() - stillSince >= SCROLL_IDLE_MS || Date.now() > until) {
        if (shownNow()) setRelayout((n) => n + 1);
        else fallBack();
        return;
      }
      frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(frame);
  }, [open, place, frameShown, guide.index, guide.settled, beats, cue]);

  // Esc ends the guide, unless another part of the page handles it (a tooltip, a dialog, a drawer): only when
  // focus is in the tour or nowhere in particular, and nothing else took the key.
  useEffect(() => {
    if (!guide.guiding || isStatic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const active = document.activeElement;
      if (active && active !== document.body && !tourRef.current?.contains(active)) return;
      endRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [guide.guiding, isStatic]);

  const cameraStyle = {
    '--tour-w': designWidth,
    '--tour-aspect': cameraRatio ?? designWidth / designHeight,
    '--tour-ratio': cameraRatio ? String(cameraRatio) : `${designWidth} / ${designHeight}`,
  } as CSSProperties;
  const calloutId = (i: number) => `${idBase}-callout-${i}`;
  const popTitleId = `${idBase}-pop`;

  const staticTour = (
      <section
        ref={ready ? tourRef : undefined}
        className={`${styles.tour} ${ready ? '' : styles.preStack}`}
        aria-label={label}
        data-static=""
        data-ready={ready || undefined}
      >
        {/* the legibility fallback: the camera's own box, empty and hidden, measured to know when it is legible again */}
        {tooSmall && !narrow && (
          <div ref={probeRef} className={`${styles.camera} ${styles.probe}`} style={cameraStyle} data-camera="" data-camera-probe="" aria-hidden="true" />
        )}
        <ol ref={stackRef} className={styles.stack} style={{ '--tour-crop-max': `${STACK_MAX_PX}px` } as CSSProperties}>
          {beats.map((beat, i) => {
            const overview = beat.kind === 'overview';
            const phase: TourPhase = beat.kind === 'event' ? 'after' : 'before';
            const bandsAt = (width: number) =>
              overview
                ? [{ x: 0, y: 0, width: designWidth, height: designHeight }]
                : stackBands(beat, width, designWidth, designHeight);
            // the crop's scale (one for all its bands): the column's width over its widest band, at most 1:1; before the
            // stack is measured (server), 1:1
            const viewOf = (bands: CropRegion[]): ScreenView & { mode: 'stack' } => ({
              mode: 'stack',
              scale: Math.min(1, (stackWidth || designWidth) / Math.max(...bands.map((b) => b.width))),
            });
            /* the screen is shown, not used: nothing in a crop takes focus; the overview is a picture. Every crop
               is one device frame, left-aligned with the column, as wide as its widest band at the crop's scale (at
               most the column): a region narrower than the column at 1:1 is not padded out with empty screen.
               Its bands (one, or a stack region given as several) sit in it at that one scale (≤ 1; each band as
               wide as its share of the widest). */
            const cropOf = (bands: CropRegion[], attrs?: Record<string, string>) => {
              const view = viewOf(bands);
              const widest = Math.max(...bands.map((b) => b.width));
              const shown = { '--crop-width': `${Math.ceil(widest * view.scale)}px` } as CSSProperties;
              return (
                <div className={styles.crop} style={shown} inert aria-hidden={overview || undefined} {...attrs}>
                  {bands.map((band) => (
                    <div
                      key={`${band.x},${band.y}`}
                      className={styles.band}
                      data-beat={beat.id}
                    >
                      <div style={{ width: `${(band.width / widest) * 100}%` }}>
                        <FitFrame designWidth={designWidth} designHeight={designHeight} align="start" bare crop={band} minScale={ALWAYS_CROP}>
                          {/* the band's box is the cut's (CSS): a screen still loading leaves it empty */}
                          <Suspense fallback={null}>{renderScreen(phase, beat.id, view)}</Suspense>
                        </FitFrame>
                      </div>
                    </div>
                  ))}
                </div>
              );
            };
            /* Before the column is measured a beat with a stack region has two possible cuts (the region, or the
               phone bands, by the column's width): both are in the page and a container query on the column picks
               the one stackBands will, so the crop's height is the one the measurement keeps. */
            const wide = bandsAt(0);
            const switchAt = wide[0].width * STACK_MIN_SCALE;
            const both = !ready && !(stackWidth > 0) && !overview && !!beat.stackRegion;
            const crops = both ? (
              <>
                <style>{`[data-vw="${beat.id}"]{display:none}@container tourstack (min-width: ${switchAt}px){[data-vw="${beat.id}"]{display:grid}[data-vn="${beat.id}"]{display:none}}`}</style>
                {cropOf(wide, { 'data-vw': beat.id })}
                {cropOf(bandsAt(Math.ceil(switchAt) - 1), { 'data-vn': beat.id })}
              </>
            ) : (
              cropOf(bandsAt(stackWidth))
            );
            return (
              <li key={beat.id} className={styles.step}>
                <p className={styles.stepCallout}>
                  {/* the guided beats are numbered as in the popover; the overview is the screen itself */}
                  {!overview && <span className={styles.num}>{i}</span>}
                  <span>{beat.callout}</span>
                </p>
                {crops}
              </li>
            );
          })}
        </ol>
      </section>
  );

  const stageStyle: CSSProperties = {
    width: `${designWidth}px`,
    height: `${designHeight}px`,
    ...(size && size.width > 0 ? { transform: cameraTransform(current, size, designWidth, designHeight) } : null),
    // landed: the window's edges stop short of text (tour/edges.ts); moving: the whole screen
    ...(size && guide.landed && guide.camera === guide.index
      ? { clipPath: clipStyle(landedClip(current, size, designWidth, designHeight), designWidth, designHeight) }
      : null),
    ...(snap ? { transition: 'none' } : null),
  };
  const isLast = guide.index === last;

  // the step badge beside the lit frame, where it covers no text (badgeAt), as an offset from the glow's corner
  const badge =
    size && size.width > 0 && cue && !overviewBeat
      ? (() => {
          const at = badgeAt(current, size, designWidth, designHeight);
          return { left: at.left - cue.left, top: at.top - cue.top };
        })()
      : null;
  const layer =
    ready && layerHost
      ? createPortal(
          /* the spotlight: one fixed layer that dims the whole viewport a little, with holes for the lit frame and
             the popover (or the camera while it travels); it never takes a pointer, so the page scrolls and
             clicks through it */
          <>
            <div
              className={styles.spotlight}
              data-lit={(lit && spot !== null) || undefined}
              data-sweep={spot?.sweep || undefined}
              style={spot ? { clipPath: spot.path } : undefined}
              aria-hidden="true"
            />
            {/* the lit frame's outline (--state) and ignition glow, drawn above the dim at full strength once landed */}
            <div
              className={styles.glow}
              data-lit={(lit && glow !== null && guide.landed) || undefined}
              style={glow ? { translate: `${glow.left}px ${glow.top}px`, width: glow.width, height: glow.height } : { display: 'none' }}
              aria-hidden="true"
            >
              {/* the step's number on the frame's corner, above the dim like the outline */}
              {guide.camera > 0 && badge && (
                <span className={styles.badge} style={{ translate: `${badge.left}px ${badge.top}px` }}>
                  {guide.camera}
                </span>
              )}
            </div>
          </>,
          layerHost,
        )
      : null;

  const cameraTour = (
    <section
      ref={tourRef}
      className={`${styles.tour} ${ready ? '' : styles.preCamera}`}
      aria-label={label}
      data-beat={current.kind}
      data-ready={ready || undefined}
    >
      <div ref={cameraRef} className={styles.camera} style={cameraStyle} data-camera="">
        {/* the screen is shown, not used: the callouts carry it for assistive tech */}
        <div ref={stageRef} className={styles.stage} style={stageStyle} inert>
          {/* the camera's size is the screen's aspect (CSS): a screen still loading leaves it empty */}
          <Suspense fallback={null}>{renderScreen(guide.after ? 'after' : 'before', beats[guide.index].id, {
              mode: 'camera',
              eager: inViewState || undefined,
              scale: size && size.width > 0 ? topScale(beats, size, designWidth, designHeight) : undefined,
            })}</Suspense>
        </div>
        {/* the lit frame: the region plus 12 px, a lit outline with the ignition glow, once the camera has landed */}
        {cue && !overviewBeat && (
          <div
            className={styles.cue}
            style={{ transform: `translate(${cue.left}px, ${cue.top}px)`, width: cue.width, height: cue.height }}
            data-lit={(guide.guiding && guide.landed && !litDone && !(lit && glow !== null)) || undefined}
            aria-hidden="true"
          />
        )}
      </div>

      <div className={styles.controls} style={{ '--dot-count': guided } as CSSProperties}>
        <ol className={styles.dots} data-tour-dots="" {...roving.listProps}>
          {beats.slice(1).map((beat, j) => {
            const i = j + 1;
            return (
              <li key={beat.id}>
                <button
                  ref={(el) => {
                    dotRefs.current[j] = el;
                  }}
                  type="button"
                  className={styles.dot}
                  aria-label={`Step ${i} of ${guided}`}
                  aria-current={guide.guiding && i === guide.index ? 'step' : undefined}
                  aria-describedby={calloutId(i)}
                  data-seen={(guide.guiding ? i < guide.index : i <= visited) || undefined}
                  onClick={() => go(i, true)}
                  {...roving.itemProps(j)}
                />
              </li>
            );
          })}
        </ol>
        {/* after the guide has ended: "Show tip" brings the popover back on the beat it was hidden on, and a quiet
            Replay starts the guide again (both beside the dots, out of the row's flow) */}
        {!guide.guiding && visited > 0 && (
          <div className={styles.restart}>
            <Button
              variant="link"
              onClick={() => {
                dotRefs.current[endedAt.current - 1]?.focus();
                go(endedAt.current, true);
              }}
            >
              {tourControls.showTip}
            </Button>
            <Button
              variant="link"
              onClick={() => {
                // this button leaves as the guide starts: focus waits on the first dot until the popover can take it
                dotRefs.current[0]?.focus();
                go(0, true);
              }}
            >
              {tourControls.replay}
            </Button>
          </div>
        )}
      </div>

      {/* the popover: a non-modal dialog right after the dots in reading order, placed beside the lit frame */}
      {open && (
        <div
          ref={popRef}
          className={styles.pop}
          role="dialog"
          aria-modal="false"
          aria-labelledby={popTitleId}
          data-side={place?.side}
          data-placed={(place && frameShown) || undefined}
          data-glide={(popLive && place?.glide) || undefined}
          inert={!frameShown || undefined}
          style={place ? { translate: `${place.left}px ${place.top}px` } : undefined}
        >
          <div className={styles.popHead}>
            {/* the number and the text change with the dots, in the same frame; the popover then travels with
                the camera to the new beat's frame */}
            {guide.index > 0 && (
              <span className={styles.num} aria-hidden="true">
                {guide.index}
              </span>
            )}
            <p id={popTitleId} className={styles.popText}>
              {beats[guide.index].callout}
            </p>
            <button type="button" className={styles.close} aria-label={tourControls.hideTip} onClick={end}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 3l8 8M11 3l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className={styles.popFoot}>
            {/* the event beat's Replay waits until the change has played (aria-disabled: it keeps focus); Next and Replay
                share one width (SameSize), so the popover's foot never moves */}
            <Button ref={primaryRef} variant="primary" onClick={next} disabled={isLast && !guide.settled}>
              <SameSize alternatives={[guide.index === last ? tourControls.next : tourControls.replay]}>
                {guide.index === last ? tourControls.replay : tourControls.next}
              </SameSize>
            </Button>
          </div>
        </div>
      )}

      <ol className="visually-hidden">
        {beats.map((beat, i) => (
          <li key={beat.id} id={calloutId(i)}>
            {beat.callout}
          </li>
        ))}
      </ol>
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {guide.live}
      </p>
      {layer}
    </section>
  );

  /* Before the island has run (the server render and the first client render) both layouts are in the page and CSS
     picks the one for the width (the same query as `narrow`); the other then goes away without the first moving, so
     nothing shifts when the page hydrates, wherever it is scrolled to. */
  return (
    <>
      {(!ready || isStatic) && staticTour}
      {(!ready || !isStatic) && cameraTour}
    </>
  );
}

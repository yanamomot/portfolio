'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { fitScale } from '../fit';
import { FIT_RESERVE_EVENT } from './fitReserveEvent';
import styles from './FitFrame.module.css';
import { observeResize } from '@/lib/observeResize';

export interface CropRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A reflow width that follows the container: container ÷ `scale`, never under `min` nor over `max` design px. */
interface FluidWidth {
  scale: number;
  min: number;
  max: number;
}

/**
 * A composed crop: below the floor the screen is laid out at `width` design px (its own CSS hides what the
 * demo is not about, by `[data-mode="cropped"]` or by a container query at the same floor) and shown whole.
 * Its height is measured, or fixed by `height` (design px; the stage is laid out at it).
 */
interface ReflowCrop {
  reflow: true;
  width: number | FluidWidth;
  height?: number;
}

interface FitFrameProps {
  /** Width the real screen is laid out at (office 1440, kiosk 1920). */
  designWidth: number;
  /** Known screen height (kiosk 1080); reserves the space before the first measurement. */
  designHeight?: number;
  /** The part of the screen a demo is about, in design pixels (or a composed reflow crop); shown below the floor. */
  crop: CropRegion | ReflowCrop;
  /** The screen may grow past designHeight (a branch opens): designHeight is then the minimum, not a fixed height. */
  growable?: boolean;
  /** Smallest scale at which the whole screen is shown; below it the crop is shown instead. */
  minScale?: number;
  /** Where a viewport narrower than the container sits: centred (default) or at the start (a left-aligned column). */
  align?: 'center' | 'start';
  /** Draw the 3px device edge on a crop even when it shows the whole screen (one frame for every crop of a set). */
  framed?: boolean;
  /** No device edge and no rounded corners: the crop is one band inside a frame drawn around several. */
  bare?: boolean;
  children: ReactNode;
}

/** Full-window readability floor (about 10 px text for 14 px product text). */
export const MIN_SCALE = 0.72;

interface Box {
  width: number;
  natural: number;
  /** viewport height and the room the demo's own surroundings need (CSS `--fit-reserve`, set by the stop) */
  vh: number;
  reserve: number;
  /** floor of the height cap: CSS `--fit-hmin` where a stylesheet lowers it (a phone landscape), else `minScale` */
  hmin: number;
}

/**
 * Renders a Full HD screen at its design width and fits it to the container:
 * transform: scale() down to `minScale`, below that the cropped region of the same screen. The container's
 * width is observed with ResizeObserver; the scaled height is reserved on the
 * viewport, so the page does not shift when the screen settles.
 */
export function FitFrame({
  designWidth,
  designHeight,
  crop,
  growable = false,
  minScale = MIN_SCALE,
  align = 'center',
  framed = false,
  bare = false,
  children,
}: FitFrameProps) {
  const fitRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  // Layout effect: the first measured geometry is applied before paint.
  useLayoutEffect(() => {
    const outer = fitRef.current;
    const stage = stageRef.current;
    if (!outer || !stage) return;
    const measure = () => {
      // a container that is not laid out (display: none) has no width: keep what is shown (or the CSS geometry)
      if (outer.clientWidth === 0) return;
      const reserve = parseFloat(getComputedStyle(outer).getPropertyValue('--fit-reserve')) || 0;
      const hmin = parseFloat(getComputedStyle(outer).getPropertyValue('--fit-hmin')) || minScale;
      const next = { width: outer.clientWidth, natural: stage.offsetHeight, vh: window.innerHeight, reserve, hmin };
      setBox((prev) =>
        prev && prev.width === next.width && prev.natural === next.natural && prev.vh === next.vh && prev.reserve === next.reserve && prev.hmin === next.hmin
          ? prev
          : next,
      );
    };
    measure();
    window.addEventListener('resize', measure);
    outer.addEventListener(FIT_RESERVE_EVENT, measure);
    const unobserve = observeResize([outer, stage], measure);
    return () => {
      unobserve();
      window.removeEventListener('resize', measure);
      outer.removeEventListener(FIT_RESERVE_EVENT, measure);
    };
  }, [minScale]);

  const fit = box ? fitScale(box.width, designWidth, minScale) : null;
  /* The screen and the demo's own controls share one viewport: the scale is capped by height too (never under the floor). */
  const heightScale =
    box && box.reserve > 0 ? Math.max(box.hmin, (box.vh - box.reserve) / (box.natural || designHeight || 1)) : 1;
  const mode = fit?.mode;
  const reflow = 'reflow' in crop;
  const fluid = reflow && typeof crop.width === 'object' ? crop.width : null;
  const reflowWidth = !reflow
    ? 0
    : fluid
      ? Math.min(fluid.max, Math.max(fluid.min, (box?.width ?? fluid.max * fluid.scale) / fluid.scale))
      : (crop.width as number);
  const reflowHeight = reflow ? crop.height : undefined;
  /* A reflowed crop is the whole (narrower) screen; a cut region is measured in the full design screen. */
  const cut: CropRegion = reflow ? { x: 0, y: 0, width: reflowWidth, height: 0 } : crop;
  /* A crop smaller than the screen cuts through the window: the viewport then draws the device edge itself. */
  const partial =
    !reflow &&
    (cut.x > 0 || cut.y > 0 || cut.width < designWidth || (designHeight !== undefined && cut.height < designHeight));

  // Cropped mode: whatever lies fully outside the crop is hidden from the tab
  // order and assistive tech (inert + aria-hidden on the outermost such
  // elements); the crop itself stays interactive. Removed in scaled mode.
  // A reflowed crop shows the whole stage: nothing lies outside it.
  const { x: cropX, y: cropY, width: cropW, height: cropH } = cut;
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || mode !== 'cropped' || reflow) return;
    const hidden = new Set<Element>();
    const release = () => {
      hidden.forEach((el) => {
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
      });
      hidden.clear();
    };
    const apply = () => {
      release();
      const origin = stage.getBoundingClientRect();
      const scale = origin.width / designWidth;
      if (!(scale > 0)) return;
      const visit = (el: Element) => {
        const r = el.getBoundingClientRect();
        const hasBox = r.width > 0 || r.height > 0;
        if (hasBox) {
          // element box in design px of the full screen
          const left = (r.left - origin.left) / scale;
          const top = (r.top - origin.top) / scale;
          const right = left + r.width / scale;
          const bottom = top + r.height / scale;
          const outside = right <= cropX || left >= cropX + cropW || bottom <= cropY || top >= cropY + cropH;
          if (outside) {
            if (!el.hasAttribute('inert')) {
              el.setAttribute('inert', '');
              el.setAttribute('aria-hidden', 'true');
              hidden.add(el);
            }
            return;
          }
          const inside = left >= cropX && right <= cropX + cropW && top >= cropY && bottom <= cropY + cropH;
          if (inside) return;
        }
        Array.from(el.children).forEach(visit);
      };
      Array.from(stage.children).forEach(visit);
    };
    apply();
    // content that appears later (answers, modals) is checked again
    const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(apply);
    observer?.observe(stage, { childList: true, subtree: true });
    return () => {
      observer?.disconnect();
      release();
    };
  }, [mode, reflow, box, designWidth, cropX, cropY, cropW, cropH]);

  /* A crop that is always a crop (minScale Infinity: the screen tour's stack) has its box known before any script
     runs: the cut at width min(container, cut width), scaled by CSS alone, so the server render reserves exactly
     what the first measurement sets and nothing shifts on hydration. */
  const preCrop = !box && !reflow && !Number.isFinite(minScale);
  /* A fluid reflow crop of fixed height on a screen of fixed height: both modes have a box known from the container's
     width alone, so CSS lays out whichever applies (FitFrame.module.css, data-pre-fit) and the measurement sets
     the same geometry inline. */
  const preFit = !box && fluid !== null && reflowHeight !== undefined && designHeight !== undefined && !growable;
  const rootStyle = {
    '--fit-aspect': designHeight ? `${designWidth} / ${designHeight}` : undefined,
    ...(preCrop ? { '--fit-cw': cut.width, '--fit-ch': cut.height, '--fit-x': cut.x, '--fit-y': cut.y } : null),
    ...(preFit
      ? {
          '--fit-dw': designWidth,
          '--fit-dh': designHeight,
          '--fit-min': minScale,
          '--fit-rs': fluid.scale,
          '--fit-rmin': fluid.min,
          '--fit-rmax': fluid.max,
          '--fit-rh': reflowHeight,
        }
      : null),
  } as CSSProperties;

  let viewportStyle: CSSProperties | undefined;
  /* data-pre-fit: CSS sets the stage's box until the first measurement */
  let stageStyle: CSSProperties = preFit
    ? {}
    : {
        width: `${designWidth}px`,
        height: designHeight && !growable ? `${designHeight}px` : undefined,
        minHeight: designHeight && growable ? `${designHeight}px` : undefined,
      };

  if (box && fit) {
    const natural = box.natural || designHeight || 0;
    if (fit.mode === 'scaled') {
      const scale = Math.min(fit.scale, heightScale);
      viewportStyle = { width: `${designWidth * scale}px`, height: `${natural * scale}px` };
      stageStyle = { ...stageStyle, transform: `scale(${scale})` };
    } else if (reflow) {
      const s = Math.min(1, box.width / cut.width);
      const height = reflowHeight ?? box.natural;
      viewportStyle = { width: `${cut.width * s}px`, height: `${height * s}px` };
      stageStyle = {
        width: `${cut.width}px`,
        height: reflowHeight !== undefined ? `${reflowHeight}px` : undefined,
        transform: `scale(${s})`,
      };
    } else {
      const s = Math.min(1, box.width / cut.width);
      viewportStyle = { width: `${cut.width * s}px`, height: `${cut.height * s}px` };
      stageStyle = {
        ...stageStyle,
        transform: `scale(${s}) translate(${-cut.x}px, ${-cut.y}px)`,
      };
    }
  }

  return (
    <div
      ref={fitRef}
      className={styles.fit}
      data-fit-frame=""
      data-mode={mode}
      data-partial={(!bare && (partial || framed)) || undefined}
      data-bare={bare || undefined}
      data-pre-crop={preCrop || undefined}
      data-pre-fit={preFit || undefined}
      data-reflow={reflow || undefined}
      data-align={align === 'start' ? 'start' : undefined}
      style={rootStyle}
    >
      <div className={styles.viewport} style={viewportStyle}>
        <div ref={stageRef} className={styles.stage} style={stageStyle} data-fit-stage="">
          {children}
        </div>
      </div>
    </div>
  );
}

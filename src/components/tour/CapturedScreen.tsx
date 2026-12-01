import { useRef, type CSSProperties, type JSX } from 'react';
import { preload } from 'react-dom';
import { useNearViewport } from '@/lib/useNearViewport';
import type { CropRegion } from '@/components/erp-kit';
import { PNG_WIDTH } from './capture';
import type { ScreenView, TourPhase } from './types';
import styles from './CapturedScreen.module.css';

/** The camera's largest zoom (ScreenTour MAX_ZOOM): the widest the screen is ever shown, in CSS px per design px. */
const CAMERA_MAX_SCALE = 1.25;

/** One more captured state shown in place over the base inside its own `change` (a stop whose beats each change a different part). */
export interface CaptureLayer {
  image: string;
  change: CropRegion;
  shown: boolean;
  /** The layer's own size when its capture is not the screen's (a shorter page): it sits at the top-left, unscaled. */
  size?: { width: number; height: number };
}

/** The part of the screen a layer shows, as `x,y,width,height` (design px): what it hides of the layers under it. */
const regionAttr = (c: CropRegion) => `${c.x},${c.y},${c.width},${c.height}`;

const clipOf = (c: CropRegion, width: number, height: number) =>
  `inset(${c.y}px ${width - c.x - c.width}px ${height - c.y - c.height}px ${c.x}px)`;

interface CapturedScreenProps {
  /** Folder of the stop's captures under public/, e.g. `/tours/recipes`. */
  base: string;
  /** The captured screen state the beat shows (a file name without extension). */
  image: string;
  /**
   * The screen state after the event; cross-fades in, inside `change` only, in the after phase. Mounted only when
   * given: on the event and on the beat before it, so it has loaded when the change comes, while the other beats (and
   * the stack's other crops) never fetch or decode a second full-size capture.
   */
  after?: string;
  /**
   * What each state over the base shows (the after capture and the layers), by image name: the alt of the topmost one
   * shown, so a screen reader hears the state on screen once. A state without one is decorative.
   */
  alts?: Readonly<Record<string, string>>;
  /** Where the two captures differ, in CSS px of the capture: only this part changes in place. */
  change: CropRegion;
  /**
   * More states cross-fading in place over the base and the `after` layer, in order (later ones on top), each only
   * inside its own region. The caller mounts a layer only when its beat (or the one before) needs it, like `after`.
   */
  layers?: CaptureLayer[];
  /** The base capture's own size when it is not the screen's (a stop whose screens are pages of different heights). */
  imageSize?: { width: number; height: number };
  phase: TourPhase;
  /** Where the screen is shown (ScreenTour): picks the image width. */
  view: ScreenView;
  /** The widths each capture is encoded at (`<image>-<width>.avif|webp`, the smallest also as PNG), ascending. */
  widths: readonly number[];
  width: number;
  height: number;
  /** What the screen is: the stop's overview callout. */
  alt: string;
}

/** The widest file a stack crop is offered: a crop shows at most its column (≤ 1:1), 2560 is sharp on a 3× phone. */
const STACK_MAX_IMAGE = 2560;

/**
 * The image candidates and their `sizes` for a view. The camera shows the screen at its tour's largest scale at this
 * camera size (`view.scale`, else MAX_ZOOM 1.25), so the browser takes the file for that width × the device pixel
 * ratio: a 1440 window at 1× takes the 2560, not the 3840. A stack crop is shown at its own scale (≤ 1) and is offered
 * up to STACK_MAX_IMAGE: a phone never fetches the 3840 or the 5760 for a crop.
 */
function captureSources(view: ScreenView, widths: readonly number[], width: number) {
  const offered = view.mode === 'camera' ? widths : widths.filter((w) => w <= STACK_MAX_IMAGE);
  const scale = view.mode === 'camera' ? (view.scale ?? CAMERA_MAX_SCALE) : view.scale;
  return { offered: offered.length ? offered : widths.slice(0, 1), sizes: `${Math.ceil(width * scale)}px` };
}

/**
 * One captured state: AVIF, else WebP, at the width the view needs; PNG (the smallest width) where neither decodes.
 * Under it, its 480 px placeholder (`<image>-placeholder.webp`, a few KB) paints first, so a slow network shows the
 * screen soft at once, never an empty frame; it is set only once the screen is near the viewport, so a tour far
 * below the fold fetches nothing. A layer not shown yet (the next beat's) loads at low priority.
 */
function Capture({
  src,
  view,
  widths,
  width,
  height,
  alt,
  waiting = false,
  placeholder,
}: {
  src: string;
  view: ScreenView;
  widths: readonly number[];
  width: number;
  height: number;
  alt: string;
  waiting?: boolean;
  /** Paint the placeholder: only once the screen is near the viewport (a CSS background loads at first paint, whatever `loading` says). */
  placeholder: boolean;
}) {
  const { offered, sizes } = captureSources(view, widths, width);
  // a warm-up render (hidden, so its CSS background never loads): the placeholder is in the cache when the view shows
  if (view.eager) preload(`${src}-placeholder.webp`, { as: 'image' });
  const set = (ext: string) => offered.map((w) => `${src}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        className={styles.img}
        src={`${src}-${PNG_WIDTH}.png`}
        width={width}
        height={height}
        alt={alt}
        loading={view.mode === 'camera' && view.eager ? 'eager' : 'lazy'}
        fetchPriority={waiting ? 'low' : undefined}
        style={placeholder ? { backgroundImage: `url(${src}-placeholder.webp)` } : undefined}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
}

/**
 * A route stop's screen: a screenshot of the running product, never a re-built
 * copy. The after capture, once mounted, is shown only inside the changed region, where it cross-fades in place once
 * the camera has landed on the event.
 */
export function CapturedScreen({
  base,
  image,
  after,
  change,
  layers,
  imageSize,
  phase,
  view,
  widths,
  width,
  height,
  alt,
  alts,
}: CapturedScreenProps): JSX.Element {
  const clip = clipOf(change, width, height);
  const screenRef = useRef<HTMLDivElement>(null);
  const placeholder = useNearViewport(screenRef);
  const shared = { view, widths, placeholder };
  const full = { width, height };
  // the state on top: the last layer shown, else the after state in its phase; only it is named
  const topLayer = layers?.findLast((l) => l.shown)?.image;
  const top = topLayer ?? (after && phase === 'after' ? after : undefined);
  const altOf = (image: string) => (image === top ? (alts?.[image] ?? '') : '');
  return (
    <div ref={screenRef} className={styles.screen} style={{ width, height } as CSSProperties} data-captured-screen="" data-phase={phase}>
      <Capture src={`${base}/${image}`} alt={alt} {...shared} {...(imageSize ?? full)} />
      {after && (
        <div
          className={styles.change}
          style={{ clipPath: clip }}
          aria-hidden={altOf(after) ? undefined : true}
          data-change={regionAttr(change)}
          data-shown={phase === 'after' || undefined}
        >
          <Capture src={`${base}/${after}`} alt={altOf(after)} {...shared} {...full} waiting={phase !== 'after'} />
        </div>
      )}
      {layers?.map((l) => {
        const own = l.size ?? full;
        const style: CSSProperties = { clipPath: clipOf(l.change, own.width, own.height) };
        if (l.size) Object.assign(style, { bottom: 'auto', height: l.size.height });
        return (
          <div
            key={l.image}
            className={styles.change}
            style={style}
            aria-hidden={altOf(l.image) ? undefined : true}
            data-change={regionAttr(l.change)}
            data-shown={l.shown || undefined}
          >
            <Capture src={`${base}/${l.image}`} alt={altOf(l.image)} {...shared} {...own} waiting={!l.shown} />
          </div>
        );
      })}
    </div>
  );
}

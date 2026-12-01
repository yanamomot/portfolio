import type { CropRegion } from '@/components/erp-kit';

/**
 * The `regions.json` beside a stop's screenshots holds the size of
 * every captured screen state and, per beat, the boxes of the elements it frames, measured from the product's DOM at
 * capture time. Unit: CSS px of the capture (1920 wide unless a kiosk or tablet), origin at its top-left.
 */
export interface CaptureRegions {
  designWidth: number;
  deviceScaleFactor: number;
  /** The widths every capture is encoded at (image px), ascending. */
  widths?: number[];
  images: Record<string, { size: { width: number; height: number } }>;
  beats: Record<string, { image: string; regions: Record<string, CropRegion> }>;
}

/** The measured box `name` of capture beat `beat` (throws, never guesses, when it is missing). */
export function captureRegion(capture: CaptureRegions, beat: string, name: string): CropRegion {
  const region = capture.beats[beat]?.regions[name];
  if (!region) throw new Error(`capture: no region "${name}" for beat "${beat}"`);
  return region;
}

/**
 * The widths of a 1920 capture (`<image>-<width>.avif|webp`): the 1×, 2× and 3× widths, and 1280 and
 * 2560 between them, so a camera or a crop takes the file nearest what it shows;
 * unless a stop's regions.json names its own `widths`.
 */
const DEFAULT_WIDTHS = [1280, 1920, 2560, 3840, 5760];

/** The PNG every capture also has (where neither AVIF nor WebP decodes): the 1× width. */
export const PNG_WIDTH = 1920;

/** The widths a stop's captures are encoded at. */
export function captureWidths(capture: CaptureRegions): number[] {
  return capture.widths ?? DEFAULT_WIDTHS;
}

/** The size of a captured screen state, in CSS px of the capture. */
export function captureSize(capture: CaptureRegions, image: string): { width: number; height: number } {
  const size = capture.images[image]?.size;
  if (!size) throw new Error(`capture: no image "${image}"`);
  return size;
}


/** The capture image a beat of regions.json was measured on. */
export function captureImage(capture: CaptureRegions, beat: string): string {
  const image = capture.beats[beat]?.image;
  if (!image) throw new Error(`capture: no beat "${beat}"`);
  return image;
}

/** The smallest box holding every region (e.g. one element measured on each capture of an event). */
export function regionUnion(...regions: CropRegion[]): CropRegion {
  const x = Math.min(...regions.map((r) => r.x));
  const y = Math.min(...regions.map((r) => r.y));
  const right = Math.max(...regions.map((r) => r.x + r.width));
  const bottom = Math.max(...regions.map((r) => r.y + r.height));
  return { x, y, width: right - x, height: bottom - y };
}

/** The part two measured regions share (e.g. a row inside a column); throws when they do not meet. */
export function regionIntersection(a: CropRegion, b: CropRegion): CropRegion {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x;
  const height = Math.min(a.y + a.height, b.y + b.height) - y;
  if (!(width > 0 && height > 0)) throw new Error('capture: the regions do not meet');
  return { x, y, width, height };
}

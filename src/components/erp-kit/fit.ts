type FitMode = 'scaled' | 'cropped';

interface FitResult {
  /** container ÷ design, capped at 1. Applied to the whole screen only in 'scaled' mode. */
  scale: number;
  mode: FitMode;
}

/**
 * How a Full HD ERP screen fits its container: scale down to a readable minimum, below that show the
 * cropped region of the same screen instead of squeezing it further.
 */
export function fitScale(containerPx: number, designPx: number, min = 0.55): FitResult {
  const scale = designPx > 0 ? Math.min(1, Math.max(0, containerPx) / designPx) : 1;
  return { scale, mode: scale >= min ? 'scaled' : 'cropped' };
}

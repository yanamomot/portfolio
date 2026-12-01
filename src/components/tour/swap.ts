/**
 * The screen swap before a camera move: when the next beat shows another captured image, the tour first
 * puts that image in place at the old framing, waits until it is decoded (the old picture stays until then, never an
 * empty frame) and its cross-fade has played, and only then moves the camera. A beat on the same image moves at once.
 */

/** The captures' cross-fade (CapturedScreen.module.css, 260 ms) plus a frame: the swap is over before the move. */
export const SWAP_MS = 280;
/** The longest a move waits for a capture that is still loading (a slow network): then it moves anyway. */
const SWAP_WAIT_MS = 4000;

/** The captures in view on a stage: the base and every layer shown over it (CapturedScreen), as one key. */
export function shownCaptures(stage: HTMLElement | null): string {
  if (!stage) return '';
  const base = [...stage.querySelectorAll<HTMLElement>('[data-captured-screen] > picture img')].map((i) => i.getAttribute('src'));
  const layers = [...stage.querySelectorAll<HTMLElement>('[data-change][data-shown] img')].map((i) => i.getAttribute('src'));
  return [...base, ...layers].join(' ');
}

/** The shown captures on a stage that have not been decoded yet. */
function pending(stage: HTMLElement): HTMLImageElement[] {
  const imgs = [
    ...stage.querySelectorAll<HTMLImageElement>('[data-captured-screen] > picture img'),
    ...stage.querySelectorAll<HTMLImageElement>('[data-change][data-shown] img'),
  ];
  return imgs.filter((img) => typeof img.decode === 'function' && !(img.complete && img.naturalWidth > 0));
}

/**
 * Resolves once every shown capture on the stage is decoded (or SWAP_WAIT_MS has passed); null when nothing is
 * pending, so the caller can go on in the same frame.
 */
export function whenDecoded(stage: HTMLElement | null): Promise<void> | null {
  if (!stage) return null;
  const waiting = pending(stage);
  if (waiting.length === 0) return null;
  const decoded = Promise.all(waiting.map((img) => img.decode().catch(() => undefined))).then(() => undefined);
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, SWAP_WAIT_MS));
  return Promise.race([decoded, timeout]);
}

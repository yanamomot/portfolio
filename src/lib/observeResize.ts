/**
 * Calls `onResize` once in the next animation frame after any of `targets` changed size (ResizeObserver), never
 * inside the observer's own delivery. A callback that sets React state there can commit synchronously (React
 * flushes pending work in the microtask after each observer callback), and that commit resizes elements the
 * loop has already passed: WebKit then reports "ResizeObserver loop completed with undelivered notifications". In
 * the next frame the change lands before layout, so the resize it causes is an ordinary notification of that frame.
 * Several notifications before the frame run `onResize` once. Returns the cleanup (disconnect, drop a pending frame).
 * Without ResizeObserver nothing is observed.
 */
export function observeResize(targets: readonly (Element | null | undefined)[], onResize: () => void): () => void {
  if (typeof ResizeObserver === 'undefined') return () => {};
  let frame = 0;
  const observer = new ResizeObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      onResize();
    });
  });
  for (const target of targets) if (target) observer.observe(target);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

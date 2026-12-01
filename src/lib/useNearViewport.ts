import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

/** How far ahead of the viewport an element counts as near: a screen's height, so what it loads is there before it is seen. */
const NEAR_MARGIN = '100% 0px';

/** Whether a laid-out element is within NEAR_MARGIN (a screen's height above or below) of the viewport now. */
function nearNow(el: Element): boolean {
  if (el.getClientRects().length === 0) return false; // not laid out (display: none): never near
  const r = el.getBoundingClientRect();
  return r.bottom >= -window.innerHeight && r.top <= 2 * window.innerHeight;
}

/**
 * Whether the element has come near the viewport. One that is near when it mounts (a dialog's screens) is near before
 * the first paint, so what it loads starts with that paint, never after an empty frame. Once true it stays true (it is for loading ahead, never for
 * unloading). Without IntersectionObserver it is true at once, so nothing waits for a signal that never comes.
 */
export function useNearViewport(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);
  // read before paint: an observer reports only after the first frame
  useLayoutEffect(() => {
    if (ref.current && nearNow(ref.current)) setNear(true);
  }, [ref]);
  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: NEAR_MARGIN });
    io.observe(el);
    return () => io.disconnect();
  }, [near, ref]);
  return near;
}

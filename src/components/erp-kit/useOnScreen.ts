'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether any part of the element is on screen. True where there is no IntersectionObserver (old engines), so
 * a demo there simply keeps running. Demos pause their clock while it is false.
 */
export function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return onScreen;
}

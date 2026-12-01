'use client';

import { useEffect, useMemo, useRef } from 'react';

interface DemoTimers {
  /** Runs `fn` after `ms`; under prefers-reduced-motion on the next tick. */
  after(ms: number, fn: () => void): void;
  /** Cancels every pending callback (reset). */
  clearAll(): void;
}

const REDUCED = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(REDUCED).matches
    : false;
}

/**
 * Demo sequences (scan → answer → next step) run on these timers so a reset
 * or an unmount mid-sequence never updates state afterwards.
 */
export function useDemoTimers(): DemoTimers {
  const pending = useRef(new Set<ReturnType<typeof setTimeout>>());

  // Stable object: demos list it in effect/callback dependencies.
  const timers = useMemo<DemoTimers>(() => {
    const ids = pending.current;
    return {
      after(ms, fn) {
        // Read at call time, so a change of the OS setting applies to the next step.
        const delay = prefersReducedMotion() ? 0 : ms;
        const id = setTimeout(() => {
          ids.delete(id);
          fn();
        }, delay);
        ids.add(id);
      },
      clearAll() {
        ids.forEach(clearTimeout);
        ids.clear();
      },
    };
  }, []);

  useEffect(() => () => timers.clearAll(), [timers]);

  return timers;
}

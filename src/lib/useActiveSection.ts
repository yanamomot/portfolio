'use client';

import { useEffect, useState } from 'react';

/** The fraction of the viewport a section's top (its padding included) must pass to become the active one. */
const ACTIVE_LINE = 0.3;

/** The last of `ids` whose top has passed ACTIVE_LINE of the viewport; null above the first. */
function activeOf(ids: readonly string[], viewport: number): string | null {
  const line = viewport * ACTIVE_LINE;
  let active: string | null = null;
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) active = id;
  }
  return active;
}

/** Active section and page scroll progress (0..1), updated once per frame on scroll and resize. */
export function useActiveSection(ids: readonly string[]): { active: string | null; progress: number } {
  const [state, setState] = useState<{ active: string | null; progress: number }>({ active: null, progress: 0 });
  const key = ids.join(' ');

  useEffect(() => {
    const list = key.split(' ');
    let frame = 0;
    const update = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const active = activeOf(list, window.innerHeight);
      setState((prev) => (prev.active === active && prev.progress === progress ? prev : { active, progress }));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [key]);

  return state;
}

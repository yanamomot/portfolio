import { useCallback, useState, useSyncExternalStore, type RefCallback } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
const reducedNow = () => window.matchMedia(QUERY).matches;
// the server cannot know the preference: the hidden state exists only under html.js, so false is safe there
const reducedOnServer = () => false;

/**
 * Entrance on scroll: `shown` turns true once the element has crossed into view and never goes back.
 * Reduced motion, or no IntersectionObserver, shows it at once. Pair with the .rise classes (src/ui/motion.css).
 */
export function useReveal(): { ref: RefCallback<HTMLElement>; shown: boolean } {
  const reduced = useSyncExternalStore(subscribe, reducedNow, reducedOnServer);
  const [seen, setSeen] = useState(false);
  const ref = useCallback<RefCallback<HTMLElement>>(
    (el) => {
      if (!el || reduced) return;
      if (typeof IntersectionObserver === 'undefined') {
        setSeen(true);
        return;
      }
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          setSeen(true);
          io.unobserve(el);
        },
        { rootMargin: '0px 0px -10% 0px' },
      );
      io.observe(el);
      return () => io.disconnect();
    },
    [reduced],
  );
  return { ref, shown: reduced || seen };
}

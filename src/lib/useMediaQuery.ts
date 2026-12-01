import { useCallback, useSyncExternalStore } from 'react';

/**
 * Whether a CSS media query matches, kept in sync with the browser. The server (and the hydrating render) sees no
 * match, so the first HTML never depends on the visitor's window; the browser's answer follows on hydration.
 */
export function useMediaQuery(query: string): boolean {
  // stable per query: useSyncExternalStore resubscribes whenever subscribe changes
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener?.('change', onChange);
      return () => list.removeEventListener?.('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, serverSnapshot);
}

const serverSnapshot = () => false;

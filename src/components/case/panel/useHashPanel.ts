'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MAP_ORDER, type ModuleId } from '@/content/case/map';

const PREFIX = '#map-';

const fromHash = (): ModuleId | null => {
  const id = location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : '';
  return (MAP_ORDER as readonly string[]).includes(id) ? (id as ModuleId) : null;
};

/**
 * The open module, kept in the address (#map-<id>) so a panel can be linked and Back closes it. Opening from a closed
 * state pushes one history entry; moving between modules replaces it; closing goes back over the entry we pushed.
 */
export function useHashPanel(): [ModuleId | null, (id: ModuleId | null) => void] {
  const [id, setId] = useState<ModuleId | null>(null);
  const pushed = useRef(false);

  useEffect(() => {
    /* a deep link (#map-<id> on load): put the bare page under it in history, so Back closes the panel and stays on
       the site, and bring the map (the case's product section) into view behind the panel */
    const initial = fromHash();
    if (initial) {
      const base = `${location.pathname}${location.search}`;
      history.replaceState(null, '', base);
      history.pushState({ panel: true }, '', `${base}${PREFIX}${initial}`);
      pushed.current = true;
      document.getElementById('c-product')?.scrollIntoView?.({ block: 'start' });
    }
    setId(initial);
    const sync = () => {
      const next = fromHash();
      /* an entry we pushed carries a mark, so a Forward back onto it can still be undone with Back on close */
      pushed.current = next !== null && (history.state as { panel?: boolean } | null)?.panel === true;
      setId(next);
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const set = useCallback((next: ModuleId | null) => {
    setId(next);
    if (next) {
      const url = `${location.pathname}${location.search}${PREFIX}${next}`;
      if (fromHash()) history.replaceState(history.state, '', url);
      else {
        history.pushState({ panel: true }, '', url);
        pushed.current = true;
      }
    } else if (fromHash()) {
      if (pushed.current) {
        pushed.current = false;
        history.back();
      } else history.replaceState(null, '', `${location.pathname}${location.search}`);
    }
  }, []);

  return [id, set];
}

import { useEffect, useMemo, useState } from 'react';
import type { TextBoxes } from './edges';
import type { TextLoader, TourBeat } from './types';

/**
 * A tour's beats with their text boxes once loaded (TextLoader: the stop's text.json, its own chunk, never in the
 * page's first load). `load` says when to fetch it (the tour near the viewport, its dialog open); until the boxes are
 * in, the beats are the given ones and the camera frames without snapping. Memoized for its references: the snapped
 * framings are cached per beat object, and the tours' effects depend on the beats.
 */
export function useTourText(beats: TourBeat[], loadText: TextLoader | undefined, load: boolean): { beats: TourBeat[] } {
  const [text, setText] = useState<Record<string, TextBoxes> | null>(null);
  useEffect(() => {
    if (!load || !loadText || text) return;
    let live = true;
    loadText()
      .then((t) => {
        if (live) setText(t);
      })
      // without the boxes the camera simply frames without snapping
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [load, loadText, text]);
  const withText = useMemo(() => (text ? beats.map((b) => (text[b.id] ? { ...b, text: text[b.id] } : b)) : beats), [beats, text]);
  return { beats: withText };
}

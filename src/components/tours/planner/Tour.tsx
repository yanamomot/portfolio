'use client';

import { useEffect, useState, type JSX } from 'react';
import { CapturedScreen, type CaptureLayer } from '@/components/tour/CapturedScreen';
import type { ScreenView, TourPhase } from '@/components/tour/types';
import { captureWidths } from '@/components/tour/capture';
import {
  ALTS,
  BASE_IMAGE,
  BEATS,
  CALLOUTS,
  CAPTURE,
  CAPTURE_BASE,
  CURRENCY_CHANGE,
  CURRENCY_IMAGE,
  EVENT_CHANGE,
  OVERLOAD_IMAGE,
  REFUSED_IMAGE,
  REFUSED_MS,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);

/**
 * The planner on its base capture, with each state cross-fading in place: the `USD truck` tooltip on the currency
 * beat; on the event the refused drop (a group held over the USD truck), then the overloaded drop. In the camera a
 * state is fetched from the beat before the one that shows it (it loads while the visitor reads); a stack crop
 * fetches only its own, and shows the event's last state at once.
 */
export function PlannerScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const camera = view.mode === 'camera';
  const at = ids.indexOf(beat);
  const near = (id: string) => (camera ? at >= ids.indexOf(id) - 1 && at <= ids.indexOf(id) : beat === id);
  const event = phase === 'after';

  // the refused drop is held for REFUSED_MS, then the overloaded one replaces it (a stack crop is a still)
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!event || !camera) {
      setHeld(false);
      return;
    }
    const t = setTimeout(() => setHeld(true), REFUSED_MS);
    return () => clearTimeout(t);
  }, [event, camera]);
  const overloaded = event && (!camera || held);

  const layers: CaptureLayer[] = [];
  if (near('currency')) layers.push({ image: CURRENCY_IMAGE, change: CURRENCY_CHANGE, shown: beat === 'currency' });
  if (near('event')) {
    if (camera) layers.push({ image: REFUSED_IMAGE, change: EVENT_CHANGE, shown: event });
    layers.push({ image: OVERLOAD_IMAGE, change: EVENT_CHANGE, shown: overloaded });
  }
  return (
    <CapturedScreen
      base={CAPTURE_BASE}
      image={BASE_IMAGE}
      change={EVENT_CHANGE}
      layers={layers}
      phase={phase}
      view={view}
      widths={WIDTHS}
      width={SCREEN_WIDTH}
      height={SCREEN_HEIGHT}
      alt={CALLOUTS.overview}
      alts={ALTS}
    />
  );
}

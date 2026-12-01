'use client';

import type { JSX } from 'react';
import { CapturedScreen, type CaptureLayer } from '@/components/tour/CapturedScreen';
import type { ScreenView, TourPhase } from '@/components/tour/types';
import { captureWidths } from '@/components/tour/capture';
import {
  BASE_IMAGE,
  BEATS,
  CALLOUTS,
  CAPTURE,
  CAPTURE_BASE,
  EVENT_AFTER_IMAGE,
  EVENT_BEAT,
  EVENT_BEFORE_IMAGE,
  EVENT_CHANGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const EVENT_AT = BEATS.findIndex((b) => b.id === EVENT_BEAT);

/**
 * The editor with the attributes open; on the event the VERSION list opens on D1 and V5 then cross-fades in, both
 * inside the VERSION select only. In the camera the event's captures are mounted from the beat before it (they load
 * while the visitor reads) and fade back out as the camera leaves; a stack crop fetches only its own state and shows
 * the event's after state at once. The other beats never fetch or decode them (CapturedScreen).
 */
export function RecipesScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const camera = view.mode === 'camera';
  const at = BEATS.findIndex((b) => b.id === beat);
  const nearEvent = camera ? at >= EVENT_AT - 1 && at <= EVENT_AT : beat === EVENT_BEAT;

  const layers: CaptureLayer[] = [];
  if (nearEvent) {
    if (camera) layers.push({ image: EVENT_BEFORE_IMAGE, change: EVENT_CHANGE, shown: beat === EVENT_BEAT });
    layers.push({ image: EVENT_AFTER_IMAGE, change: EVENT_CHANGE, shown: phase === 'after' });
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
    />
  );
}

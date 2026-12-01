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
  DONE_IMAGE,
  FULL_SCREEN,
  PALLET_IMAGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);

/**
 * The loading screen (the waiting batch) is the screen; the pallet and the resolved batch are captures of the same app,
 * cross-fading in over it from the beat before the one that shows them (they load while the visitor reads). The event
 * plays WAITING SERVER → resolved. A stack crop is one still: its own capture alone (the event shows the resolved
 * batch), so no crop fetches a capture it does not show.
 */
export function LoadingScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const common = { base: CAPTURE_BASE, change: FULL_SCREEN, view, widths: WIDTHS, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alt: CALLOUTS.overview };
  if (view.mode === 'stack' && beat !== 'overview') {
    const image = beat === 'event' ? DONE_IMAGE : beat === 'batch' ? BASE_IMAGE : PALLET_IMAGE;
    return <CapturedScreen {...common} image={image} phase={phase} />;
  }
  const at = ids.indexOf(beat);
  const layers: CaptureLayer[] = [];
  if (view.mode === 'camera') {
    const layer = (image: string, from: number, shown: boolean): CaptureLayer[] =>
      at >= from ? [{ image, change: FULL_SCREEN, shown }] : [];
    // each state stays under the next, so a cross-fade never lets an earlier page through
    layers.push(...layer(PALLET_IMAGE, 0, at === 1));
    layers.push(...layer(DONE_IMAGE, 2, phase === 'after'));
  }
  return <CapturedScreen {...common} image={BASE_IMAGE} layers={layers} phase={phase} />;
}

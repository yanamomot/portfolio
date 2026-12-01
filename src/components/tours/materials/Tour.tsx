'use client';

import { useEffect, useState, type JSX } from 'react';
import { CapturedScreen, type CaptureLayer } from '@/components/tour/CapturedScreen';
import type { ScreenView, TourPhase } from '@/components/tour/types';
import { captureWidths } from '@/components/tour/capture';
import {
  BASE_IMAGE,
  BEATS,
  CALLOUTS,
  CAPTURE,
  CAPTURE_BASE,
  FULL_SCREEN,
  HOLD_MS,
  LOTS_IMAGE,
  PRODUCED_IMAGE,
  SCAN_IMAGE,
  SCANNED_IMAGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);

/**
 * The department view is the screen; the lot row, the scan dialog and the counted-down department are captures of
 * the same app, cross-fading in over it from the beat before the one that shows them (they load while the visitor
 * reads). The event plays NOT SCANNED → GOOD SCAN (the lot scanned, OK enabled) → after OK the counts: the second
 * and third state follow the first by timers, not by a click of ours. A stack crop is one still: the event shows
 * GOOD SCAN with OK enabled, so no crop fetches a capture it does not show.
 */
export function MaterialsScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const camera = view.mode === 'camera';
  const [counted, setCounted] = useState(false);
  useEffect(() => {
    if (!camera || phase !== 'after') {
      setCounted(false);
      return;
    }
    const t = setTimeout(() => setCounted(true), HOLD_MS);
    return () => clearTimeout(t);
  }, [camera, phase]);

  const common = { base: CAPTURE_BASE, change: FULL_SCREEN, view, widths: WIDTHS, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alt: CALLOUTS.overview };
  if (!camera && beat !== 'overview') {
    const image = beat === 'event' ? SCANNED_IMAGE : LOTS_IMAGE;
    return <CapturedScreen {...common} image={image} phase={phase} />;
  }
  const at = ids.indexOf(beat);
  const layers: CaptureLayer[] = [];
  if (camera) {
    const layer = (image: string, from: number, shown: boolean): CaptureLayer[] =>
      at >= from ? [{ image, change: FULL_SCREEN, shown }] : [];
    // each state stays under the next, so a cross-fade never lets an earlier page through
    layers.push(...layer(LOTS_IMAGE, 0, at >= 1));
    layers.push(...layer(SCAN_IMAGE, 1, at >= 2));
    layers.push(...layer(SCANNED_IMAGE, 1, phase === 'after'));
    layers.push(...layer(PRODUCED_IMAGE, 1, counted));
  }
  return <CapturedScreen {...common} image={BASE_IMAGE} layers={layers} phase={phase} />;
}

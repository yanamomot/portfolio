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
  ERROR_IMAGE,
  LIST_CHANGE,
  LIST_SIZE,
  PANEL_IMAGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);

/**
 * The calendar is the screen; the print list states (the dialog, the stopped job, the finished job) are captures of
 * another page, cross-fading in over it from the beat before the one that shows them (they load while the visitor
 * reads). A stack crop is one still: its own page capture alone (the error beat shows the stopped job, the event the
 * finished one), so no crop fetches a capture it does not show.
 */
export function LabelsScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const common = { base: CAPTURE_BASE, change: LIST_CHANGE, view, widths: WIDTHS, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alt: CALLOUTS.overview };
  if (view.mode === 'stack' && beat !== 'overview') {
    const image = beat === 'event' ? DONE_IMAGE : beat === 'error' ? ERROR_IMAGE : PANEL_IMAGE;
    return <CapturedScreen {...common} image={image} imageSize={LIST_SIZE} phase={phase} />;
  }
  const at = ids.indexOf(beat);
  const layers: CaptureLayer[] = [];
  if (view.mode === 'camera') {
    const layer = (image: string, from: number, shown: boolean): CaptureLayer[] =>
      at >= from ? [{ image, change: LIST_CHANGE, shown, size: LIST_SIZE }] : [];
    // each list state stays under the next, so a cross-fade never lets the calendar through
    layers.push(...layer(PANEL_IMAGE, 0, at >= 1));
    layers.push(...layer(ERROR_IMAGE, 1, at >= 2));
    layers.push(...layer(DONE_IMAGE, 2, phase === 'after'));
  }
  return <CapturedScreen {...common} image={BASE_IMAGE} layers={layers} phase={phase} />;
}

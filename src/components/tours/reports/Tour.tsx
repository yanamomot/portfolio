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
  CLOSERS_IMAGE,
  EVENT_BEAT,
  FIXED_IMAGE,
  FIX_IMAGE,
  HOLD_MS,
  LOADING_IMAGE,
  PRICES_IMAGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  SIZES,
  WEEK_IMAGE,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);
const whole = (image: string) => ({ x: 0, y: 0, ...SIZES[image] });
/** The capture a beat shows on the static stack (the event shows the fixed report). */
const STACK_IMAGE: Record<string, string> = { week: WEEK_IMAGE, prices: PRICES_IMAGE, loading: LOADING_IMAGE, [EVENT_BEAT]: FIX_IMAGE };

/**
 * The REPORTS list is the screen; the worker report, EXTRA PRICES, the loading report, CLOSERS, the fix dialog and the
 * fixed report are captures of the same app, cross-fading in over it from the beat before the one that shows them (they
 * load while the visitor reads). The event plays CLOSERS, then the FIX MATTSIZE FOR dialog, then the report with the
 * name normal, the last by a timer, not by a click of ours. A stack crop is one still: the event shows the fix dialog
 * (the card's still, before, the red name), so no crop fetches a capture it does not show.
 */
export function ReportsScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const camera = view.mode === 'camera';
  const [fixed, setFixed] = useState(false);
  useEffect(() => {
    setFixed(false);
    if (!camera || phase !== 'after') return;
    const timer = setTimeout(() => setFixed(true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [camera, phase]);

  const common = { base: CAPTURE_BASE, change: whole(BASE_IMAGE), view, widths: WIDTHS, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alt: CALLOUTS.overview };
  if (!camera && beat !== 'overview') {
    // the event's still before the fix (phase 'before') is CLOSERS with the name red; the stack shows it fixed
    const image = beat === EVENT_BEAT && phase === 'before' ? CLOSERS_IMAGE : STACK_IMAGE[beat];
    const { width, height } = SIZES[image];
    return <CapturedScreen {...common} image={image} imageSize={SIZES[image]} width={width} height={height} change={whole(image)} phase={phase} />;
  }
  const at = ids.indexOf(beat);
  const layers: CaptureLayer[] = [];
  if (camera) {
    const layer = (image: string, from: number, shown: boolean): CaptureLayer[] =>
      at >= from ? [{ image, change: whole(image), size: SIZES[image], shown }] : [];
    const event = at >= ids.indexOf(EVENT_BEAT);
    // each state stays under the next, so a cross-fade never lets an earlier page through
    layers.push(...layer(WEEK_IMAGE, 0, at >= 1));
    layers.push(...layer(PRICES_IMAGE, 1, at >= 2));
    layers.push(...layer(LOADING_IMAGE, 2, at >= 3));
    layers.push(...layer(CLOSERS_IMAGE, 3, event));
    layers.push(...layer(FIX_IMAGE, 3, event && phase === 'after'));
    layers.push(...layer(FIXED_IMAGE, 3, event && phase === 'after' && fixed));
  }
  return <CapturedScreen {...common} image={BASE_IMAGE} layers={layers} phase={phase} />;
}

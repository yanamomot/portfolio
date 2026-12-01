'use client';

import { useEffect, useState, type JSX } from 'react';
import { CapturedScreen, type CaptureLayer } from '@/components/tour/CapturedScreen';
import type { ScreenView, TourPhase } from '@/components/tour/types';
import { captureWidths } from '@/components/tour/capture';
import {
  ALTS,
  ANSWER_IMAGES,
  BASE_IMAGE,
  BEATS,
  CALLOUTS,
  CAPTURE,
  CAPTURE_BASE,
  FULL_SCREEN,
  HOLD_MS,
  KIOSK_IMAGE,
  OFFICE_IMAGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);

/**
 * The calendar is the screen; the office Mattress Check, the idle kiosk and the kiosk's two answers are captures of the
 * same app, cross-fading in over it from the beat before the one that shows them (they load while the visitor reads).
 * The event plays GOOD SCAN, then THE MATTRESS ALREADY SCANNED by a timer, not by a click of ours. A stack crop is one
 * still: the event shows the first answer, so no crop fetches a capture it does not show.
 */
export function FloorScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const camera = view.mode === 'camera';
  const [answer, setAnswer] = useState(0);
  useEffect(() => {
    setAnswer(0);
    if (!camera || phase !== 'after') return;
    const timer = setTimeout(() => setAnswer(1), HOLD_MS);
    return () => clearTimeout(timer);
  }, [camera, phase]);

  const common = { base: CAPTURE_BASE, change: FULL_SCREEN, view, widths: WIDTHS, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alt: CALLOUTS.overview, alts: ALTS };
  if (!camera && beat !== 'overview') {
    return <CapturedScreen {...common} image={beat === 'event' ? ANSWER_IMAGES[0] : beat === 'office' ? OFFICE_IMAGE : KIOSK_IMAGE} phase={phase} />;
  }
  const at = ids.indexOf(beat);
  const layers: CaptureLayer[] = [];
  if (camera) {
    const layer = (image: string, from: number, shown: boolean): CaptureLayer[] =>
      at >= from ? [{ image, change: FULL_SCREEN, shown }] : [];
    // each state stays under the next, so a cross-fade never lets an earlier page through
    layers.push(...layer(OFFICE_IMAGE, 0, at >= 1));
    layers.push(...layer(KIOSK_IMAGE, 1, at >= 2));
    ANSWER_IMAGES.forEach((image, i) => layers.push(...layer(image, 2, phase === 'after' && answer >= i)));
  }
  return <CapturedScreen {...common} image={BASE_IMAGE} layers={layers} phase={phase} />;
}

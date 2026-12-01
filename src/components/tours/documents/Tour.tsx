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
  EVENT_BEAT,
  HOLD_MS,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  SIGNATURE_IMAGE,
  SIGNED_IMAGE,
  SIZES,
  TEMPLATES_IMAGE,
} from './beats';

const WIDTHS = captureWidths(CAPTURE);
const ids = BEATS.map((b) => b.id);
const whole = (image: string) => ({ x: 0, y: 0, ...SIZES[image] });

/**
 * The BOL list is the screen; the BILL OF LADING window, the signature dialog and the signed list are captures of the
 * same app, cross-fading in over it from the beat before the one that shows them (they load while the visitor reads).
 * The event plays the dialog with one drawn signature, held HOLD_MS so it can be read, then the list with every
 * BOL signed. A stack crop is one still:
 * the event shows the signature dialog its caption names, so no crop fetches a capture it does not show.
 */
export function DocumentsScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  const camera = view.mode === 'camera';
  const [signed, setSigned] = useState(false);
  useEffect(() => {
    setSigned(false);
    if (!camera || phase !== 'after') return;
    const timer = setTimeout(() => setSigned(true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [camera, phase]);
  const common = { base: CAPTURE_BASE, change: whole(BASE_IMAGE), view, widths: WIDTHS, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alt: CALLOUTS.overview };
  if (!camera && beat !== 'overview') {
    const image = beat === EVENT_BEAT ? SIGNATURE_IMAGE : TEMPLATES_IMAGE;
    const { width, height } = SIZES[image];
    return <CapturedScreen {...common} image={image} imageSize={SIZES[image]} width={width} height={height} change={whole(image)} phase={phase} />;
  }
  const at = ids.indexOf(beat);
  const layers: CaptureLayer[] = [];
  if (camera) {
    const layer = (image: string, from: number, shown: boolean): CaptureLayer[] =>
      at >= from ? [{ image, change: whole(image), size: SIZES[image], shown }] : [];
    // each state stays under the next, so a cross-fade never lets an earlier page through
    layers.push(...layer(TEMPLATES_IMAGE, 0, at >= 1));
    layers.push(...layer(SIGNATURE_IMAGE, 1, at >= 2));
    layers.push(...layer(SIGNED_IMAGE, 1, phase === 'after' && signed));
  }
  return <CapturedScreen {...common} image={BASE_IMAGE} layers={layers} phase={phase} />;
}

'use client';

import type { JSX } from 'react';
import { CapturedScreen } from '@/components/tour/CapturedScreen';
import type { ScreenView, TourPhase } from '@/components/tour/types';
import { captureWidths } from '@/components/tour/capture';
import {
  AFTER_IMAGE,
  ALTS,
  BASE_IMAGE,
  BEATS,
  CALLOUTS,
  CAPTURE,
  CAPTURE_BASE,
  EVENT_CHANGE,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from './beats';

/**
 * The after capture is mounted from the beat before the event (it loads while the visitor reads) through the event
 * (it fades back out as the camera leaves); the other beats never fetch or decode it (CapturedScreen).
 */
const WITH_AFTER = new Set(BEATS.slice(-2).map((b) => b.id));

/* Every beat shows the form before the PO is typed; the event cross-fades the used PO and its warning in place. */
const WIDTHS = captureWidths(CAPTURE);

export function OrdersScreen({ phase, beat, view }: { phase: TourPhase; beat: string; view: ScreenView }): JSX.Element {
  return (
    <CapturedScreen
      base={CAPTURE_BASE}
      image={BASE_IMAGE}
      after={phase === 'after' || WITH_AFTER.has(beat) ? AFTER_IMAGE : undefined}
      change={EVENT_CHANGE}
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

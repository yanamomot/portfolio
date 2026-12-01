import { RETRY, RETRY_TOAST, retryTimeline, type RetryEvent, type RetryKind } from '@/erp/model/retry';
import { STEP } from '@/erp/model/steps';


/** Labels of the fullscreen ScanModal (left column) and OfflinePage, as the frontend writes them. */
export const LABELS = {
  step: 'Step',
  placeholder: 'Scan to start',
  reverse: 'REVERSE',
  read: 'READ',
  only: 'ONLY',
  forward: 'FORWARD',
  mode: 'MODE',
  connecting: 'CONNECTING',
} as const;

/** The demo plays the real timings this many times faster ("6× faster" in the copy). */
export const SPEED = 6;

/*
 * Demo data. A mattress barcode has the SH shape of the hero kiosk; a pallet barcode starts with PL
 * (ScanModal sends PL codes with the pallet timings: executeWithRetries(..., queryToScan.startsWith("PL"))).
 */
export const SCAN: Record<RetryKind, { barcode: string; step: number }> = {
  mattress: { barcode: 'SH-20412800-348-02', step: STEP.CLOSER },
  pallet: { barcode: 'PL20428', step: STEP.SHIPPING },
};

/** The scan screen's clock (server time, HH:mm:ss); times on the page stay inside 06:00-20:00. */
export const CLOCK = '13:42:05';

export const TOAST_TEXT: Record<RetryEvent, string> = RETRY_TOAST;

/**
 * What a scan's attempts end with: every attempt fails (the three timeouts, then the message), or the second attempt
 * gets an answer. The answer's moment is a scenario choice (a second into the second attempt), not a product timing.
 */
export type RetryOutcome = 'fails' | 'second';
const SECOND_ANSWER_MS = 1000;

/** A step of the play: a toast of the product, or the answer of the second attempt (no toast of its own). */
export type PlayEvent = RetryEvent | 'answer';

/** The events of one play at the given speed: the real timeline, or its first two toasts and the second attempt's answer. */
export function playTimeline(kind: RetryKind, outcome: RetryOutcome, speed: number): Array<{ atMs: number; event: PlayEvent }> {
  const full = retryTimeline(kind, speed);
  if (outcome === 'fails') return full;
  const attempt2 = full.find((e) => e.event === 'attempt2')!;
  return [
    ...full.filter((e) => e.event === 'connecting' || e.event === 'attempt2'),
    { atMs: attempt2.atMs + SECOND_ANSWER_MS / speed, event: 'answer' },
  ];
}

/** Real ms at which the play ends: the last attempt's timeout, or the second attempt's answer. */
export function playEndMs(kind: RetryKind, outcome: RetryOutcome): number {
  const { attemptsMs } = RETRY[kind];
  return outcome === 'fails' ? attemptsMs[0] + attemptsMs[1] + attemptsMs[2] : attemptsMs[0] + SECOND_ANSWER_MS;
}

type RetryPhase = 'idle' | 'playing' | 'done';

interface RetryState {
  kind: RetryKind;
  outcome: RetryOutcome;
  phase: RetryPhase;
  /** steps of the play so far, in order (the toasts shown, then the answer of a succeeding second attempt) */
  events: PlayEvent[];
  /** the heartbeat lost the server: OfflinePage covers the screen */
  offline: boolean;
  /** bumps on every play, so the marker restarts */
  run: number;
}

export const INITIAL_STATE: RetryState = { kind: 'mattress', outcome: 'fails', phase: 'idle', events: [], offline: false, run: 0 };

type RetryAction =
  | { type: 'setKind'; kind: RetryKind }
  | { type: 'setOutcome'; outcome: RetryOutcome }
  | { type: 'play' }
  | { type: 'event'; event: PlayEvent }
  | { type: 'setOffline'; value: boolean }
  | { type: 'reset' };

export function retryReducer(state: RetryState, action: RetryAction): RetryState {
  switch (action.type) {
    case 'setKind':
      return state.phase === 'playing'
        ? state
        : { ...INITIAL_STATE, kind: action.kind, outcome: state.outcome, offline: state.offline, run: state.run };
    case 'setOutcome':
      return state.phase === 'playing'
        ? state
        : { ...INITIAL_STATE, kind: state.kind, outcome: action.outcome, offline: state.offline, run: state.run };
    case 'play':
      return { ...state, phase: 'playing', events: [], run: state.run + 1 };
    case 'event':
      if (state.phase !== 'playing') return state;
      return {
        ...state,
        events: [...state.events, action.event],
        phase: action.event === 'giveUp' || action.event === 'answer' ? 'done' : 'playing',
      };
    case 'setOffline':
      // the outage is its own story: a scan in flight is dropped and the time line goes back to the start
      return action.value
        ? { ...state, offline: true, phase: 'idle', events: [], run: state.run + 1 }
        : { ...state, offline: false };
    case 'reset':
      return { ...INITIAL_STATE, run: state.run + 1 };
  }
}

/** Shares of the three attempts on the timeline (5/5/20 s or 10/10/20 s) and the "Connecting" tick. */
export function timelineShape(kind: RetryKind) {
  const { attemptsMs, messageAfterMs } = RETRY[kind];
  const total = attemptsMs[0] + attemptsMs[1] + attemptsMs[2];
  return {
    totalMs: total,
    segments: attemptsMs.map((ms) => ({ seconds: ms / 1000, share: ms / total })),
    tick: { seconds: messageAfterMs / 1000, share: messageAfterMs / total },
  };
}

/** Which attempt is running after these events (1 to 3), for the timeline. */
export function attemptOf(events: readonly PlayEvent[]): number {
  if (events.includes('attempt3')) return 3;
  if (events.includes('attempt2')) return 2;
  return 1;
}

/** OfflinePage's duration: HH:MM:SS, zero-padded. */
export function formatOutage(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export { retryTimeline };

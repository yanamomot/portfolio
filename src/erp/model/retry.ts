
export type RetryKind = 'mattress' | 'pallet';

interface RetryTimings {
  messageAfterMs: number;
  attemptsMs: readonly [number, number, number];
  networkErrorWaitMs: number;
}

/** Mirrors SF_SCAN_STANDARD_TIMINGS / SF_SCAN_PL_TIMINGS in the frontend vars.ts. */
export const RETRY: Record<RetryKind, RetryTimings> = {
  mattress: { messageAfterMs: 3000, attemptsMs: [5000, 5000, 20000], networkErrorWaitMs: 5000 },
  pallet: { messageAfterMs: 6000, attemptsMs: [10000, 10000, 20000], networkErrorWaitMs: 10000 },
};

export const RETRY_TOAST = {
  connecting: 'Connecting',
  attempt2: 'Second attempt in progress',
  attempt3: 'Third attempt in progress',
  giveUp: 'Please check your network connection and try again later',
} as const;

export type RetryEvent = 'connecting' | 'attempt2' | 'attempt3' | 'giveUp';

/**
 * Event times of a failing request: message after messageAfterMs, then attempt 2 after the
 * first attempt timeout, attempt 3 after the second, give-up after the third. Divided by speed.
 */
export function retryTimeline(kind: RetryKind, speed = 6): Array<{ atMs: number; event: RetryEvent }> {
  const { messageAfterMs, attemptsMs } = RETRY[kind];
  const [a1, a2, a3] = attemptsMs;
  const raw: Array<[number, RetryEvent]> = [
    [messageAfterMs, 'connecting'],
    [a1, 'attempt2'],
    [a1 + a2, 'attempt3'],
    [a1 + a2 + a3, 'giveUp'],
  ];
  return raw.map(([ms, event]) => ({ atMs: ms / speed, event }));
}

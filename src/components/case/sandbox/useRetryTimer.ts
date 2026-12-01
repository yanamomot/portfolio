'use client';

import { useEffect, useState } from 'react';
import { RETRY_TOAST, type RetryEvent } from '@/erp/model/retry';
import type { SandboxState } from '@/sandbox/model';

/** In the sandbox the second attempt gets its answer: one second after it starts. */
const SETTLE_AFTER_ATTEMPT_MS = 1000;

/**
 * Plays a pending scan's retry messages at their real times and settles it after the second attempt. Returns the
 * message on screen now (null when none).
 */
export function useRetryTimer(pending: SandboxState['pending'], settle: () => void): string | null {
  const [event, setEvent] = useState<RetryEvent | null>(null);

  useEffect(() => {
    setEvent(null);
    if (!pending) return;
    const second = pending.events.find((e) => e.event === 'attempt2')!;
    const timers = pending.events
      .filter((e) => e.atMs <= second.atMs)
      .map((e) => setTimeout(() => setEvent(e.event), e.atMs));
    timers.push(
      setTimeout(() => {
        setEvent(null);
        settle();
      }, second.atMs + SETTLE_AFTER_ATTEMPT_MS),
    );
    return () => timers.forEach(clearTimeout);
    // a new pending scan restarts the timers; settle is stable (dispatch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  return event ? RETRY_TOAST[event] : null;
}

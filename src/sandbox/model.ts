import { answerScan, type ScanTitle } from '@/erp/model/scan';
import { retryTimeline, type RetryEvent } from '@/erp/model/retry';
import { WORKFLOWS } from '@/erp/model/steps';

/* The sandbox "Walk a mattress through the shop floor": a pure reducer over the real scan rules (answerScan) and the
   real retry timings (retryTimeline). Timers live in the UI (useRetryTimer); this file has none. */

export type SandboxWorkflow = 'W1' | 'W5' | 'W00';
type Network = 'good' | 'weak';

export interface SandboxState {
  workflow: SandboxWorkflow;
  network: Network;
  /** Steps the mattress has passed, in order. */
  scanned: number[];
  last: { step: number; title: ScanTitle } | null;
  /** A scan waiting on a weak network: its step and the retry events the UI plays, in real milliseconds. */
  pending: { step: number; events: { atMs: number; event: RetryEvent }[] } | null;
}

type SandboxAction =
  | { type: 'scan'; step: number }
  | { type: 'settle' }
  | { type: 'setWorkflow'; workflow: SandboxWorkflow }
  | { type: 'setNetwork'; network: Network }
  | { type: 'reset' };

export function initialSandbox(workflow: SandboxWorkflow = 'W1', network: Network = 'good'): SandboxState {
  return { workflow, network, scanned: [], last: null, pending: null };
}

/** The answer to a scan of `step` and the state it leaves. */
function answer(s: SandboxState, step: number): SandboxState {
  const title = answerScan({ workflow: s.workflow, scanned: s.scanned, step });
  return { ...s, pending: null, last: { step, title }, scanned: title === 'GOOD SCAN' ? [...s.scanned, step] : s.scanned };
}

export function sandboxReducer(s: SandboxState, a: SandboxAction): SandboxState {
  switch (a.type) {
    case 'scan':
      if (s.pending) return s;
      if (s.network === 'weak') return { ...s, last: null, pending: { step: a.step, events: retryTimeline('mattress', 1) } };
      return answer(s, a.step);
    case 'settle':
      return s.pending ? answer(s, s.pending.step) : s;
    case 'setWorkflow':
      return initialSandbox(a.workflow, s.network);
    case 'setNetwork':
      return s.pending ? s : { ...s, network: a.network };
    case 'reset':
      return initialSandbox(s.workflow, s.network);
  }
}

/** The route's next step for this mattress, or null once it has shipped. */
export function nextStep(s: SandboxState): number | null {
  return WORKFLOWS[s.workflow].find((step) => !s.scanned.includes(step)) ?? null;
}

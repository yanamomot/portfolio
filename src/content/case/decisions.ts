/* Four decisions: a story headline, then Question → Sketch → Shipped (src/ui/QuestionStage), then Before → My call
   → Figure and Deeper. */

import type { SketchSpec } from '@/ui/QuestionStage';
import { FIGURES, type FigureId } from './figures';
import { nowrap, typeset } from '@/content/case/text';

export type DecisionId = 'scan' | 'planner' | 'line' | 'kiosk';

interface Decision {
  id: DecisionId;
  badge: string;
  /** The story headline (the H3). */
  title: string;
  /** What was asked and by whom; `cite` only where it adds who decided. */
  question: { label: string; text: string; cite?: string };
  /** The sketch drawn first, as data. */
  sketch: SketchSpec;
  /** What went out, and how it was checked or what it cost. */
  shipped: { label: string; title: string; note: string };
  before: string;
  /** «My call.»: the first line under the headline. */
  decision: string;
  /** What the call cost, on the card itself. */
  cost: string;
  figure: FigureId;
  /** Behind «Deeper»: the trade-off and the detail. */
  deeper: string[];
  /** A short code shape shown behind «Deeper» (the planner contract), with its label. */
  code?: { label: string; lines: string };
}

export const decisionLabels = { before: 'Before', decision: 'My call.', cost: 'Cost', result: 'Result', deeper: 'Deeper' } as const;

export const decisions: Decision[] = typeset<Decision[]>([
  {
    id: 'scan',
    badge: 'Network',
    title: 'A scan the worker can trust on weak Wi-Fi.',
    question: {
      label: 'The question, PM',
      text: 'Scans on the floor sometimes hang on weak Wi-Fi. The worker cannot tell if it went through.',
      cite: 'The retry timings were the PM’s spec.',
    },
    sketch: [{ row: [{ text: 'Scan sent' }, { text: 'No answer in 3 s' }, { text: 'Cancel it, show the attempt, try again', hot: true }] }],
    shipped: { label: 'Shipped', title: 'A late request is cancelled, every attempt is visible', note: 'tested with network throttling' },
    before: 'Scans got lost on the shop-floor Wi-Fi; the worker never knew.',
    decision: 'The PM set the retry policy; I made it reliable. A late request is cancelled and the worker sees each attempt.',
    cost: 'No scan id yet, so a slow success plus a retry shows ALREADY SCANNED.',
    figure: 'retryTimings',
    deeper: [
      'Each retry carries its attempt number, so the server logs it as a retry.',
      'Pallet scans wait twice as long, except the last attempt; I tested it all under throttled network.',
    ],
  },
  {
    id: 'planner',
    badge: 'Contract',
    title: 'Contracts before the API existed.',
    /* #58234: "come up with and describe the data structure the frontend needs"; her JSON in the task 2025-10-07, the first
       backend planner commits 2025-10-17: the API followed her draft */
    question: {
      label: 'The task',
      text: 'The truck planner had to start before its API existed, so the data the screen needs had to be designed first.',
    },
    sketch: [{ row: [{ text: 'What the planner shows' }, { text: 'I draft the socket data', hot: true }, { text: 'The backend team builds the API' }] }],
    shipped: { label: 'Shipped', title: 'The planner screen started before its API', note: 'The API followed my draft' },
    before: 'The planner had to start before the API existed.',
    decision: 'I worked out with the PM and the CTO what the planner needs, wrote the data contract, and the backend built the API from it.',
    cost: 'One editor at a time; the others watch live until the session is released.',
    figure: 'contractDays',
    deeper: [
      'The one-editor rule came from the designer’s spec; I built how it looks and behaves.',
      `A session left idle for ${FIGURES.plannerIdle.value} is released.`,
    ],
    code: {
      label: 'A schematic of the idea, not the real types.',
      lines: `type PlanRefresh = {
  date: string;
  locked: boolean;
  trucks: Truck[];
  groups: Group[];
};`,
    },
  },
  {
    id: 'line',
    badge: 'Routes as data',
    title: 'Routes as data: 10 to 14 without a rewrite.',
    question: {
      label: 'The task',
      text: 'New production routes keep arriving; the flow has to follow without a rewrite.',
    },
    sketch: [{ row: [{ text: 'Steps come from the server' }, { text: 'New routes are data' }, { text: 'An end-to-end test for every route', hot: true }] }],
    shipped: { label: 'Shipped', title: '14 routes, no rewrite', note: 'every route has an end-to-end test' },
    before: 'Production routes (station paths) grew from 10 to 14, steps from 10 to 12.',
    decision: 'Steps already came from the server, so no rewrite, and every route got an end-to-end test.',
    cost: `${FIGURES.lineHours.value} against the 5–7 h estimate, because every route got its own test.`,
    figure: 'routes',
    deeper: [
      nowrap(
        'Writing the route tests exposed two old server bugs, a stale step number in an error and a wrong worker statistic on a rescan. I reported them with file and line, and they were fixed the same day.',
      ),
    ],
  },
  {
    id: 'kiosk',
    badge: 'Bundles',
    title: 'A lighter kiosk: 5.2 → 0.8 MB.',
    question: {
      label: 'The task',
      /* 5.2 MB: the one vendor chunk at filing (#63010, FIGURES.kioskBundle) */
      text: 'Every screen, the kiosk too, loads 5.2 MB of shared code first.',
    },
    sketch: [
      { sub: 'before' },
      { row: [{ text: 'One bundle for every screen', off: true }] },
      { sub: 'after' },
      { row: [{ text: 'Login' }, { text: 'Office' }, { text: 'Kiosk', hot: true }] },
    ],
    shipped: { label: 'Shipped', title: 'Each audience loads its own code', note: `${FIGURES.kioskBundle.value}, ${FIGURES.kioskBundle.label}` },
    before: 'Every screen, the kiosk too, downloaded the whole office app first.',
    decision: 'The PM asked that the kiosk stop loading the office app; I split the build into login, office and kiosk.',
    cost: 'The bundles have to stay separate. A review caught one of my commits pulling the data grid back into the kiosk.',
    figure: 'kioskBundle',
    deeper: [
      'Before, one vendor chunk held every library; now each audience loads its own.',
      nowrap('The worker report went from 1.24 MB to 60 KB; its chart loads only on the Chart tab.'),
      'I fixed that commit the same day.',
    ],
  },
]);

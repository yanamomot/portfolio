/* Figure registry: every number on the page comes from here. */
import { nowrap } from '@/content/case/text';

export type FigureId =
  | 'codeShare'
  | 'tasks'
  | 'screens'
  | 'screenCount'
  | 'firstCommit'
  | 'kioskBundle'
  | 'lineHours'
  | 'retryTimings'
  | 'plannerIdle'
  | 'contractDays'
  | 'routes'
  | 'hooksLint'
  | 'firstNine'
  | 'marMay'
  | 'codeLines';

interface Figure {
  value: string;
  label: string;
  source: string;
}

export const FIGURES: Record<FigureId, Figure> = {
  codeShare: { value: '78%', label: 'of today’s frontend code is mine', source: 'git blame over 228k lines of src, Nov 2026' },
  tasks: { value: '1,220', label: 'tasks assigned to me in two years', source: 'issue tracker, 1,210 closed' },
  screens: { value: '55 of 63', label: 'product screens where most commits are mine', source: 'git log per page folder, Nov 2026' },
  screenCount: { value: '63', label: 'product screens in daily use', source: 'git log per page folder, Nov 2026' },
  firstCommit: { value: nowrap('Oct 2024'), label: 'first commit of the React app, mine', source: 'git log --reverse: acac377c2, 25 Oct 2024' },
  kioskBundle: {
    value: nowrap('5.2 → 0.8 MB'),
    label: 'shared code every page loads, minified',
    source: '#63010 (the one vendor chunk at filing, Sep 2026) and the build output, Oct 2026',
  },
  lineHours: { value: nowrap('12 h'), label: nowrap('against the 5–7 h estimate, which did not include a test per route'), source: 'time log' },
  retryTimings: { value: nowrap('30 s'), label: 'to a clear network message, after three tries', source: 'source code' },
  plannerIdle: { value: '5 min', label: 'idle, and the editing session is released', source: 'source code' },
  contractDays: {
    value: nowrap('10 days'),
    label: 'from my data contract to the first backend commit. The PM was testing the screen by day 9.',
    source: '#58234 (contract 7 Oct 2025, PM testing 16 Oct) and the backend git log (17 Oct 2025)',
  },
  routes: { value: nowrap('10 → 14'), label: 'routes, no rewrite', source: '#62932' },
  hooksLint: { value: '53 + 483', label: 'hooks errors and warnings, now zero; the build stops on any', source: '#63234, commits eea5b8423 to c0480a30e' },
  firstNine: { value: '88%', label: 'of the frontend commits in the first nine months', source: 'git log, Oct 2024 to Jul 2025: 1,757 of 1,998' },
  marMay: { value: nowrap('613 of 613'), label: 'frontend commits from March to May 2025 were mine', source: 'git log, Mar to May 2025' },
  codeLines: { value: '228k', label: 'lines of frontend code, the base of the 78%', source: 'git blame, rounded so it does not rot' },
};

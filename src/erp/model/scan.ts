import { WORKFLOWS, STEP, type WorkflowCode } from './steps';

const SCAN_TITLES = {
  good: 'GOOD SCAN',
  notInWorkflow: 'NOT IN WORKFLOW',
  outOfSequence: 'OUT OF SEQUENCE',
  alreadyScanned: 'ALREADY SCANNED',
  backordered: 'THIS MATTRESS IS BACKORDERED',
} as const;

export type ScanTitle =
  | 'GOOD SCAN'
  | 'NOT IN WORKFLOW'
  | 'OUT OF SEQUENCE'
  | 'ALREADY SCANNED'
  | 'THIS MATTRESS IS BACKORDERED';

export type ScanTone = 'success' | 'error' | 'warning';

/** Mirrors ScanColor in UpStepByCodeMn.php: Success at :553, Warning at :402/:486, default Error otherwise. */
export const SCAN_TONE: Record<ScanTitle, ScanTone> = {
  'GOOD SCAN': 'success',
  'NOT IN WORKFLOW': 'error',
  'OUT OF SEQUENCE': 'error',
  'ALREADY SCANNED': 'error',
  'THIS MATTRESS IS BACKORDERED': 'warning',
};

interface ScanInput {
  workflow: WorkflowCode;
  scanned: readonly number[];
  step: number;
  force?: boolean;
  oldBackorderLabel?: boolean;
}

export function answerScan({ workflow, scanned, step, force, oldBackorderLabel }: ScanInput): ScanTitle {
  if (oldBackorderLabel && step === STEP.SHIPPING) return SCAN_TITLES.backordered;
  const steps = WORKFLOWS[workflow];
  const position = steps.indexOf(step);
  if (position === -1) return SCAN_TITLES.notInWorkflow;
  if (scanned.includes(step)) return SCAN_TITLES.alreadyScanned;
  const earlierMissing = steps.slice(0, position).some((s) => !scanned.includes(s));
  if (earlierMissing && !force) return SCAN_TITLES.outOfSequence;
  return SCAN_TITLES.good;
}

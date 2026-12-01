

/** Labels of the truck planner's session area, as the frontend writes them (buttons are uppercase in BtnCustomLayout). */
export const LABELS = {
  /* the module's own name: the planner log page's back button reads TRUCK PLANNER */
  module: 'TRUCK PLANNER',
  start: 'START',
  stop: 'STOP',
  session: 'SESSION',
  sessionBy: 'SESSION BY: ',
  expiresIn: 'SESSION EXPIRES IN',
  refresh: 'REFRESH',
  /* textByCurrentLockPlan + " PLAN" */
  lock: 'Lock',
  unlock: 'Unlock',
  plan: 'PLAN',
  sendToProduction: 'SEND TO PRODUCTION',
} as const;

export type Planner = 'A' | 'B';
export const PLANNERS: readonly Planner[] = ['A', 'B'];

/** Fictional user names (demo data). */
export const plannerName = (p: Planner) => `Planner ${p}`;

/** The session ends after 5 minutes without changes. */
const SESSION_S = 5 * 60;

export interface SessionState {
  holder: Planner;
  /** false once the countdown has run out: nobody holds the session, both screens show START SESSION */
  active: boolean;
  remainingS: number;
  /** the countdown runs: false until a visitor presses (the page at rest shows 05:00 and keeps it) */
  running: boolean;
  locked: boolean;
  /** how the last session ended: STOP SESSION, or the countdown ran out */
  endedBy: 'stop' | 'expiry' | null;
}

export const INITIAL_STATE: SessionState = {
  holder: 'A',
  active: true,
  remainingS: SESSION_S,
  running: false,
  locked: false,
  endedBy: null,
};

/** "Skip to the last 5 seconds": the expiry end, without the 5-minute wait. */
export const SKIP_TO_S = 5;

type SessionAction =
  | { type: 'hold'; planner: Planner }
  | { type: 'stop' }
  | { type: 'skip' }
  | { type: 'tick' }
  | { type: 'expire' }
  | { type: 'toggleLock' }
  | { type: 'reset' };

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'hold':
      // a new session starts the countdown again from 05:00 (TruckPlannerSessionTimer is keyed by expire_at)
      return { ...state, holder: action.planner, active: true, remainingS: SESSION_S, running: true, endedBy: null };
    case 'stop':
      // STOP SESSION: nobody holds the plan, both screens offer START SESSION
      return { ...state, active: false, remainingS: 0, running: false, endedBy: 'stop' };
    case 'skip':
      return state.active && state.remainingS > SKIP_TO_S ? { ...state, remainingS: SKIP_TO_S, running: true } : state;
    case 'tick':
      if (!state.active) return state;
      // at zero the timer calls onStopSession: the session ends for everyone
      return state.remainingS <= 1
        ? { ...state, active: false, remainingS: 0, running: false, endedBy: 'expiry' }
        : { ...state, remainingS: state.remainingS - 1 };
    case 'expire':
      // the visitor runs the countdown out by a press (reduced motion: no clock runs by itself)
      return state.active ? { ...state, active: false, remainingS: 0, running: false, endedBy: 'expiry' } : state;
    case 'toggleLock':
      return state.active ? { ...state, locked: !state.locked } : state;
    case 'reset':
      return INITIAL_STATE;
  }
}

/** formatTimeHHMMSS: hours only when there are any, minutes and seconds zero-padded (05:00, 04:59). */
export function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const parts = h > 0 ? [h, m, s] : [m, s];
  return parts.map((n) => String(n).padStart(2, '0')).join(':');
}

/* A demo truck and its order groups (fictional numbers; group type symbols and OR numbers shaped as in the frontend e2e planner fixtures), volumes in ft³. */
interface DemoGroup {
  type: string;
  order: string;
  pcs: number;
  volume: number;
}

interface DemoTruck {
  name: string;
  capacity: number;
  groups: DemoGroup[];
}

/** One of the day's trucks, the same on both screens. */
export const TRUCK: DemoTruck = {
  name: 'TRUCK 1',
  capacity: 90,
  groups: [
    { type: '=', order: 'OR20417', pcs: 12, volume: 26.4 },
    { type: '=', order: 'OR20431', pcs: 8, volume: 17.6 },
    { type: '#', order: 'MP1186', pcs: 6, volume: 14.1 },
    { type: '=', order: 'OR20452', pcs: 10, volume: 22 },
  ],
};

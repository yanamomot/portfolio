'use client';

import { MotionConfig } from 'motion/react';
import { useEffect, useId, useReducer, useRef, useState } from 'react';
import { Button, Demo, FitFrame, OfficeWindow, useOnScreen } from '@/components/erp-kit';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { Segment } from '../ShellControls';
import { LockIcon, RefreshIcon, StarIcon, StartIcon, StopIcon } from './Icons';
import {
  INITIAL_STATE,
  LABELS,
  PLANNERS,
  TRUCK,
  formatCountdown,
  plannerName,
  sessionReducer,
  SKIP_TO_S,
  type Planner,
  type SessionState,
} from './model';
import styles from './Demo.module.css';

const REDUCED = '(prefers-reduced-motion: reduce)';
const SKIP_LABEL = 'Skip to 0:05';
const RUN_OUT_LABEL = 'Run the countdown out';
const ACTION_LABELS = [SKIP_LABEL, RUN_OUT_LABEL] as const;

/*
 * Two planner windows side by side, each the top of the truck planner at a narrow design width: the session
 * row wraps after STOP SESSION + REFRESH (165 + 10 + 135 + the control's 2 × 20 padding = 350), one truck column.
 */
const WINDOW_WIDTH = 360;
const PAIR_GAP = 20;
const DESIGN_WIDTH = WINDOW_WIDTH * 2 + PAIR_GAP;
/*
 * The pair's own floor: the product's countdown is 10 design px (TruckPlannerSessionTimer); the large mirror under
 * the screens carries the readable clock, so the pair stays side by side down to 0.8 (two 360 windows still fit a
 * 1280 viewport's demo column) and stacks below it; the stacked crop keeps the same floor (a 360 window fits a phone).
 */
const PAIR_MIN_SCALE = 0.8;
/*
 * Heights: each window with the label above it is 378 design px (label 16 + 8, header 50, the session area 183 that
 * keeps room for its longest state, one truck column 115, the 3px frame). Stacked below the floor (740 x 0.8 =
 * 592px, the container query in Demo.module.css) the header bar is left out (the shell's title names the module):
 * two identical windows of 16 + 8 + 183 + 114 + 6 = 327 (label, the session area that keeps room for its longest
 * state, one truck column of 30 + 84, the frame) and the 16px gap. Both show the truck plan: the holder's window
 * with the table it edits is the point of the demo. Laid out at the container ÷ 0.8, never narrower than
 * one window, at most the widest container that still stacks.
 */
const DESIGN_HEIGHT = 378;
const STACKED_SLOT = 327;
/** Below this container width (the pair's 0.8 floor) the windows stack; Demo.module.css has the same query. */
const NARROW_BELOW = DESIGN_WIDTH * PAIR_MIN_SCALE;
const CROP = {
  reflow: true,
  width: { scale: PAIR_MIN_SCALE, min: WINDOW_WIDTH, max: Math.floor(NARROW_BELOW) },
  height: STACKED_SLOT * 2 + 16,
} as const;
const EXPIRED = 'The session ended after 5 minutes without changes: either planner can start a new one.';

/* every answer the demo can give, for the answer line's reserved room (Demo `results`) */
const RESULTS = [
  ...PLANNERS.flatMap((p) => {
    const other = PLANNERS.find((q) => q !== p)!;
    return [
      `${plannerName(p)} holds the session; ${plannerName(other)} sees the plan read-only with the countdown.`,
      `${plannerName(p)} stopped the session: either planner can start a new one.`,
    ];
  }),
  'The plan for this date is open again.',
  'The plan for this date is locked before it goes to production.',
  'Five seconds left on both screens.',
];

const HOLDERS = PLANNERS.map((p) => ({ value: p, label: `${p} holds the session` }));

const TRUCK_VOLUME = Math.round(TRUCK.groups.reduce((sum, g) => sum + g.volume, 0) * 10) / 10;

function Countdown({ seconds }: { seconds: number }) {
  return (
    <span className={styles.timer}>
      {LABELS.expiresIn} {formatCountdown(seconds)}
    </span>
  );
}

interface PlannerScreenProps {
  me: Planner;
  state: SessionState;
  onStart(): void;
  onStop(): void;
  onLock(): void;
}

/** One planner's window: TruckPlannerTopControl's session area (TruckPlannerInteractionButtons) and two truck columns. */
function PlannerScreen({ me, state, onStart, onStop, onLock }: PlannerScreenProps) {
  const hintId = useId();
  const holds = state.active && state.holder === me;
  const watches = state.active && !holds;
  const name = `${plannerName(me)}'s screen`;
  return (
    <section className={styles.slot} aria-label={name} data-holds={holds || undefined}>
      <p className={styles.slotLabel} aria-hidden="true">
        {name}
        {/* site world: what the product shows only through SESSION BY (its rows look the same, they just do not drag) */}
        {watches && <span className={styles.readOnly}> · read-only</span>}
      </p>
      <OfficeWindow module={LABELS.module}>
        <div className={styles.page}>
          <div className={styles.control}>
            <div className={styles.wrapper}>
              {holds && (
                <>
                  <div className={styles.timerWrapper}>
                    <Button variant="primary" className={styles.sessionBtn} onClick={onStop}>
                      {LABELS.stop} {LABELS.session}
                      <span className={styles.btnIcon}>
                        <StopIcon />
                      </span>
                    </Button>
                    <Countdown seconds={state.remainingS} />
                  </div>
                  {/* The product's REFRESH reloads the plan; the sources do not say what it does to the session
                      timer, so the demo does not guess: the button is off, with its reason in view under it. */}
                  <div className={styles.hung}>
                    <Button
                      variant="cancel"
                      className={styles.refreshBtn}
                      aria-disabled="true"
                      aria-describedby={`${hintId}-refresh`}
                    >
                      {LABELS.refresh}
                      <span className={styles.btnIcon}>
                        <RefreshIcon />
                      </span>
                    </Button>
                    <span id={`${hintId}-refresh`} className={styles.hint}>
                      Not in this demo
                    </span>
                  </div>
                  <Button variant={state.locked ? 'danger' : 'green'} className={styles.lockBtn} onClick={onLock}>
                    {state.locked ? LABELS.unlock : LABELS.lock} {LABELS.plan}
                    <span className={styles.btnIcon}>
                      <LockIcon closed={state.locked} />
                    </span>
                  </Button>
                  {state.locked && (
                    <div className={styles.hung}>
                      <Button variant="primary" aria-disabled="true" aria-describedby={`${hintId}-send`}>
                        {LABELS.sendToProduction}
                        <span className={styles.btnIcon}>
                          <StarIcon />
                        </span>
                      </Button>
                      <span id={`${hintId}-send`} className={styles.hint}>
                        Not in this demo
                      </span>
                    </div>
                  )}
                </>
              )}
              {watches && (
                <div className={styles.timerWrapper}>
                  <span className={styles.sessionBy}>
                    {LABELS.sessionBy}
                    {plannerName(state.holder)}
                  </span>
                  <Countdown seconds={state.remainingS} />
                </div>
              )}
              {!state.active && (
                <Button variant="primary" className={styles.sessionBtn} onClick={onStart}>
                  {LABELS.start} {LABELS.session}
                  <span className={styles.btnIcon}>
                    <StartIcon />
                  </span>
                </Button>
              )}
            </div>
          </div>
          {/* TruckPlannerColumn: header (name, ft³) and group list items; drag is off without the session */}
          <div className={styles.column}>
            <div className={styles.columnHeader}>
              <span className={styles.truckName}>{TRUCK.name}</span>
              <span className={styles.volume}>{TRUCK_VOLUME}</span>
            </div>
            <div className={styles.list}>
              {TRUCK.groups.map((g) => (
                <div
                  key={g.order}
                  className={styles.item}
                 
                  data-drag-disabled={holds ? undefined : ''}
                >
                  <span className={styles.first}>
                    <span className={styles.orderType}>{g.type}</span>
                    <span className={styles.value}>{g.order}</span>
                  </span>
                  <span className={`${styles.value} ${styles.pad}`}>{g.pcs}</span>
                  <span className={`${styles.value} ${styles.pad}`}>{g.volume}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </OfficeWindow>
    </section>
  );
}

/**
 * Two planners, one truck plan: the holder of the planning session
 * edits, the other sees SESSION BY and the same countdown, both from one clock.
 */
export function SessionDemo() {
  const [state, dispatch] = useReducer(sessionReducer, INITIAL_STATE);
  const [result, setResult] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  /* the clock pauses while the demo is off screen */
  const inView = useOnScreen(boxRef);
  /* nothing runs by itself under reduced motion: the countdown then goes by presses (Skip, then run it out) */
  const reduced = useMediaQuery(REDUCED);

  /* One clock for both screens: from a visitor's first press the session's expiry ticks once a second and both
     countdowns read it. At rest (05:00) and under reduced motion it does not run. */
  useEffect(() => {
    if (!state.active || !state.running || reduced || !inView) return;
    const id = setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => clearInterval(id);
  }, [state.active, state.running, reduced, inView]);

  const hold = (planner: Planner) => {
    dispatch({ type: 'hold', planner });
    const other = PLANNERS.find((p) => p !== planner)!;
    setResult(
      `${plannerName(planner)} holds the session; ${plannerName(other)} sees the plan read-only with the countdown.`,
    );
  };

  /* the expiry end comes by itself (minutes after the play, or seconds after a skip): announced in the hidden status,
     never on the visible line (the screens and the mirrored clock show it) */
  const status = state.endedBy === 'expiry' ? EXPIRED : '';
  /* the last answer belongs to the session it was about: once that session has run out ("Five seconds left…" after a
     skip), the line is empty and the mirror under the screens says there is no session */
  const shownResult = state.endedBy === 'expiry' ? '' : result;

  const toggleLock = () => {
    if (!state.active) return;
    setResult(
      state.locked
        ? 'The plan for this date is open again.'
        : 'The plan for this date is locked before it goes to production.',
    );
    dispatch({ type: 'toggleLock' });
  };

  const runOut = reduced && state.active && state.remainingS <= SKIP_TO_S;

  const reset = () => {
    dispatch({ type: 'reset' });
    setResult('');
  };

  const options = (
    <Segment
      label="A holds the session · B holds the session"
      options={HOLDERS}
      /* none selected at rest (the clock stands at 05:00): a press on either planner starts the session */
      value={state.active && state.running ? state.holder : null}
      onChange={hold}
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <Demo
        title={LABELS.module}
        landmark="Truck planner demo"
        fitReserve="landscape"
        action={
          /* reduced motion: no clock runs, so after the skip the next press runs the countdown out */
          runOut
            ? { label: RUN_OUT_LABEL, labels: ACTION_LABELS, onClick: () => dispatch({ type: 'expire' }) }
            : {
                label: SKIP_LABEL,
                labels: ACTION_LABELS,
                onClick: () => {
                  dispatch({ type: 'skip' });
                  setResult('Five seconds left on both screens.');
                },
                disabled: !state.active || state.remainingS <= SKIP_TO_S,
              }
        }
        controlsInline
        onReset={reset}
        result={shownResult}
        results={RESULTS}
        status={status}
        options={options}
      >
        <div ref={boxRef} className={styles.stack}>
          <FitFrame
            designWidth={DESIGN_WIDTH}
            designHeight={DESIGN_HEIGHT}
            crop={CROP}
            minScale={PAIR_MIN_SCALE}
          >
            <div className={styles.pair}>
              {PLANNERS.map((p) => (
                <PlannerScreen
                  key={p}
                  me={p}
                  state={state}
                  onStart={() => hold(p)}
                  onStop={() => {
                    dispatch({ type: 'stop' });
                    setResult(`${plannerName(p)} stopped the session: either planner can start a new one.`);
                  }}
                  onLock={toggleLock}
                />
              ))}
            </div>
          </FitFrame>
          {/* site world: the product's 10px timer, mirrored large from the same clock */}
          <p className={styles.mirror} aria-hidden="true">
            {state.active ? (
              <>
                <span className={styles.mirrorTime}>{formatCountdown(state.remainingS)}</span> on both screens
              </>
            ) : (
              'No session on either screen'
            )}
          </p>
        </div>
      </Demo>
    </MotionConfig>
  );
}

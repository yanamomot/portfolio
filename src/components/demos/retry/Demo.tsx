'use client';

import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import {
  Demo,
  FitFrame,
  KioskFrame,
  MIN_SCALE,
  SoundToggle,
  Toast,
  playSound,
  setSoundOn,
  useDemoTimers,
  useOnScreen,
} from '@/components/erp-kit';
import { CloseIcon } from '@/components/erp-kit/CloseIcon';
import type { RetryKind } from '@/erp/model/retry';
import { Segment, Switch } from '../ShellControls';
import {
  CLOCK,
  INITIAL_STATE,
  LABELS,
  SCAN,
  SPEED,
  TOAST_TEXT,
  attemptOf,
  formatOutage,
  playEndMs,
  playTimeline,
  retryReducer,
  timelineShape,
  type PlayEvent,
  type RetryOutcome,
} from './model';
import styles from './Demo.module.css';

/* The fullscreen ScanModal's left column and the toast stack, laid out at the kiosk's 16:9 (760 x 428 design px). */
const DESIGN_WIDTH = 760;
const DESIGN_HEIGHT = 428;
/*
 * Composed crop (container under the 0.72 floor, 547.2 px: the container query in Demo.module.css): the same
 * screen laid out narrower in one column (the step box and the answer panel) and shown whole, at the container ÷ the
 * 0.75 phone scale, at most the widest container that still crops (shown at 1.0 there).
 * Never narrower than the scanned code needs: SH-20412800-348-01 at the scan input's 25px is about 286 design px,
 * and the screen, step box and input paddings around it take 82 (368). A container under 372 x 0.75 (phones under
 * about 375 px) shows this 372 px column at a smaller scale instead of cutting the code.
 * Height: the step box (105) and a 260px answer panel, the room the four toasts anchored over it need (3 one-line
 * + 1 two-line + gaps + the 16px padding), with the screen's 20px padding, one 15px gap and the 3px frame (426).
 */
/** Below this container width (the 0.72 floor) the narrow composition shows; Demo.module.css has the same query. */
const NARROW_BELOW = DESIGN_WIDTH * MIN_SCALE;
const CROP = {
  reflow: true,
  width: { scale: 0.75, min: 372, max: Math.floor(NARROW_BELOW) },
  height: 426,
} as const;

const KINDS = [
  { value: 'mattress', label: 'Mattress' },
  { value: 'pallet', label: 'Pallet' },
] as const satisfies readonly { value: RetryKind; label: string }[];

/* the end line answers the worker's old question "did the scan count?" */
const RESULT_DONE =
  'Three attempts, then a clear “check your network”. Every retry is marked for the server. The scan did not count.';
/* the second attempt answers: the worker only ever saw the first two toasts */
const RESULT_SECOND =
  'Scenario, not a measurement: the second attempt gets an answer, so the scan goes through. The worker sees only “Connecting” and “Second attempt in progress”.';
/* the shell narrates the play politely, once per message (the toasts themselves are a picture of the product) */
const PROGRESS: Record<PlayEvent | 'none', string> = {
  none: 'Attempt 1 of 3…',
  connecting: 'No answer yet: the worker sees “Connecting”. Attempt 1 of 3…',
  attempt2: 'Attempt 2 of 3…',
  attempt3: 'Attempt 3 of 3…',
  giveUp: RESULT_DONE,
  answer: RESULT_SECOND,
};
/* the reason Play is off while the screen shows OfflinePage, in the line beside the button */
const PLAY_OFF = 'Play is off while the connection is lost.';
const RESULT_OFFLINE = `The heartbeat lost the server: the whole app shows CONNECTING with the outage time. ${PLAY_OFF}`;
const OUTCOMES: Record<RetryOutcome, string> = {
  fails: RESULT_DONE,
  second: RESULT_SECOND,
};
/* while the connection is lost the off button says why on itself: the answer line gives way in a phone landscape */
const NO_CONNECTION = 'No connection';
const ACTION_LABELS = ['Play a scan on weak Wi-Fi', 'Playing…', 'Play again', NO_CONNECTION] as const;

/** A play in flight: its steps, how far it got, and the clock that lets it pause while the demo is off screen. */
interface Run {
  timeline: ReturnType<typeof playTimeline>;
  /** index of the next step to fire */
  next: number;
  /** ms of the played time already spent before the current stretch */
  elapsed: number;
  startedAt: number;
  paused: boolean;
}

/** OfflinePage's wifi glyph (the product's own path). */
function WifiIcon() {
  return (
    <svg className={styles.offlineIcon} viewBox="0 0 633 443" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M627.965 121.509C452.733 -40.5325 180.197 -40.4732 5.03349 121.509C-1.55367 127.6 -1.68225 137.913 4.68732 144.232L38.5528 177.823C44.6257 183.855 54.3976 183.983 60.7079 178.199C205.032 46.0107 427.947 45.981 572.301 178.199C578.611 183.983 588.383 183.845 594.456 177.823L628.321 144.232C634.681 137.913 634.552 127.6 627.965 121.509ZM316.499 316.429C281.536 316.429 253.199 344.759 253.199 379.714C253.199 414.67 281.536 443 316.499 443C351.463 443 379.799 414.67 379.799 379.714C379.799 344.759 351.463 316.429 316.499 316.429ZM516.953 233.771C402.953 132.979 229.917 133.088 116.046 233.771C109.221 239.803 109.004 250.275 115.482 256.663L149.545 290.274C155.48 296.128 165.034 296.523 171.354 291.065C254.386 219.305 378.8 219.463 461.634 291.065C467.955 296.523 477.509 296.138 483.443 290.274L517.507 256.663C523.995 250.275 523.767 239.794 516.953 233.771Z"
      />
    </svg>
  );
}

/** OfflinePage's duration: real seconds since the connection went (useInterval of 1 s); mounts at 00:00:00. */
function OutageTime() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <>{formatOutage(seconds)}</>;
}

/**
 * A scan on weak Wi-Fi: the fullscreen ScanModal on the worker's dark
 * screen, its retry toasts (useRetriedApiCall) at the real timings played 6× faster, and the full-screen
 * OfflinePage the heartbeat shows when the server is gone.
 */
export function RetryDemo() {
  const [state, dispatch] = useReducer(retryReducer, INITIAL_STATE);
  const timers = useDemoTimers();
  /* the shell's live line speaks only after the visitor pressed Play */
  const [announce, setAnnounce] = useState(false);

  const runRef = useRef<Run | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  /* the play pauses while the demo is off screen and goes on from the same moment when it comes back */
  const onScreen = useOnScreen(boxRef);

  /** Schedules the steps not yet fired, each at its moment minus what has already been played. */
  const schedule = (run: Run) => {
    run.timeline.slice(run.next).forEach(({ atMs, event }) => {
      timers.after(Math.max(0, Math.round(atMs - run.elapsed)), () => {
        run.next += 1;
        dispatch({ type: 'event', event });
        if (event === 'giveUp') playSound('fail');
        if (event === 'answer') playSound('success');
        if (event === 'giveUp' || event === 'answer') runRef.current = null;
      });
    });
  };

  /** A play starts only from the visitor's press (the demo rests on one frame until then). */
  const play = () => {
    if (state.phase === 'playing' || state.offline) return;
    setAnnounce(true);
    timers.clearAll();
    dispatch({ type: 'play' });
    const run: Run = {
      timeline: playTimeline(state.kind, state.outcome, SPEED),
      next: 0,
      elapsed: 0,
      startedAt: Date.now(),
      paused: false,
    };
    runRef.current = run;
    schedule(run);
  };

  useEffect(() => {
    const run = runRef.current;
    if (!run) return;
    if (!onScreen && !run.paused) {
      run.elapsed += Date.now() - run.startedAt;
      run.paused = true;
      timers.clearAll();
    } else if (onScreen && run.paused) {
      run.paused = false;
      run.startedAt = Date.now();
      schedule(run);
    }
    // schedule only reads the run and the stable timers; the effect reacts to the visibility alone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onScreen]);

  const reset = () => {
    timers.clearAll();
    runRef.current = null;
    setAnnounce(false);
    /* the switch is part of what Reset returns to: off, as on first load */
    setSoundOn(false);
    dispatch({ type: 'reset' });
  };

  const playing = state.phase === 'playing';
  const scan = SCAN[state.kind];
  const shape = timelineShape(state.kind);
  const attempt = attemptOf(state.events);
  /* the visible line answers the press with the end only (it would grow and shrink line by line during a play);
     the progress is announced in the hidden status */
  const result = !announce ? '' : state.offline ? RESULT_OFFLINE : state.phase === 'done' ? OUTCOMES[state.outcome] : '';
  const status =
    announce && !state.offline && state.phase === 'playing' ? PROGRESS[state.events[state.events.length - 1] ?? 'none'] : '';

  const options = (
    <>
      <Segment
        label="Mattress · Pallet"
        options={KINDS}
        value={state.kind}
        disabled={playing}
        onChange={(kind) => dispatch({ type: 'setKind', kind })}
      />
      <Switch
        label="Scenario: second attempt succeeds"
        checked={state.outcome === 'second'}
        disabled={playing}
        onChange={(on) => dispatch({ type: 'setOutcome', outcome: on ? 'second' : 'fails' })}
      />
      <Switch
        label="Lose connection"
        checked={state.offline}
        onChange={(value) => {
          // going offline drops the scan in flight (the reducer resets the time line)
          setAnnounce(true);
          if (value) {
            timers.clearAll();
            runRef.current = null;
          }
          dispatch({ type: 'setOffline', value });
        }}
      />
      <SoundToggle />
    </>
  );

  const stepStyle = {
    '--step-bg': `var(--erp-step-${scan.step}-bg)`,
    '--step-line': `var(--erp-step-${scan.step}-border)`,
    '--step-fg': `var(--erp-step-${scan.step}-fg)`,
  } as CSSProperties;

  return (
    <Demo
      title="SHOPFLOOR"
      fitReserve="always"
      action={{
        /* "Playing…" while it runs: the button keeps one width for all three labels (the shell's sizers) */
        label: state.offline ? NO_CONNECTION : playing ? 'Playing…' : state.phase === 'idle' ? 'Play a scan on weak Wi-Fi' : 'Play again',
        labels: ACTION_LABELS,
        onClick: play,
        disabled: playing || state.offline,
      }}
      onReset={reset}
      result={result}
      /* no room is held at rest (the demo shows one frame and a gap of the normal rhythm); from the first press the answer
         line holds the tallest answer, so labels and answers never shift during a run */
      results={state.phase === 'idle' && !state.offline && !announce ? undefined : [RESULT_DONE, RESULT_SECOND, RESULT_OFFLINE]}
      status={status}
      options={options}
    >
      <div ref={boxRef} className={styles.stack}>
        <FitFrame designWidth={DESIGN_WIDTH} designHeight={DESIGN_HEIGHT} crop={CROP}>
          <KioskFrame>
            {/* the scan screen keeps its place (and the frame its height); OfflinePage covers it */}
            <div className={styles.screen} inert={state.offline} aria-hidden={state.offline || undefined}>
              {/* .left-side-scanning */}
              <div className={styles.left}>
                <div className={styles.time}>
                  <span>{CLOCK}</span>
                </div>
                <div className={styles.inputBox} style={stepStyle}>
                  <div className={styles.stepTitle}>
                    {LABELS.step} {scan.step}
                  </div>
                  <input
                    className={styles.scanInput}
                    aria-label="Scan"
                    placeholder={LABELS.placeholder}
                    value={playing ? scan.barcode : ''}
                    /* aria-disabled, not disabled: it may hold focus when a play starts (disabled would drop focus to <body>) */
                    data-waiting={playing || undefined}
                    aria-disabled={playing || undefined}
                    readOnly
                    /* a picture of the kiosk's field: it does nothing, so the Tab path skips it */
                    tabIndex={-1}
                  />
                </div>
                <div className={styles.panel} aria-hidden="true" />
                <div className={styles.modes} aria-hidden="true">
                  <span className={styles.mode} data-mode="reverse">
                    {LABELS.reverse} <br /> {LABELS.mode}
                  </span>
                  <span className={styles.mode} data-mode="readonly">
                    {LABELS.read} <br /> {LABELS.only}
                  </span>
                  <span className={styles.mode} data-mode="forward">
                    {LABELS.forward} <br /> {LABELS.mode}
                  </span>
                </div>
              </div>
              {/* .info-lines: the description panel, empty while the scan waits for an answer */}
              <div className={styles.info} aria-hidden="true">
                <div className={styles.infoLine} />
              </div>
              {/* CustomToastInfo: ToastContainer position="top-end" className="p-3" */}
              <div className={styles.toasts} aria-hidden="true">
                {/* each toast enters with the kit's @starting-style transition, 12px (--toast-enter), interruptible */}
                {/* at rest the screen holds its first frame: the toast the worker sees first, as a still */}
                {state.phase === 'idle' && !state.offline && (
                  <div className={styles.toastSlot}>
                    <Toast tone="error" live="polite" still>
                      {TOAST_TEXT.connecting}
                    </Toast>
                  </div>
                )}
                {state.events.map((event) =>
                  event === 'answer' ? null : (
                    <div key={`${state.run}-${event}`} className={styles.toastSlot}>
                      {/* polite: a picture of the product's alert must not interrupt the page's reading */}
                      <Toast tone="error" live="polite">
                        {TOAST_TEXT[event]}
                      </Toast>
                    </div>
                  ),
                )}
              </div>
            </div>
            {state.offline && (
              /* Layout swaps the whole app for OfflinePage while the heartbeat is reconnecting */
              <div className={styles.offline}>
                <button
                  type="button"
                  className={styles.offlineClose}
                  aria-label="Close"
                  onClick={() => dispatch({ type: 'setOffline', value: false })}
                >
                  <CloseIcon size={22} />
                </button>
                <div className={styles.offlineBody}>
                  <WifiIcon />
                  <span className={styles.offlineText}>
                    {LABELS.connecting}
                    <span className={styles.dot} aria-hidden="true">
                      .
                    </span>
                    <span className={styles.dot} aria-hidden="true">
                      .
                    </span>
                    <span className={styles.dot} aria-hidden="true">
                      .
                    </span>
                  </span>
                  <span className={styles.offlineDuration}>
                    <OutageTime />
                  </span>
                </div>
              </div>
            )}
          </KioskFrame>
        </FitFrame>

        {/* site world: the three attempts on one time line, the marker runs at the played speed */}
        <figure
          className={styles.timeline}
          aria-label={`Tries: ${shape.segments.map((s) => `${s.seconds} s`).join(', ')}; “Connecting” after ${shape.tick.seconds} s`}
        >
          <div className={styles.track} aria-hidden="true">
            {shape.segments.map((segment, i) => (
              <span
                key={i}
                className={styles.segment}
                style={{ flexGrow: segment.share }}
                data-state={
                  state.phase === 'idle'
                    ? undefined
                    : i + 1 < attempt || (state.phase === 'done' && i + 1 <= attempt)
                      ? 'past'
                      : i + 1 === attempt
                        ? 'now'
                        : undefined
                }
              >
                {/* the same words at every width: "Try 1" and its seconds, on one line or two (Demo.module.css) */}
                <span className={styles.segmentLabel}>
                  <span>Try {i + 1}</span>
                  <span>{segment.seconds} s</span>
                </span>
              </span>
            ))}
            <span className={styles.tick} style={{ left: `${shape.tick.share * 100}%` }}>
              <span className={styles.tickLabel}>Connecting · {shape.tick.seconds} s</span>
            </span>
            {/* a track-wide rail moves by its own width (transform only); the marker rides its left edge */}
            <div className={styles.railClip}>
              <div
                key={state.run}
                className={styles.rail}
                data-moving={state.phase === 'idle' ? undefined : ''}
                data-paused={(playing && !onScreen) || undefined}
                style={
                  {
                    '--run-ms': `${Math.round(playEndMs(state.kind, state.outcome) / SPEED)}ms`,
                    '--rail-to': `${(playEndMs(state.kind, state.outcome) / shape.totalMs) * 100}%`,
                  } as CSSProperties
                }
              >
                <span className={styles.marker} />
              </div>
            </div>
          </div>
          <figcaption className={styles.legend}>
            Real timings, played {SPEED}× faster. The green mark shows where the scan is.
          </figcaption>
        </figure>
      </div>
    </Demo>
  );
}

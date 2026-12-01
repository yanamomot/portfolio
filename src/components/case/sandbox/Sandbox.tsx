'use client';

import { useId, useReducer } from 'react';
import { Caption } from '@/components/ui/Caption';
import { Button } from '@/ui/Button';
import { SCAN_TONE } from '@/erp/model/scan';
import { STEP, WORKFLOWS, stepName } from '@/erp/model/steps';
import { sandbox as copy } from '@/content/case/sandbox';
import { initialSandbox, nextStep, sandboxReducer, type SandboxWorkflow } from '@/sandbox/model';
import { useRetryTimer } from './useRetryTimer';
import styles from './Sandbox.module.css';

const ROUTES: SandboxWorkflow[] = ['W1', 'W5', 'W00'];
const STATIONS = Object.values(STEP);

/**
 * "Walk a mattress through the shop floor": a schematic of the floor, not the real screen. The answers come from the
 * real scan rules and the waits from the real retry timings (src/erp/model).
 */
export function Sandbox() {
  const [s, dispatch] = useReducer(sandboxReducer, undefined, () => initialSandbox('W1'));
  const routeLabelId = useId();
  const toast = useRetryTimer(s.pending, () => dispatch({ type: 'settle' }));
  const route = WORKFLOWS[s.workflow];
  const next = nextStep(s);
  const shipped = next === null && s.scanned.length > 0;
  /* busy while a scan waits: buttons stay focusable (aria-disabled) so keyboard focus is not lost for the wait */
  const busy = s.pending !== null;

  const tone = s.pending ? 'pending' : s.last ? SCAN_TONE[s.last.title] : 'idle';
  const answerText = s.pending ? (toast ?? copy.scanning) : s.last ? s.last.title : copy.idle;

  return (
    <div className={styles.sandbox} data-ground="dark">
      <div className={styles.left}>
        <div className={styles.controls}>
          {/* a labelled radiogroup, not fieldset/legend: WebKit takes a legend out of the flex row and puts it above the chips */}
          <div className={styles.routeBlock}>
            <Caption id={routeLabelId}>{copy.routeLabel}</Caption>
            <div role="radiogroup" aria-labelledby={routeLabelId} className={styles.routes}>
              {ROUTES.map((w) => (
                <label key={w} className={styles.route} data-checked={s.workflow === w || undefined}>
                  <input
                    type="radio"
                    name="sandbox-route"
                    value={w}
                    checked={s.workflow === w}
                    disabled={!!s.pending}
                    onChange={() => dispatch({ type: 'setWorkflow', workflow: w })}
                  />
                  {copy.routes[w]}
                </label>
              ))}
            </div>
          </div>
          <label className={styles.network}>
            <input
              type="checkbox"
              checked={s.network === 'weak'}
              disabled={!!s.pending}
              onChange={(e) => dispatch({ type: 'setNetwork', network: e.target.checked ? 'weak' : 'good' })}
            />
            {copy.network}
          </label>
        </div>

        {/* the route's own stations: where the mattress is, not a column of buttons */}
        <ol className={styles.line} aria-label="Shop-floor stations">
          {route.map((step, i) => {
            const passed = s.scanned.includes(step);
            const here = s.pending?.step === step || (!s.pending && s.last?.step === step);
            const upcoming = !passed && step === next;
            return (
              <li key={step} className={styles.station} data-passed={passed || undefined} data-here={here || undefined} data-next={upcoming || undefined}>
                <span className={styles.order} aria-hidden="true">
                  {i + 1}
                </span>
                {stepName(step)}
                {passed ? <span className="visually-hidden"> (passed)</span> : null}
              </li>
            );
          })}
        </ol>
      </div>

      <div className={styles.side}>
        <p className={styles.answer} role="status" aria-live="polite" data-tone={tone}>
          {answerText}
          {s.last && !s.pending ? <span className={styles.where}>{stepName(s.last.step)}</span> : null}
        </p>
        <div className={styles.actions}>
          <Button variant="action" aria-disabled={busy || next === null || undefined} onClick={() => !busy && next !== null && dispatch({ type: 'scan', step: next })}>
            {copy.scanNext}
          </Button>
          <Button variant="glass" aria-disabled={busy || undefined} onClick={() => !busy && dispatch({ type: 'reset' })}>
            {copy.reset}
          </Button>
          <details className={styles.others}>
            <summary className={styles.othersSummary}>{copy.others}</summary>
            <ul className={styles.stations} aria-label="Any station">
              {STATIONS.map((step) => {
                const onRoute = route.includes(step);
                return (
                  <li key={step}>
                    <button type="button" className={styles.stationButton} aria-disabled={busy || undefined} onClick={() => !busy && dispatch({ type: 'scan', step })}>
                      {stepName(step)}
                      {!onRoute ? <span className="visually-hidden"> (not on this route)</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </details>
        </div>
        <div className={styles.shippedSlot}>{shipped && !s.pending ? <p className={styles.shipped}>{copy.shipped}</p> : null}</div>
      </div>
      <p className={styles.note}>
        {copy.caption}
        {s.network === 'weak' ? <> {copy.weakNote}</> : null}
      </p>
    </div>
  );
}

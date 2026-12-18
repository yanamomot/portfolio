import type { FC, ReactNode } from 'react';
import { STEPS, TRUCK_PLAN_NOTE } from '@/content/home';
import { HandNote } from '@/pen/HandNote';
import { Pen } from '@/pen/Pen';
import { strokes } from '@/pen/paths';
import styles from './Steps.module.css';

const LOOP = strokes.loop;
/** The note breaks after its comma at every width, so its two lines fit the narrowest column and it never shrinks. */
const TRUCK_PLAN_NOTE_WIDTH = 360;

if (STEPS.filter(({ marked }) => marked).length !== 1) throw new Error('Exactly one of the steps must be marked');

type StepsProps = {
  /** `full`: name and a line under it, four to a row. `line`: the names only, in one line. */
  variant: 'full' | 'line';
  /** The pen circles Truck plan and writes a note beside it (the home page's one pen action in this section). */
  marked?: boolean;
};

const Step: FC<Pick<(typeof STEPS)[number], 'name' | 'text'>> = ({ name, text }) => (
  <>
    <strong className={styles.name}>{name}</strong>
    <span className={styles.text}>{text}</span>
  </>
);

/** One step's content: the name only, the marked step with the pen's loop and note, or the name with its line. */
function stepContent(step: (typeof STEPS)[number], { variant, marked }: Required<StepsProps>): ReactNode {
  if (variant === 'line') return <strong className={styles.name}>{step.name}</strong>;
  if (!marked || !step.marked) return <Step {...step} />;
  return (
    <Pen as="div">
      <div className={styles.circled}>
        <Step {...step} />
        <svg className={styles.loop} viewBox={LOOP.viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d={LOOP.d} pathLength={1} data-pen-stroke="loop" />
        </svg>
      </div>
      <div className={styles.note} role="note">
        <HandNote text={TRUCK_PLAN_NOTE} maxWidth={TRUCK_PLAN_NOTE_WIDTH} />
      </div>
    </Pen>
  );
}

/** The eight steps of the factory app, in print. The arrows between them are drawn by CSS. */
export const Steps: FC<StepsProps> = ({ variant, marked = false }) => (
  <ol className={`${styles.root} ${styles[variant]}`}>
    {STEPS.map((step) => (
      <li key={step.name} className={styles.step}>
        {stepContent(step, { variant, marked })}
      </li>
    ))}
  </ol>
);

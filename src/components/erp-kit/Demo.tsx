'use client';

import { useCallback, useId, useRef, type ReactNode, type Ref } from 'react';
import { Button } from '@/components/ui/Button';
import { Disclosure } from '@/components/ui/Disclosure';
import { SameSize } from '@/components/ui/SameSize';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useFitReserve } from '@/components/tour/useFitReserve';
import styles from './Demo.module.css';

/** A demo's own switches wait behind this one disclosure, closed at rest. */
const CONTROLS_LABEL = 'Controls';

interface DemoAction {
  label: string;
  onClick(): void;
  disabled?: boolean;
  /**
   * Every other label the button takes in this demo ("Playing…", "Play again"): they are laid out invisibly in the
   * same cell, so the button keeps one width and height whichever label it shows.
   */
  labels?: readonly string[];
}

interface DemoProps {
  /** The real module name of the screen. */
  title: string;
  /**
   * The demo's landmark name, when the title is also another landmark's name (the Truck planner demo and the Truck
   * planner tour); otherwise the landmark is named by the title.
   */
  landmark?: string;
  /** The one primary action; absent while the screen's own control is the way forward (e.g. BACK ORDER). */
  action?: DemoAction;
  onReset(): void;
  /** What just happened, announced politely; empty before the first action. Shown: only an answer to the visitor's press. */
  result: string;
  /**
   * Announced politely but not shown: what happens by itself (progress during a play, a timer running out). The
   * screen shows it already; on the visible line it would move the page with no press.
   */
  status?: string;
  /**
   * Every answer this demo can show. The answer line reserves the room of the tallest at the current width (they are
   * laid out invisibly in its cell), so no answer moves what lies below; without it the line takes room only when it
   * has an answer.
   */
  results?: readonly string[];
  /**
   * The demo's own switches (site world). They wait in the shared "Controls" disclosure, closed at rest, so the demo
   * shows its frame and one button first; `controlsInline` leaves them in the row for a demo that
   * already sits inside a disclosure (one per card, never nested) and has one switch only.
   */
  options?: ReactNode;
  controlsInline?: boolean;
  /** The status chip beside the title: "DEMO DATA" by default; a diagram names its source instead. */
  chip?: string;
  /**
   * The demo's screen is a FitFrame that shares the viewport with the rest of the shell and the demo's own surroundings
   * (title bar, controls, a time line under the screen): `always` caps it by the height left in every window,
   * `landscape` only in a phone landscape. The room is measured (useFitReserve), never written down as a number; the
   * demo's stylesheet may lower the floor of the cap (`--fit-hmin`).
   */
  fitReserve?: 'always' | 'landscape';
  /** The shell's section, e.g. to bring the title bar back into view after an answer. */
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

/** Where the demo's controls are pinned and the screen is capped by the height that is left (Demo.module.css). */
const PHONE_LANDSCAPE = '(max-height: 500px) and (orientation: landscape)';

/** What covers the viewport's top over an element (the top bar): its own scroll margin clears exactly that. */
const marginOf = (el: HTMLElement) => parseFloat(getComputedStyle(el).scrollMarginTop) || 0;

/**
 * The shell every demo sits in: title bar
 * with the module name and a DEMO DATA chip, the ERP screen, one primary
 * action, a reset and an aria-live result line. Site world outside the screen.
 */
export function Demo({ title, landmark, action, onReset, result, results, status = '', options, controlsInline, chip = 'DEMO DATA', fitReserve, ref, children }: DemoProps) {
  const titleId = useId();
  const sectionRef = useRef<HTMLElement | null>(null);
  const landscape = useMediaQuery(PHONE_LANDSCAPE);
  const screenRef = useRef<HTMLDivElement>(null);
  useFitReserve(sectionRef, fitReserve === 'always' || (fitReserve === 'landscape' && landscape), {
    target: '[data-fit-frame]',
    /* the room above: the top bar over the section; in a phone landscape a press brings the screen itself under the
       bar (the title bar goes up under it), so the room is the bar over the screen less what stands above the screen */
    around: (box) => {
      const screen = screenRef.current;
      if (!landscape || !screen) return marginOf(box);
      return marginOf(screen) - (screen.getBoundingClientRect().top - box.getBoundingClientRect().top);
    },
  });
  const setSection = useCallback(
    (el: HTMLElement | null) => {
      sectionRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  const resultId = useId();
  /* after the press has been handled (it may change the row's height), the screen starts under the top bar (its
     scroll margin): it is capped to the room that is left above the pinned row, so screen and row both show */
  const bringIntoView = () => requestAnimationFrame(() => screenRef.current?.scrollIntoView({ block: 'start' }));
  return (
    <section ref={setSection} className={styles.demo} aria-label={landmark} aria-labelledby={landmark ? undefined : titleId}>
      <div className={styles.bar}>
        <span id={titleId} className={styles.title}>
          {title}
        </span>
        <span className={styles.chip}>{chip}</span>
      </div>
      <div ref={screenRef} className={styles.screen}>
        {children}
      </div>
      {/* a phone landscape: the row is pinned (a sticky layer over the page), and a press here brings the demo's screen
          and the row into view together */}
      <div className={styles.controls} onClickCapture={landscape ? bringIntoView : undefined}>
        <div className={styles.buttons}>
          {/* aria-disabled, not disabled: the button keeps focus when the press disables it (a play, a skip) */}
          {action && (
            <Button
              variant="primary"
              className={styles.action}
              onClick={action.onClick}
              disabled={action.disabled}
              describedBy={action.disabled ? resultId : undefined}
            >
              <SameSize alternatives={action.labels?.filter((label) => label !== action.label) ?? []}>{action.label}</SameSize>
            </Button>
          )}
          <Button variant="secondary" onClick={onReset}>
            Reset
          </Button>
        </div>
        {options && controlsInline ? <div className={styles.options}>{options}</div> : null}
        <SameSize as="div" ghostAs="p" ghostClassName={styles.result} alternatives={results ?? []} className={styles.answer} data-reserved={results ? '' : undefined}>
          <p id={resultId} className={styles.result} aria-live="polite" aria-atomic="true">
            {result}
          </p>
        </SameSize>
        <p className="visually-hidden" aria-live="polite" aria-atomic="true">
          {status}
        </p>
      </div>
      {/* outside the row that a phone landscape pins: the pinned row stays the action and Reset; Controls follows it */}
      {options && !controlsInline ? (
        <Disclosure label={CONTROLS_LABEL}>
          <div className={styles.options}>{options}</div>
        </Disclosure>
      ) : null}
    </section>
  );
}

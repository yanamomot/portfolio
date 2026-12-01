'use client';

import { Fragment, useCallback, type ReactNode, type RefCallback } from 'react';
import { useReveal } from '@/lib/useReveal';
import styles from './QuestionStage.module.css';

type Props = {
  tone: 'pine' | 'sage';
  /** `cite`: where the question came from, when it adds something (the PM set the policy); never a task number. */
  question: { label: string; text: string; cite?: string };
  /** The diagram, built from SketchRow / SketchSplit / SketchSub / SketchBox below. */
  sketch: ReactNode;
  shipped: { label: string; title: string; note: string };
};

/**
 * The Question → Sketch → Shipped canvas. On entry the question note shows first, then the sketch part by part
 * (90 ms apart), then what shipped (500 ms later), which then drifts slowly. The hidden start exists only under html.js
 * with motion allowed (QuestionStage.module.css): without scripts and under reduced motion the stage is complete.
 */
export function QuestionStage({ tone, question, sketch, shipped }: Props) {
  const { ref, shown } = useReveal();
  /* each part's place in the reading order sets its delay (--i); the shipped card counts after the last sketch part */
  const setRef = useCallback<RefCallback<HTMLDivElement>>(
    (el) => {
      if (el) el.querySelectorAll<HTMLElement>('[data-part]').forEach((p, n) => p.style.setProperty('--i', String(n)));
      return ref(el);
    },
    [ref],
  );
  return (
    <div ref={setRef} className={[styles.stage, styles[tone], shown && styles.in].filter(Boolean).join(' ')}>
      <div className={styles.note} data-part>
        <p className={styles.k}>{question.label}</p>
        <p className={styles.text}>{question.text}</p>
        {question.cite ? <small>{question.cite}</small> : null}
      </div>
      <div className={styles.sketch}>{sketch}</div>
      <div className={styles.shipped} data-part>
        <p className={styles.k}>{shipped.label}</p>
        <b>{shipped.title}</b>
        <span>{shipped.note}</span>
      </div>
    </div>
  );
}

/** One box of a sketch as data: `hot` is the answer (marigold), `off` the order that was dropped (struck through). */
type SketchBoxSpec = { text: string; hot?: boolean; off?: boolean };
/** A sketch is read top to bottom: a row of boxes joined by arrows, a yes / no split, or a small label. */
type SketchPart = { row: SketchBoxSpec[] } | { split: { sub: string; box: SketchBoxSpec }[] } | { sub: string };
export type SketchSpec = SketchPart[];

/** A sketch drawn from its data (Home's stages, the case decisions), part by part. */
export function Sketch({ parts }: { parts: SketchSpec }) {
  return parts.map((part, i) => {
    if ('row' in part)
      return (
        <SketchRow key={i}>
          {part.row.map((b) => (
            <SketchBox key={b.text} hot={b.hot} off={b.off}>
              {b.text}
            </SketchBox>
          ))}
        </SketchRow>
      );
    if ('split' in part)
      return (
        <SketchSplit key={i}>
          {part.split.map((s) => (
            <div key={s.sub}>
              <SketchSub>{s.sub}</SketchSub>
              <SketchBox hot={s.box.hot}>{s.box.text}</SketchBox>
            </div>
          ))}
        </SketchSplit>
      );
    return <SketchSub key={i}>{part.sub}</SketchSub>;
  });
}

/** One box of the sketch: `hot` marks the answer, `off` the order that was dropped. */
function SketchBox({ hot, off, children }: { hot?: boolean; off?: boolean; children: ReactNode }) {
  return (
    <span className={[styles.box, hot && styles.hot, off && styles.off].filter(Boolean).join(' ')} data-part>
      {children}
    </span>
  );
}

/** Boxes in reading order, joined by arrows. */
function SketchRow({ children }: { children: ReactNode[] }) {
  return (
    <div className={styles.row}>
      {children.map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <span className={styles.wire} data-part aria-hidden="true" />}
          {child}
        </Fragment>
      ))}
    </div>
  );
}

/** Two answers side by side (yes / no). */
function SketchSplit({ children }: { children: ReactNode }) {
  return <div className={styles.split}>{children}</div>;
}

/** A small label above a row or a branch ("yes", "before"). */
function SketchSub({ children }: { children: ReactNode }) {
  return (
    <span className={styles.sub} data-part>
      {children}
    </span>
  );
}

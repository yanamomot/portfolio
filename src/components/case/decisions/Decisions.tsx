import type { ReactNode } from 'react';
import { BigFigure } from '@/components/ui/BigFigure';
import { Card } from '@/components/ui/Card';
import { decisionLabels, decisions, type DecisionId } from '@/content/case/decisions';
import { Eyebrow } from '@/ui/Eyebrow';
import { QuestionStage, Sketch } from '@/ui/QuestionStage';
import { Deeper } from './Deeper';
import { DecisionDemo } from './demos';
import styles from './Decisions.module.css';

/**
 * Four decisions: the eyebrow says where you are («1 of 4: Network»), the story headline (H3),
 * «My call.» as the first line under it, the Question → Sketch → Shipped stage (pine for the first and third, sage for
 * the second and fourth), anything the page adds after a stage (`after`, the kiosk screen), then a card with Before,
 * Cost, the figure and «Deeper» with the detail and the demo.
 */
export function Decisions({ after = {} }: { after?: Partial<Record<DecisionId, ReactNode>> }) {
  return (
    <div className={styles.list}>
      {decisions.map((d, i) => (
        <article key={d.id} className={styles.decision} aria-labelledby={`decision-${d.id}`}>
          <Eyebrow>{`${i + 1} of ${decisions.length}: ${d.badge}`}</Eyebrow>
          <h3 id={`decision-${d.id}`} className={styles.headline}>
            {d.title}
          </h3>
          <p className={styles.call}>
            <b>{decisionLabels.decision}</b> {d.decision}
          </p>
          <div className={styles.stage}>
            <QuestionStage tone={i % 2 === 0 ? 'pine' : 'sage'} question={d.question} sketch={<Sketch parts={d.sketch} />} shipped={d.shipped} />
          </div>
          {after[d.id]}
          <Card className={styles.card}>
            <dl className={styles.text}>
              <div className={styles.pair}>
                <dt className={styles.label}>{decisionLabels.before}</dt>
                <dd className={styles.before}>{d.before}</dd>
              </div>
              <div className={styles.pair}>
                <dt className={styles.label}>{decisionLabels.cost}</dt>
                <dd className={styles.cost}>{d.cost}</dd>
              </div>
            </dl>
            <div className={styles.result}>
              <BigFigure id={d.figure} />
            </div>
            <div className={styles.more}>
              <Deeper label={decisionLabels.deeper} lazy={<DecisionDemo id={d.id} />}>
                <ul className={styles.deeper}>
                  {d.deeper.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {d.code ? (
                  <figure className={styles.code}>
                    <figcaption>{d.code.label}</figcaption>
                    <pre tabIndex={0}>
                      <code>{d.code.lines}</code>
                    </pre>
                  </figure>
                ) : null}
              </Deeper>
            </div>
          </Card>
        </article>
      ))}
    </div>
  );
}

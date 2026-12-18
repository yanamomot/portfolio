import type { FC } from 'react';
import { CAPTURE_HEIGHT, CASE_FACTS, CASE_HERO, DECIDED_TITLE, DECISIONS, GLANCE_TITLE } from '@/content/case';
import { CTO, CTO_CLOSING_LINE } from '@/content/testimonials';
import { H1_MOST_SECONDS, HandTitle } from '@/pen/HandTitle';
import { Plate } from '@/pen/Plate';
import { Underlined } from '@/pen/Underlined';
import { Closing } from './Closing';
import { Recommendation } from './Recommendation';
import { PrintTitle, Row } from './Row';
import { Steps } from './Steps';
import styles from './Case.module.css';

/** A screen is as wide as the grid, 1280 px at most: the window less the page's margins (SiteFrame.module.css). */
const PLATE_FRAMES = [
  { media: '(max-width: 39.99875em)', width: '100vw - 40px' },
  { media: '(max-width: 73.75em)', width: '100vw - 96px' },
  { width: 'min(1280px, 100vw - 160px)' },
] as const;

type Decision = (typeof DECISIONS)[number];

/** The decision's text; its `underline` phrase is written under by the pen. */
const DecisionText: FC<Pick<Decision, 'text' | 'underline'>> = ({ text, underline }) => {
  if (!underline) return <p>{text}</p>;
  const [before, after, ...rest] = text.split(underline);
  if (before === undefined || after === undefined || rest.length > 0) throw new Error(`"${underline}" is not once in the text`);
  return (
    <p>
      {before}
      <Underlined>{underline}</Underlined>
      {after}
    </p>
  );
};

/** A decision: its number and title in print, its text, and the screen under the text when there is one. */
const DecisionRow: FC<Decision> = ({ title, text, underline, screen }) => (
  <li className={screen ? `${styles.decision} ${styles.withScreen}` : styles.decision}>
    <Row
      as="h3"
      title={title}
      wide
      below={
        screen ? (
          <Plate
            src={screen.src}
            height={CAPTURE_HEIGHT}
            alt={screen.alt}
            crop={screen.crop}
            cropPhone={screen.cropPhone}
            marks={[{ at: screen.loop, note: screen.note }]}
            caption={screen.caption}
            frames={PLATE_FRAMES}
          />
        ) : undefined
      }
    >
      <DecisionText text={text} underline={underline} />
    </Row>
  </li>
);

/** The case: the hand writes the headline, then one thought at a time with air between them. */
export const Case: FC = () => (
  <>
    <header className={styles.hero}>
      <p className={styles.kind}>{CASE_HERO.kind}</p>
      <HandTitle as="h1" size="display" first text={CASE_HERO.title} most={H1_MOST_SECONDS} lines={CASE_HERO.lines} />
      <div className={styles.under}>
        <p className={styles.intro}>{CASE_HERO.intro}</p>
        <p className={styles.claim}>{CASE_HERO.claim}</p>
      </div>
      {/* the facts in columns, a quiet label above each value: one line of them ran together */}
      <dl className={styles.facts}>
        {CASE_FACTS.map(([label, value]) => (
          <div key={label} className={styles.fact}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>
    </header>

    <section className={styles.glance} aria-labelledby="glance">
      <div id="glance">
        <PrintTitle as="h2">{GLANCE_TITLE}</PrintTitle>
      </div>
      <Steps variant="full" />
    </section>

    <section className={styles.decided} aria-labelledby="decided">
      <HandTitle as="h2" id="decided" size="title" text={DECIDED_TITLE} />
      <ol className={styles.decisions}>
        {DECISIONS.map((decision) => (
          <DecisionRow key={decision.title} {...decision} />
        ))}
      </ol>
    </section>

    {/* layout only: the closing block inside is the named section */}
    <div className={styles.closing}>
      <div className={styles.quote}>
        <Recommendation author={CTO} text={CTO_CLOSING_LINE} size="lead" />
      </div>
      <div className={styles.write}>
        <Closing />
      </div>
    </div>
  </>
);

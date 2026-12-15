import type { FC } from 'react';
import { CAPTURE_HEIGHT, CASE_FACTS, CASE_HERO, DECIDED_TITLE, DECISIONS, GLANCE_TITLE } from '@/content/case';
import { CTO, CTO_CLOSING_LINE } from '@/content/testimonials';
import { H1_MOST_SECONDS, HandTitle } from '@/pen/HandTitle';
import { Plate } from '@/pen/Plate';
import { Underlined } from '@/pen/Underlined';
import { DotList } from '@/ui/Links';
import { Closing } from './Closing';
import { Recommendation } from './Recommendation';
import { PrintTitle, Row } from './Row';
import { Steps } from './Steps';
import styles from './Case.module.css';

/** A screen is as wide as the grid, 1280 px at most, less the page's margins. */
const PLATE_WIDTH = 'min(1280px, 100vw - 160px)';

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
            width={PLATE_WIDTH}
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
      <HandTitle as="h1" size="display" first text={CASE_HERO.title} most={H1_MOST_SECONDS} wide={CASE_HERO.wide} narrow={CASE_HERO.narrow} />
      <div className={styles.under}>
        <p className={styles.intro}>{CASE_HERO.intro}</p>
        <p className={styles.claim}>{CASE_HERO.claim}</p>
      </div>
      <p className={styles.facts}>
        <DotList
          items={CASE_FACTS.map(([label, value]) => (
            <span key={label}>
              <span className={styles.label}>{label}: </span>
              {value}
            </span>
          ))}
        />
      </p>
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

    {/* layout only: the «Write to me» block inside is the named section */}
    <div className={styles.closing}>
      <div className={styles.quote}>
        <Recommendation author={CTO} text={CTO_CLOSING_LINE} size="lead" />
      </div>
      <div className={styles.write}>
        <Closing second="cv" />
      </div>
    </div>
  </>
);

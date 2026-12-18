import type { FC } from 'react';
import { CONTACTS, PORTRAIT } from '@/content/common';
import { ABOUT_HERO, BEST_WORK, FACTS, FACTS_TITLE, HOW_I_GOT_HERE, OFF_WORK, QUESTIONS, QUESTIONS_TITLE, SAY } from '@/content/about';
import { CTO, CVO } from '@/content/testimonials';
import { H1_MOST_SECONDS, HandTitle } from '@/pen/HandTitle';
import { Picture } from '@/ui/Picture';
import { ArrowLink, CvLink, EmailLink } from '@/ui/Links';
import { Closing } from './Closing';
import { Facts } from './Facts';
import { Recommendation } from './Recommendation';
import { PrintTitle, Row, Rows } from './Row';
import styles from './About.module.css';

/** The About page: the portrait and the H1 on the first screen, then the blocks. The pen only writes the H1. */
export const About: FC = () => (
  <>
    <header className={styles.hero}>
      <div className={styles.portrait}>
        <Picture
          base={PORTRAIT.base}
          widths={PORTRAIT.widths}
          width={PORTRAIT.width}
          height={PORTRAIT.height}
          alt={PORTRAIT.alt}
          sizes="(min-width: 1440px) 300px, (min-width: 640px) 25vw, 62vw"
          className={styles.photo}
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <div className={styles.intro}>
        <HandTitle as="h1" size="title" first text={ABOUT_HERO.title} most={H1_MOST_SECONDS} lines={ABOUT_HERO.lines} />
        {ABOUT_HERO.paragraphs.map((text) => (
          <p key={text} className={styles.big}>
            {text}
          </p>
        ))}
        <p className={styles.action}>
          <EmailLink />
          <CvLink />
        </p>
      </div>
    </header>

    <div className={styles.section}>
      <Rows>
        <Row as="h2" title={BEST_WORK.title}>
          <p>{BEST_WORK.text}</p>
        </Row>
        <Row as="h2" title={HOW_I_GOT_HERE.title}>
          <p>{HOW_I_GOT_HERE.text}</p>
        </Row>
      </Rows>
    </div>

    <section className={styles.section} aria-labelledby="say">
      <div id="say" className={styles.heading}>
        <PrintTitle as="h2">{SAY.title}</PrintTitle>
      </div>
      <div className={styles.say}>
        <Recommendation author={CTO} text={CTO.text} />
        <Recommendation author={CVO} text={CVO.text} />
      </div>
      <p className={styles.linkedin}>
        <ArrowLink href={`${CONTACTS.linkedin}/details/recommendations/`}>{SAY.linkLabel}</ArrowLink>
      </p>
    </section>

    <section className={styles.section} aria-labelledby="facts">
      <div id="facts" className={styles.heading}>
        <PrintTitle as="h2">{FACTS_TITLE}</PrintTitle>
      </div>
      <Facts rows={FACTS} />
    </section>

    <section className={styles.section} aria-labelledby="questions">
      <div id="questions" className={styles.heading}>
        <PrintTitle as="h2">{QUESTIONS_TITLE}</PrintTitle>
      </div>
      <Rows>
        {QUESTIONS.map(({ question, answer }) => (
          <Row key={question} as="h3" title={question}>
            <p>{answer}</p>
          </Row>
        ))}
      </Rows>
    </section>

    <div className={styles.section}>
      <Row as="h2" title={OFF_WORK.title}>
        <p>{OFF_WORK.text}</p>
      </Row>
    </div>

    <div className={styles.closing}>
      <Closing />
    </div>
  </>
);

import type { FC } from 'react';
import { CLOSING_LINE, FACTORY, HERO, HOME_LABELS, HOW_I_WORK, HOW_I_WORK_TITLE, REPEATS, VOICE } from '@/content/home';
import { ROUTES } from '@/content/common';
import { CTO, CTO_STRENGTH_LINE, PEER } from '@/content/testimonials';
import { HandTitle } from '@/pen/HandTitle';
import { Underlined } from '@/pen/Underlined';
import { ArrowLink, CvLink, EmailLink } from '@/ui/Links';
import { Picture } from '@/ui/Picture';
import { Closing } from './Closing';
import { Recommendation } from './Recommendation';
import { PrintTitle, Row, Rows } from './Row';
import { Steps } from './Steps';
import styles from './Home.module.css';

/** The home headline is written a little quicker than the other pages' (H1_MOST_SECONDS). */
const HOME_H1_MOST_SECONDS = 1.4;

/** The home page: the hand writes the headline, print carries the rest, and the pen marks a few places. */
export const Home: FC = () => (
  <>
    <section className={styles.first} aria-label={HOME_LABELS.intro}>
      <HandTitle as="h1" size="display" first text={HERO.title} most={HOME_H1_MOST_SECONDS} wide={HERO.wide} narrow={HERO.narrow} />
      <div className={styles.under}>
        <p className={styles.lead}>{HERO.lead}</p>
        <div className={styles.quote}>
          <Recommendation author={CTO} text={CTO_STRENGTH_LINE} />
        </div>
        <div className={styles.contact}>
          <p className={styles.actions}>
            <EmailLink />
            <CvLink />
          </p>
          <p className={styles.status}>{HERO.status}</p>
        </div>
      </div>
    </section>

    <section className={styles.how} aria-labelledby="how">
      <HandTitle as="h2" id="how" size="title" text={HOW_I_WORK_TITLE} />
      <Rows>
        {HOW_I_WORK.map(({ title, before, result, after }) => (
          <Row key={title} as="h3" title={title}>
            <p>
              {before}
              <Underlined>{result}</Underlined>
              {after}
            </p>
          </Row>
        ))}
      </Rows>
    </section>

    <section className={styles.erp} aria-labelledby="erp">
      <div className={styles.erpHead}>
        <div id="erp">
          <PrintTitle as="h2">{FACTORY.title}</PrintTitle>
        </div>
        <p className={styles.big}>{FACTORY.lead}</p>
      </div>
      <Steps variant="full" marked />
      <p className={styles.after}>
        <ArrowLink href={ROUTES.case}>{FACTORY.linkLabel}</ArrowLink>
      </p>
    </section>

    <section aria-label={HOME_LABELS.projects}>
      <Row as="h2" title={REPEATS.title}>
        <p>{REPEATS.text}</p>
        <p>
          <ArrowLink href={ROUTES.work}>{REPEATS.linkLabel}</ArrowLink>
        </p>
      </Row>
    </section>

    <section className={styles.voice} aria-label={HOME_LABELS.voice}>
      <div className={styles.portrait}>
        <Picture
          base="/about/portrait"
          widths={[320, 480, 614]}
          width={614}
          height={768}
          alt={VOICE.portraitAlt}
          sizes="(min-width: 640px) 200px, 62vw"
          className={styles.photo}
        />
      </div>
      <div className={styles.voiceText}>
        <Recommendation author={PEER} text={PEER.text} size="lead" />
        <p className={styles.body}>{VOICE.text}</p>
        <p className={styles.body}>
          <ArrowLink href={ROUTES.about}>{VOICE.linkLabel}</ArrowLink>
        </p>
      </div>
    </section>

    <div className={styles.closing}>
      <Closing line={CLOSING_LINE} second="book" profiles />
    </div>
  </>
);

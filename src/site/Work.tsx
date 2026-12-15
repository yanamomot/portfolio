import type { FC } from 'react';
import { ROUTES } from '@/content/common';
import { DESIGN_SYSTEM, EARLIER_SITES, FACTORY_PROJECT, TEXTILE_CONTACT, WORK_HERO } from '@/content/work';
import { HandNote } from '@/pen/HandNote';
import { H1_MOST_SECONDS, HandTitle } from '@/pen/HandTitle';
import { Pen } from '@/pen/Pen';
import { Underlined } from '@/pen/Underlined';
import { ArrowLink, EmailLink } from '@/ui/Links';
import { Row, Rows } from './Row';
import { Steps } from './Steps';
import styles from './Work.module.css';

/** The Work page: one app in depth, then the projects around it. The pen writes the H1 and underlines one number. */
export const Work: FC = () => (
  <>
    <header className={styles.hero}>
      <HandTitle as="h1" size="display" first text={WORK_HERO.title} most={H1_MOST_SECONDS} />
      <p className={styles.lead}>{WORK_HERO.lead}</p>
    </header>

    <div className={styles.projects}>
      <Rows>
        <Row as="h2" title={FACTORY_PROJECT.title}>
          <p>{FACTORY_PROJECT.text}</p>
          <Steps variant="line" />
          <p className={styles.meta}>{FACTORY_PROJECT.meta}</p>
          <p>
            <ArrowLink href={ROUTES.case}>{FACTORY_PROJECT.linkLabel}</ArrowLink>
          </p>
        </Row>

        {/* the underline and the note are one gesture: the row is their pen root */}
        <Pen as="div">
          <Row as="h2" title={DESIGN_SYSTEM.title} aside={<HandNote text={DESIGN_SYSTEM.note} size="lg" />}>
            <p>
              {DESIGN_SYSTEM.before}
              <span className={styles.figure}>
                <Underlined>{DESIGN_SYSTEM.figure}</Underlined>
              </span>
              {DESIGN_SYSTEM.after}
            </p>
          </Row>
        </Pen>

        <Row as="h2" title={TEXTILE_CONTACT.title}>
          <p>{TEXTILE_CONTACT.text}</p>
          <p className={styles.meta}>
            {TEXTILE_CONTACT.meta}
            <ArrowLink href={TEXTILE_CONTACT.href}>{TEXTILE_CONTACT.linkLabel}</ArrowLink>
          </p>
        </Row>

        <Row as="h2" title={EARLIER_SITES.title}>
          <p>{EARLIER_SITES.text}</p>
        </Row>
      </Rows>
    </div>

    <p className={styles.end}>
      <EmailLink />
    </p>
  </>
);

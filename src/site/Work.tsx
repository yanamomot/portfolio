import type { FC, ReactNode } from 'react';
import { PERIOD_LABEL, ROUTES } from '@/content/common';
import { DESIGN_SYSTEM, FACTORY_PROJECT, OTHER_PROJECTS, TEXTILE_CONTACT, WORK_HERO } from '@/content/work';
import { H1_MOST_SECONDS, HandTitle } from '@/pen/HandTitle';
import { Underlined } from '@/pen/Underlined';
import { ArrowLink, TextLink } from '@/ui/Links';
import { Closing } from './Closing';
import { Row, Rows } from './Row';
import { Steps } from './Steps';
import styles from './Work.module.css';

/** The text with each named site turned into a link to it; a name missing from the text is an error in the content. */
const withLinks = (text: string, links: readonly (readonly [name: string, href: string])[]): ReactNode[] => {
  const parts: ReactNode[] = [];
  let rest = text;
  for (const [name, href] of links) {
    const at = rest.indexOf(name);
    if (at < 0) throw new Error(`withLinks: "${name}" is not in the text`);
    parts.push(
      rest.slice(0, at),
      <TextLink key={href} href={href}>
        {name}
      </TextLink>,
    );
    rest = rest.slice(at + name.length);
  }
  return [...parts, rest];
};

/** Facts as on the case: each a quiet label above its value, side by side; `onGrid` lays them on the page's 12 columns, as the case's. */
const Details: FC<{ items: readonly (readonly [label: string, value: string])[]; onGrid?: boolean }> = ({ items, onGrid = false }) => (
  <dl className={onGrid ? styles.facts : styles.details}>
    {items.map(([label, value]) => (
      <div key={label} className={onGrid ? styles.fact : undefined}>
        <dt className={styles.label}>{label}</dt>
        <dd className={styles.value}>{value}</dd>
      </div>
    ))}
  </dl>
);

/** A project's dates. */
const Period: FC<{ value: string }> = ({ value }) => <Details items={[[PERIOD_LABEL, value]]} />;

/** The Work page: one app in depth, then the projects around it. The pen writes the H1 and underlines one number. */
export const Work: FC = () => (
  <>
    <header className={styles.hero}>
      <HandTitle as="h1" size="display" first text={WORK_HERO.title} most={H1_MOST_SECONDS} />
      <p className={styles.lead}>{WORK_HERO.lead}</p>
      <Details items={WORK_HERO.facts} onGrid />
    </header>

    <div className={styles.projects}>
      <Rows>
        <Row as="h2" title={FACTORY_PROJECT.title}>
          <p>{FACTORY_PROJECT.text}</p>
          <Steps variant="line" />
          <Period value={FACTORY_PROJECT.period} />
          <p>
            <ArrowLink href={ROUTES.case}>{FACTORY_PROJECT.linkLabel}</ArrowLink>
          </p>
        </Row>

        <Row as="h2" title={DESIGN_SYSTEM.title}>
          <p>
            {DESIGN_SYSTEM.before}
            <Underlined>{DESIGN_SYSTEM.result}</Underlined>
            {DESIGN_SYSTEM.after}
          </p>
        </Row>

        <Row as="h2" title={TEXTILE_CONTACT.title}>
          <p>{TEXTILE_CONTACT.text}</p>
          <Period value={TEXTILE_CONTACT.period} />
          <p>
            <ArrowLink href={TEXTILE_CONTACT.href}>{TEXTILE_CONTACT.linkLabel}</ArrowLink>
          </p>
        </Row>

        <Row as="h2" title={OTHER_PROJECTS.title}>
          <p>{withLinks(OTHER_PROJECTS.text, OTHER_PROJECTS.links)}</p>
          <Period value={OTHER_PROJECTS.period} />
        </Row>
      </Rows>
    </div>

    <div className={styles.closing}>
      <Closing />
    </div>
  </>
);

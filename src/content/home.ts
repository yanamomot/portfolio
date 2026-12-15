/* The home page's words, verbatim from 03/home.md; title and description from 03/contact-meta.md. */
import type { OgText } from '@/og/ogImage';
import { DESIGN_SYSTEM_HOURS, FACTORY_APP, FOUR_MORE_PROJECTS, MATTRESSES_PER_DAY, ROLE_WITH_STACK } from './common';

export const HOME_META = {
  title: `Yana Momot, ${ROLE_WITH_STACK}`,
  description:
    `I find what a new feature will break before anyone builds it. Two years leading the frontend of the ${FACTORY_APP}. Moving to Finland.`,
  og: { byline: `${ROLE_WITH_STACK}, moving to Finland`, title: 'I find what a new feature will break before anyone builds it.', subtitle: `Two years leading the frontend of the ${FACTORY_APP}.` } satisfies OgText,
} as const;

export const HERO = {
  title: 'I find what a new feature will break before anyone builds it.',
  wide: ['I find what a new feature', 'will break before anyone builds it.'],
  narrow: ['I find what', 'a new feature', 'will break before', 'anyone builds it.'],
  lead: `For two years I led the React and TypeScript frontend of the ${FACTORY_APP}, from its first line of code.`,
  status: 'Moving to Finland. I can start once my residence permit is ready.',
} as const;

/** A point's text with the result the pen underlines: `before`, the result, `after`. */
export const HOW_I_WORK = [
  {
    title: 'I ask the awkward question before the code.',
    before:
      'Before a feature is built, I check the plan against the real data and look for the case nobody described. Found then, it costs a question; found after release, it costs a rework. In the factory app, one such question meant an order already in production ',
    result: 'can no longer be changed by mistake',
    after: '.',
  },
  {
    title: 'I build the parts everyone else builds with.',
    before: 'I start with the parts every screen will need: tables, forms, dialogs. Within two years ',
    result: 'most new screens',
    after: ' in the app were put together from them.',
  },
  {
    title: 'A business rule lives in one place.',
    before:
      'When the factory moved to a new twelve-step production flow, I took the step numbers out of the individual screens and put them into one shared definition. Every route a mattress can take through the factory is covered by automated tests, so the next change to the steps is made in one place and ',
    result: 'checked everywhere',
    after: '.',
  },
] as const;

export const FACTORY = {
  title: `The ${FACTORY_APP}`,
  lead: `Orders, production, the shop floor and shipping, in one app used by the office and the workers. About ${MATTRESSES_PER_DAY} go through it.`,
  linkLabel: 'See what I decided, and why',
} as const;

/** `marked`: the step the pen circles on the home page (exactly one, Steps.tsx checks). */
type Step = { name: string; text: string; marked?: true };

/** The eight steps of the factory app. */
export const STEPS: readonly Step[] = [
  { name: 'Order', text: 'the office takes it' },
  { name: 'Recipe', text: 'what the mattress is made of' },
  { name: 'Truck plan', text: 'which truck it leaves on', marked: true },
  { name: 'Label', text: 'a barcode for every mattress' },
  { name: 'Shop floor', text: 'scanned at every step of the build' },
  { name: 'Loading', text: 'scanned onto the truck' },
  { name: 'Documents', text: 'signed by the driver' },
  { name: 'Reports', text: 'production and workers’ pay' },
];

/** The pen's note beside the step it circles (03/contact-meta.md, the pen's notes). */
export const TRUCK_PLAN_NOTE = "looks simple. it isn't.";

export const REPEATS = {
  title: 'The same way of working, on other projects',
  text: `The shared screen parts and rules I set up for the factory app took ${DESIGN_SYSTEM_HOURS} hours. I wrote down how I did it, and ${FOUR_MORE_PROJECTS} got theirs in a few hours each.`,
  linkLabel: 'All work',
} as const;

export const VOICE = {
  portraitAlt: 'Yana Momot',
  text: 'How I work, how I got here, and why Finland.',
  linkLabel: 'More about me',
} as const;

/** The labels of the home page's sections that have no heading of their own. */
export const HOME_LABELS = { intro: 'Introduction', projects: 'Other projects', voice: 'Recommendation' } as const;

export const HOW_I_WORK_TITLE = 'How I work';

export const CLOSING_LINE = 'One email is enough to start.';

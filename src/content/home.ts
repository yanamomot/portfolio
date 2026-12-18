/* The home page's words, approved by Yana (CLAUDE.md). */
import type { OgText } from '@/og/ogImage';
import { BRAND, FACTORY_APP, MATTRESSES_PER_DAY, PERMIT, ROLE_WITH_STACK } from './common';

export const HOME_META = {
  title: `${BRAND}, ${ROLE_WITH_STACK}`,
  description: `I turn complex business rules into apps people use every day. I owned the frontend of a ${FACTORY_APP} from the first commit. Moving to Finland.`,
  og: { byline: `${ROLE_WITH_STACK}, moving to Finland`, title: 'I turn complex business rules into apps people use every day', subtitle: `I owned the frontend of a ${FACTORY_APP}, from the first commit.` } satisfies OgText,
} as const;

export const HERO = {
  title: 'I turn complex business rules into apps people use every day',
  /** The lines the hand writes, widest first: the title shows the first that fits its column (HandTitle). */
  lines: [
    ['I turn complex business rules', 'into apps people use every day'],
    ['I turn complex', 'business rules into apps', 'people use every day'],
    ['I turn complex', 'business rules', 'into apps people', 'use every day'],
  ],
  lead: 'From the first commit, I owned the React and TypeScript frontend of a mattress factory’s ERP. For two years its production rules kept changing, and the frontend never needed a rewrite.',
  status: `Moving from Ukraine to Finland, ready to start once my ${PERMIT} is granted.`,
} as const;

/** A point's text with the result the pen underlines: `before`, the result, `after`. */
export const HOW_I_WORK = [
  {
    title: 'Understand the business before the code.',
    before: 'On the order editor, ',
    result: '11 of my 14 questions',
    after: ' changed the specification. One of them made sure the recipe of an order already in production can’t be changed by mistake. Found before the code, a gap costs a question. Found after release, it costs a rework.',
  },
  {
    title: 'Build the parts everyone else builds with.',
    before: 'I wrote the shared code ',
    result: 'every screen',
    after: ' in the app is built on, including its tables, forms, dialogs and data stores. The team puts new screens together from it instead of starting from scratch, because it was built to scale.',
  },
  {
    title: 'Keep each business rule in one place.',
    before: 'A change to the factory’s production steps is now made once and ',
    result: 'checked everywhere',
    after: ' by automated tests. When the factory switched to a new twelve-step flow, my refactor moved the steps out of each screen and into one shared definition.',
  },
  {
    title: 'Bring AI into how the team works.',
    before: 'On each of ',
    result: 'five projects',
    after: ', developers and AI agents build from one design system. A Claude Code skill I wrote sets it up, and screens built by AI use the parts everyone else uses.',
  },
] as const;

export const FACTORY = {
  title: 'My main project, a mattress factory’s ERP',
  lead: `My screens replaced the factory’s old desktop software without stopping production, and today about ${MATTRESSES_PER_DAY} go through it.`,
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

/** The pen's note beside the step it circles. */
export const TRUCK_PLAN_NOTE = 'all planners, one live plan';

export const REPEATS = {
  title: 'Other projects',
  text: 'For a Ukrainian fabric chain, I got the price and stock of 40,000+ products shown in Google search, where buyers see them before they click. A guest-post marketplace stopped charging its customers twice after I fixed its double payments.',
  linkLabel: 'All work',
} as const;

export const VOICE = {
  text: 'How I got here, what the people who managed me say, and why Finland.',
  linkLabel: 'More about me',
} as const;

/** The labels of the home page's sections that have no heading of their own. */
export const HOME_LABELS = { intro: 'Introduction', projects: 'Other projects', voice: 'Recommendation' } as const;

export const HOW_I_WORK_TITLE = 'How I work';


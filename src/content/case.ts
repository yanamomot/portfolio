/* The case's words, approved by Yana (CLAUDE.md). */
import type { OgText } from '@/og/ogImage';
import type { Crop } from '@/pen/Plate';
import { FACTORY_APP, MATTRESSES_PER_DAY, PERIOD_LABEL, ROLE, ROLE_WITH_STACK, STACK, WORK_PERIOD, pageTitle } from './common';

export const CASE_META = {
  title: pageTitle(`${FACTORY_APP.charAt(0).toUpperCase()}${FACTORY_APP.slice(1)} case study`),
  description:
    'How I owned the frontend of a mattress factory’s ERP for two years, and the decisions that let it handle changing production rules without a rewrite.',
  og: { byline: `${ROLE_WITH_STACK} · Case study`, title: 'Two years of changing production rules, no frontend rewrite', subtitle: `The frontend of a ${FACTORY_APP}, from the first commit.` } satisfies OgText,
  /** When the case was first published and last changed, for the structured data: move `modified` whenever its text changes. */
  published: '2026-12-18',
  modified: '2026-12-18',
} as const;

export const CASE_HERO = {
  kind: 'Case study',
  title: 'I owned the frontend of a factory ERP',
  /** The lines the hand writes, widest first: the title shows the first that fits its column (HandTitle). */
  lines: [
    ['I owned the frontend', 'of a factory ERP'],
    ['I owned', 'the frontend of', 'a factory ERP'],
    ['I owned the', 'frontend of', 'a factory ERP'],
  ],
  intro:
    'The factory moved from old desktop software to a web app without stopping production, and today office staff, planners, floor workers and loaders all work in it. From the first commit I chose the technologies, set up how the frontend is organized, and was responsible for releases and frontend quality.',
  claim: 'The frontend handled two years of changing production rules without a rewrite.',
} as const;

export const CASE_FACTS = [
  ['Role', ROLE],
  [PERIOD_LABEL, WORK_PERIOD],
  ['Users', 'Office staff, planners, floor workers and loaders'],
  ['Scale', `About ${MATTRESSES_PER_DAY}`],
  ['Stack', STACK.join(', ')],
] as const;

export const GLANCE_TITLE = 'The app at a glance';
export const DECIDED_TITLE = 'What I decided';

/** A real screen under a decision: the capture, its crops and the loop, all in the pixels of the 1920 px wide capture (1920 × 1200). */
type Screen = {
  src: string;
  alt: string;
  caption: string;
  crop: Crop;
  cropPhone: Crop;
  /** What the pen circles. */
  loop: Crop;
  /** Her note above the loop; the loop stays without words when absent. */
  note?: string;
};

export const CAPTURE_HEIGHT = 1200;

type Decision = {
  title: string;
  text: string;
  /** A phrase of `text` the pen underlines. */
  underline?: string;
  screen?: Screen;
};

export const DECISIONS: readonly Decision[] = [
  {
    title: '1. My questions changed the specification',
    text: 'Once an order is in production its recipe is fixed, and once it has shipped it can no longer be edited. Those rules came out of my questions on the order editor’s specification, and 11 of my 14 questions changed it. The one that mattered most was what may still change in an order once the factory has started making it.',
    underline: '11 of my 14 questions',
  },
  {
    title: '2. The day’s shipping is planned live in the truck planner I built',
    text: 'Planners drag the day’s orders onto trucks, and they all work on one plan. I shaped how the planner and the server talk to each other. In design sessions with the backend team I defined the data structure and how the screens exchange it with the server, down to who holds the plan at any moment. Together we designed the real-time exchange over WebSockets, with plan locking. One planner edits the plan while the others see each change as it happens, so nobody overwrites anyone else’s work. On the screen, I put the planner’s rules into one central place. Every drag obeys one logic, and a new rule is added once. Later planner features were built on it. Each drag follows many rules, and one of them stops an order from landing on a truck in another currency. Several orders of one customer can move together, but orders of different customers cannot.',
    screen: {
      src: '/work/planner',
      alt: 'The truck planner, with the day’s orders in a list on the left, the trucks as columns already loaded with orders in different statuses, and the START SESSION button above them.',
      caption: 'Truck planner, real screen, demo data.',
      // under the app's menu: the button, the order list and the first trucks
      crop: { x: 0, y: 50, w: 1620, h: 608 },
      cropPhone: { x: 296, y: 50, w: 660, h: 440 },
      // the START SESSION button, which takes the plan
      loop: { x: 330, y: 65, w: 170, h: 36 },
    },
  },
  {
    title: '3. Old orders keep the recipe they were built from',
    text: 'The factory can change a recipe at any time, even after mattresses have been made from it. I built the recipe editor as a versioned bill of materials, a tree of layers and materials where a layer can hold other layers. The whole tree can be changed live. A change is always a new version, and a draft cannot be picked until it is published. One recipe has many versions and sizes. Every rule the factory added later became part of the same logic.',
    screen: {
      src: '/work/recipes',
      alt: 'The recipe editor, with sizes along the top, a tree of layers, sublayers and materials, and the version list open, showing V2 published and V1 archived.',
      caption: 'Recipe editor, real screen, demo data.',
      crop: { x: 146, y: 68, w: 1704, h: 640 },
      cropPhone: { x: 1260, y: 68, w: 660, h: 440 },
      // the version field («V2 – 2026-10-20 (PUBLISHED)»), narrow enough to pass between the VERSION label and the eye buttons
      loop: { x: 1500, y: 136, w: 236, h: 38 },
      note: 'the factory builds from this one',
    },
  },
  {
    title: '4. A new rule covers the old data too',
    text: 'A mixed mattress model can no longer reach an order, including the models saved before the rule existed. A model must not mix currencies, production flows or product categories, and older models already did. I made every screen that uses a model recognize a mixed model and stop it there, in recipes as well as in new orders. A tool I built moves each item of an old mixed model to the model and size it belongs to. The check caught mixed models that were still in use.',
  },
  {
    title: '5. Weak Wi-Fi no longer loses scans',
    text: 'Workers scan every mattress, and the factory Wi-Fi is weak in places. The worst case is not a failed scan but one the worker believes went through. To prevent it, a scan tries up to three times on its own and shows which try is running. An expired login tells the worker the last scan was not saved. Workers stopped seeing errors they couldn’t explain.',
    screen: {
      src: '/work/scan',
      alt: 'The scan screen a worker uses, with the barcode just scanned on the left, empty item fields, and a red message at the top right saying the second attempt is in progress.',
      caption: 'Scan screen on the shop floor, real screen, demo data.',
      crop: { x: 0, y: 17, w: 1920, h: 721 },
      cropPhone: { x: 1260, y: 17, w: 660, h: 440 },
      // the red «Second attempt in progress» message (the second toast; «Connecting» is above it)
      loop: { x: 1512, y: 73, w: 350, h: 40 },
    },
  },
  {
    title: '6. Code that breaks the rules never reaches testing',
    text: `I was responsible for releases and frontend quality from the start. The app won’t build if code breaks the team’s coding rules, even with a single warning. After that, fewer tasks came back from testing, code reviews had fewer remarks, and the same rules held for everyone.`,
  },
];

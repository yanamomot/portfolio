/* The case's words, verbatim from 03/case-1-flow.md and 03/case-2-decisions.md; title and description from 03/contact-meta.md. */
import type { OgText } from '@/og/ogImage';
import type { Crop } from '@/pen/Plate';
import { DESIGN_SYSTEM_HOURS, FACTORY_APP, FOUR_MORE_PROJECTS, MATTRESSES_PER_DAY, REPEAT_HOURS, ROLE, ROLE_WITH_STACK, STACK, WORK_PERIOD } from './common';

export const CASE_META = {
  title: `The ${FACTORY_APP} – Yana Momot`,
  description:
    'How I led the frontend of a factory’s web app for two years, and the decisions that kept it working while the factory changed its rules.',
  og: { byline: `${ROLE_WITH_STACK} · Case study`, title: 'The factory kept changing its rules. The app kept up.', subtitle: `For two years I led the frontend of the ${FACTORY_APP}, from its first line of code.` } satisfies OgText,
} as const;

export const CASE_HERO = {
  kind: 'Case study',
  title: `The ${FACTORY_APP}`,
  wide: ['The web app a mattress', 'factory runs on'],
  narrow: ['The web app', 'a mattress factory', 'runs on'],
  intro:
    'The factory moved from old desktop software to a web app without stopping production. I chose the technologies, set up how the frontend is organised and led it from the first line of code. Today the whole factory works in it, from the managers who plan the trucks to the workers who scan every mattress.',
  claim: 'For two years the factory kept changing its rules, and the app kept up without being rebuilt.',
} as const;

export const CASE_FACTS = [
  ['Role', ROLE],
  ['When', WORK_PERIOD],
  ['Used by', `the office and the shop floor, about ${MATTRESSES_PER_DAY}`],
  ['Built with', STACK.join(', ')],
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
    title: '1. My questions changed the plans.',
    text: 'Almost every planning session for this app ended with the plan changed by something I asked. For the order editor, I asked what may still change in an order once the factory has started making it. The answer became a set of rules: once an order is in production its recipe is fixed, and once it has shipped it can no longer be edited.',
    underline: 'what may still change',
  },
  {
    title: '2. One set of rules behind every drag.',
    text: 'Planners drag the day’s orders onto trucks, and that one gesture carries many rules. An order cannot land on a truck in another currency. Several orders of one customer can move together; orders of different customers cannot. Ctrl and Shift pick several at once. And only one planner holds the plan while the others watch it change live. Some of these rules sit on the server, some on the screen. I put the screen’s rules into one central place, so every drag obeys the same logic, a new rule is added in one place, and later planner features were built on it.',
    screen: {
      src: '/work/planner',
      alt: 'The truck planner: the day’s orders in a list on the left, the trucks as columns already loaded with orders in different statuses, and the START SESSION button above them.',
      caption: 'Truck planner, real screen, demo data.',
      // under the app's menu: the button, the order list and the first trucks
      crop: { x: 0, y: 56, w: 1604, h: 400 },
      cropPhone: { x: 340, y: 56, w: 600, h: 400 },
      // the START SESSION button, which takes the plan
      loop: { x: 364, y: 71, w: 184, h: 41 },
    },
  },
  {
    title: '3. The recipe changes, the old orders don’t.',
    text: 'Every mattress model has a recipe: a tree of layers and materials, where a layer can hold other layers. One recipe has many versions and sizes, and the factory kept changing what a recipe may contain. I built one editor where the whole tree can be changed live, and each new rule became part of the same logic. A change is always a new version, and a draft cannot be picked until it is published, so orders already in production, even mattresses already made, keep the recipe they were built from.',
    screen: {
      src: '/work/recipes',
      alt: 'The recipe editor: sizes along the top, a tree of layers, sublayers and materials, and the version list open, showing V2 published and V1 archived.',
      caption: 'Recipe editor, real screen, demo data.',
      crop: { x: 160, y: 60, w: 1760, h: 1110 },
      cropPhone: { x: 1260, y: 120, w: 660, h: 440 },
      // the version field («V2 – 2026-10-20 (PUBLISHED)»), narrow enough to pass between the VERSION label and the eye buttons
      loop: { x: 1472, y: 151, w: 256, h: 38 },
      note: 'the factory builds from this one',
    },
  },
  {
    title: '4. A new rule has to cover the old data too.',
    text: 'A mattress model must not mix currencies, production flows or product categories. Models saved before that rule could already mix them, so the rule alone protected only new ones. I made every screen that uses a model, from building a recipe to picking a mattress for a new order, recognise a mixed model and stop it there. For the models already mixed, I built a tool that moves each item to the model and size it belongs to.',
  },
  {
    title: '5. Weak Wi-Fi does not stop the shop floor.',
    text: 'Workers scan every mattress, and the factory Wi-Fi is weak in places. The worst case is not a failed scan but one the worker believes went through. So a scan tries up to three times on its own and shows which try is running, and an expired login tells the worker the last scan was not saved. Each screen also loads only what it needs, which cut what the app downloads before it opens from about 4 MB to 0.8 MB.',
    screen: {
      src: '/work/scan',
      alt: 'The scan screen a worker uses: the barcode just scanned on the left, empty item fields, and a red message at the top right saying the second attempt is in progress.',
      caption: 'Scan screen on the shop floor, real screen, demo data.',
      crop: { x: 0, y: 0, w: 1920, h: 820 },
      cropPhone: { x: 1240, y: 0, w: 680, h: 440 },
      // the red «Second attempt in progress» message (the second toast; «Connecting» is above it)
      loop: { x: 1512, y: 73, w: 350, h: 40 },
    },
  },
  {
    title: '6. The next screen starts from what I built.',
    text: `The parts every screen uses came first, and the rules that keep them clean came with them. The app won’t build if code breaks the team’s coding rules, even with a single warning, and one of those rules keeps stray colours out of the dark theme, so the parts stay clean as more people build on them. The design system for this app took ${DESIGN_SYSTEM_HOURS} hours; written down as a method, it took ${REPEAT_HOURS} hours on each of ${FOUR_MORE_PROJECTS}.`,
  },
];

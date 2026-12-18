/* The Work page's words, approved by Yana (CLAUDE.md). */
import { JOB_PERIOD, PERIOD_LABEL, ROLE, WORK_PERIOD, pageTitle } from './common';

export const WORK_META = {
  title: pageTitle('Work'),
  description: 'I owned the frontend of a mattress factory’s ERP from the first commit and wrote a Claude Code skill used on five projects.',
} as const;

export const WORK_HERO = {
  title: 'Work',
  /** The whole job, as the CV heads it, in the case's facts: every project below falls inside these dates. */
  facts: [
    ['Role', ROLE],
    ['Company', 'AltSolution'],
    [PERIOD_LABEL, JOB_PERIOD],
  ],
  lead: 'I owned the frontend of a mattress factory’s ERP from the first commit and wrote a Claude Code skill used on five projects. Before and alongside it came three more projects, for a fabric store, a marketplace and an esports platform.',
} as const;

export const FACTORY_PROJECT = {
  title: 'My main project, a mattress factory’s ERP',
  text: 'Office staff, planners, floor workers and loaders run the factory in it every day. I chose the stack, set up the architecture and was responsible for releases. My screens cover orders, production, truck planning, the shop floor and shipping. The frontend handled two years of changing production rules without a rewrite.',
  /** The dates as the CV gives them. */
  period: WORK_PERIOD,
  linkLabel: 'Read the case study',
} as const;

/** The text with the phrase the pen underlines: `before`, the result, `after`. */
export const DESIGN_SYSTEM = {
  title: 'People and AI on one design system',
  before: 'A Claude Code skill I built gave ',
  result: 'each of five projects',
  after:
    ' a design system that developers and AI agents both follow, so every screen is built from the same parts. It documents any web app’s UI, on any stack, and keeps the documentation in sync with the code. A new project starts with a finished design system. The factory app’s design system has a page that shows all its parts and automatic screenshots that check each one against the real screens, in light and dark mode. Going through the parts one by one finds what nobody noticed. On one project it found a cart that crashed every time it opened.',
} as const;

export const TEXTILE_CONTACT = {
  title: 'Textile-Contact',
  text: 'For a Ukrainian fabric chain’s online store, I made the price, stock and breadcrumbs of its 40,000+ products show right in Google search results, with structured data. I built its checkout flow and personal account into the existing pages.',
  period: 'Aug 2024 – May 2025',
  linkLabel: 'Visit the store',
  /** The store's address. */
  href: 'https://tk.ua',
} as const;

export const OTHER_PROJECTS = {
  title: 'Other projects',
  period: 'Aug 2024 – Nov 2024',
  text: 'On Links.me, a guest-post marketplace, I stopped double payments and made the wide table work on phones. For Esporta\u00A0Skola, a Latvian school esports platform, I built pages for its main site and tournament app.',
  /** The names in the text that link to the live sites (the CV links the same addresses); a no-break space keeps a name on one line. */
  links: [
    ['Links.me', 'https://links.me'],
    ['Esporta\u00A0Skola', 'https://www.esportaskola.lv/'],
  ],
} as const;

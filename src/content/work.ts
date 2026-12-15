/* The Work page's words, verbatim from 03/work.md; title and description from 03/contact-meta.md. */
import { DESIGN_SYSTEM_HOURS, FACTORY_APP, FOUR_MORE_PROJECTS, REPEAT_HOURS, ROLE, WORK_PERIOD } from './common';

export const WORK_META = {
  title: 'Work – Yana Momot',
  description: `A factory web app in depth, a design system that went on to ${FOUR_MORE_PROJECTS}, and the online stores I started on.`,
} as const;

export const WORK_HERO = {
  title: 'Work',
  lead: 'One app in depth, and the projects around it.',
} as const;

export const FACTORY_PROJECT = {
  title: `The ${FACTORY_APP}`,
  text: 'For two years I led its frontend. Every mattress goes through it, from the order to the truck.',
  meta: `${ROLE} · ${WORK_PERIOD} · React, TypeScript, AG Grid, WebSockets`,
  linkLabel: 'Read the case study',
} as const;

/** The text with the number the pen underlines: `before`, the figure, `after`. «2–3» has word joiners so it never breaks. */
export const DESIGN_SYSTEM = {
  title: 'A design system that travels',
  before:
    'A design system is the shared set of screen parts and the rules for using them, so that every screen looks and behaves the same. I built the factory app’s from the parts it already had, with a page that shows every part and automatic screenshots that check each part against the real screens, in light and dark mode. Then I wrote the way I built it down as a repeatable method. The first took ',
  figure: DESIGN_SYSTEM_HOURS,
  after:
    ` hours; ${FOUR_MORE_PROJECTS} got their own in ${REPEAT_HOURS} hours each. Going through every part one by one also finds what nobody noticed: on one project it turned up a cart that crashed every time it opened.`,
  note: 'the next one starts here',
} as const;

export const TEXTILE_CONTACT = {
  title: 'Textile-Contact',
  text: 'A fabric store with 40,000+ products. I built the cart, account and checkout into the store’s existing pages, and added the product data Google uses for richer search results.',
  meta: `${ROLE} · Aug 2024 – May 2025, alongside the factory app from October · `,
  linkLabel: 'Visit the store',
  /** The store's address (the prototype's). */
  href: 'https://tk.ua',
} as const;

export const EARLIER_SITES = {
  title: 'Earlier sites',
  text: 'For Links.me, a marketplace for buying links, I made a wide table usable on a phone and stopped a payment from going through twice on a double click. For Esporta Skola, a school esports platform, I built pages for its main site and its tournament app in 2024.',
} as const;

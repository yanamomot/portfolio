/* About copy.
   The FAQ and the two recommendations are the Home ones (FAQ_RECRUITER, TESTIMONIALS, HOME.refs roles): one source, no second copy. */
import { nowrap, typeset } from '@/content/case/text';
import { callHref, CONTACTS, CTA_LABELS } from './common';
import { FAQ_RECRUITER, HOME } from './home';
import { TESTIMONIALS } from './testimonials';

const HERO_TITLE = 'I’m Yana, a frontend lead moving to Finland.';
const HERO_ACCENT = 'moving to Finland.';

export const ABOUT_HERO = {
  eyebrow: 'About',
  /** The full h1; the accent part is set in marigold. */
  title: HERO_TITLE,
  plain: HERO_TITLE.slice(0, HERO_TITLE.length - HERO_ACCENT.length).trimEnd(),
  accent: HERO_ACCENT,
  lead: 'Two years of commercial React and TypeScript, most of it leading the frontend of a production ERP.',
  permit: 'I need work-permit sponsorship.',
  primary: { label: CTA_LABELS.call, href: callHref() },
  cv: { label: 'Download CV', href: CONTACTS.cv },
  /** The right side while there is no photo; the photo replaces it when public/about/yana.webp exists. */
  facts: [
    { k: 'Now', v: 'Lubny, Ukraine (UTC+2)' },
    { k: 'Can start', v: 'Remote: right away. On-site: once the work permit is ready.' },
    { k: 'Languages', v: 'English B2, Finnish A1' },
    { k: 'Email', v: CONTACTS.email },
  ],
  photo: { src: '/about/yana.webp', alt: 'Yana Momot' },
} as const;

/** Three kinds of team, right under the hero; each card links to its proof. */
export const USEFUL_TO = {
  eyebrow: 'Where I’m useful',
  title: 'Teams I fit best.',
  items: [
    { title: 'Product teams with data-heavy apps', line: 'Planners, reports and editors people use all day.', proof: { label: 'See the ERP case', href: '/work/factory-erp' } },
    {
      title: 'Teams that need one owner for the frontend',
      line: 'Architecture, quality and the design system, owned and written down so the team can follow.',
      proof: { label: 'How I owned it, from the first commit', href: '/work/factory-erp#c-own' },
    },
    { title: 'Teams adopting AI agents', line: 'A design system agents follow and that updates itself.', proof: { label: 'How the design system works', href: '#ai' } },
  ],
  fit: 'This suits a complex product whose requirements still move.',
} as const;

/** Why the design system stays current: the how, not the loop Home already draws. «Fewer tokens» names the mechanism and promises no number. */
export const DESIGN_SYSTEM = typeset({
  id: 'ai',
  eyebrow: 'AI and design systems',
  title: 'Why the design system stays current.',
  lead: 'Design systems often go stale because nobody keeps them up to date. This one updates itself: when a task changes a shared component, the map changes with it. It had not been done at the company before; I researched it, wrote the Claude Code skill and tested it on every app.',
  map: {
    head: ['You need', 'The agent uses'],
    rows: [
      { need: 'A primary button', use: 'Button, primary' },
      { need: 'A delete confirmation', use: 'Confirm dialog' },
      { need: 'A date range', use: 'Date range picker' },
      { need: 'A filter nobody has built yet', use: 'Nothing fits. It shows why, then we add one.', gap: true },
    ],
    caption: 'A simplified example. The real maps belong to the clients.',
  },
  points: [
    { title: 'A UI kit and a test page', line: 'The agent builds a default page from the map, so you see what it sees.' },
    { title: 'Any project, any stack', line: 'React with TypeScript, Laravel with jQuery, Laravel with Livewire. Five apps so far; each after the first took about 2 hours, by the time tracker.' },
    { title: 'Fewer tokens', line: 'The agent reads a short map instead of the whole codebase.' },
  ],
} as const);

export const BIO = {
  eyebrow: 'About me',
  title: 'From coaching to code.',
  lead: 'I coached sport before I wrote code. In 2024 I studied full-stack development at Mate Academy and joined AltSolution, a web studio. After three months of online stores and dashboards, I started a production ERP’s React app and led its frontend.',
  text: 'I like products that people use all day and notice when they break. Before a new order editor was built, I sent the designer 13 questions about its spec. I answer QA point by point with the commit, and I say when a bug is mine.',
} as const;

export const KEY_FACTS_TITLE = 'Key facts.';
export const KEY_FACTS_EYEBROW = 'The practical part';

/** What the hero card does not already say (Now, Can start, Languages, Email). «Profiles» is rendered as links. */
export const KEY_FACTS: [label: string, value: string][] = [
  ['Name', 'Yana Momot'],
  ['Role', 'Lead Frontend Developer; led the frontend of a production ERP'],
  ['Experience', '2+ years of commercial React and TypeScript, since August 2024'],
  ['Stack', 'React, TypeScript, Next.js, Vite, Zustand, AG Grid, WebSockets, Playwright, Vitest, Sentry'],
  ['Relocation', 'To Finland, needs work-permit sponsorship'],
  ['Work format', 'On-site, hybrid or remote; full-time or part-time'],
  ['Education', nowrap('Bachelor’s in Management, 2021–2025; Mate Academy, full-stack, 2024')],
  ['Profiles', ['LinkedIn', 'GitHub', ...(CONTACTS.telegram ? ['Telegram'] : [])].join(' · ')],
];

export const PROFILE_LINKS: { label: string; href: string }[] = [
  { label: 'LinkedIn', href: CONTACTS.linkedin },
  { label: 'GitHub', href: CONTACTS.github },
  ...(CONTACTS.telegram ? [{ label: 'Telegram', href: CONTACTS.telegram }] : []),
];

/** The full texts with the Home roles; the second says it is translated. */
export const RECOMMENDATIONS = {
  eyebrow: HOME.refs.eyebrow,
  title: HOME.refs.title,
  items: TESTIMONIALS.map((t, i) => ({ ...HOME.refs.items[i], text: t.text })),
} as const;

export const ABOUT_FAQ = { title: 'FAQ', items: FAQ_RECRUITER } as const;

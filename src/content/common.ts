/* Shared site copy: the pages, the header's menu, the contacts and the footer line (03/contact-meta.md). */

/** Every internal link of the site points here. */
export const ROUTES = {
  home: '/',
  work: '/work',
  case: '/work/factory-app',
  about: '/about',
  contact: '/contact',
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];

export const NAV = [
  { label: 'Work', href: ROUTES.work },
  { label: 'About', href: ROUTES.about },
  { label: 'Contact', href: ROUTES.contact },
] as const;

/** The "Built with" list: the case and About facts, and what the structured data says she knows about. */
export const STACK = ['React', 'TypeScript', 'Vite', 'Zustand', 'AG Grid', 'WebSockets'] as const;

export const BRAND = 'Yana Momot';
export const ROLE = 'Frontend Developer';
/** The role with the stack, as recruiters search for it: the Home title and the link-preview cards. */
export const ROLE_WITH_STACK = `React and TypeScript ${ROLE}`;

/** The one phrase for the factory app; the capital letter is added where it opens a title or a sentence. */
export const FACTORY_APP = 'web app a mattress factory runs on';
export const WORK_PERIOD = 'Oct 2024 – Nov 2026';
export const MATTRESSES_PER_DAY = '700 mattresses a day';
export const LANGUAGES = 'English B2, Finnish A1, Ukrainian native';
export const SCHOOL = 'Mate Academy';

/** The design-system figures of the Home, Work and case pages; «2–3» has word joiners so it never breaks. */
export const DESIGN_SYSTEM_HOURS = '55';
export const REPEAT_HOURS = '2\u2060–\u20603';
export const FOUR_MORE_PROJECTS = 'four more projects';

/** What she is looking for, in the words About and llms.txt share (Contact words the same facts its own way). */
export const PERMIT = 'residence permit on the basis of work';
export const WORKING_TIME = 'full time';

/** Words the components show; they come from here because a component carries none of its own. */
export const EMAIL_LABEL = 'Email me';
export const CV_LABEL = 'Download CV';
export const WRITE_TO_ME = 'Write to me';
export const SKIP_LABEL = 'Skip to content';
export const MAIN_NAV_LABEL = 'Main';
export const HANDWRITTEN_NOTE_LABEL = 'Handwritten note';
export const PROFILE_LABELS = { cv: 'CV', linkedin: 'LinkedIn', github: 'GitHub', email: 'Email' } as const;

/** The site in three sentences: llms.txt and the Person in the structured data. */
export const SUMMARY =
  `${BRAND} is a ${ROLE} moving to Finland. For two years she led the frontend of the ${FACTORY_APP}, from its first line of code. She finds what a new feature will break before it is built, builds the common parts other screens are made from, and keeps each business rule in one place.`;

export const CONTACTS = {
  email: 'yana.momot.dev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yana-momot',
  github: 'https://github.com/yanamomot',
  cv: '/cv.pdf',
  /** A 30-minute call booked on cal.com (confirmed by Yana, 2026-12-13). */
  booking: 'https://cal.com/yana-momot/30min',
} as const;

/** The booking link's text, also its label in the structured data (Yana, 2026-12-14). */
export const BOOKING_LABEL = 'Book a 30-minute call';

const EMAIL_SUBJECT = 'Frontend role';

/** The one action of the site: an email with a subject. */
export function emailHref(): string {
  return `mailto:${CONTACTS.email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}`;
}

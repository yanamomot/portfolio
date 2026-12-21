/* Shared site copy, approved by Yana (CLAUDE.md): the pages, the header's menu, the contacts and the byline. */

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
  { label: 'Home', href: ROUTES.home },
  { label: 'Work', href: ROUTES.work },
  { label: 'About', href: ROUTES.about },
  { label: 'Contact', href: ROUTES.contact },
] as const;

/** The stack: the case and About facts, and what the structured data says she knows about. */
export const STACK = ['React', 'TypeScript', 'Vite', 'Zustand', 'AG Grid', 'ECharts', 'dnd-kit', 'WebSockets', 'Sentry'] as const;

export const BRAND = 'Yana Momot';
export const ROLE = 'Frontend Developer';
/** The role with the stack, as recruiters search for it: the Home title and the link-preview cards. */
export const ROLE_WITH_STACK = `React and TypeScript ${ROLE}`;
/** A page's title with her name and role after it: every page but Home, whose title leads with her name and the stack. */
export const pageTitle = (page: string) => `${page} – ${BRAND}, ${ROLE}`;

/** Her portrait, on Home and About and in the structured data: the files are `<base>-<width>.avif` and `.webp`. */
export const PORTRAIT = { base: '/about/portrait', widths: [320, 480, 614], width: 614, height: 768, alt: BRAND } as const;

/** The one phrase for the factory app; the capital letter is added where it opens a title or a sentence. */
export const FACTORY_APP = 'mattress factory’s ERP';
/** When the job ended, as About's answer says it; the periods below end there too. */
export const JOB_END = 'November 2026';
const JOB_END_SHORT = 'Nov 2026';
/** The job at AltSolution: short on Work, in full in About's facts. */
export const JOB_PERIOD = `Aug 2024 – ${JOB_END_SHORT}`;
export const JOB_PERIOD_FULL = `August 2024 – ${JOB_END}`;
/** The factory app, from its first commit: the case and Work's project. */
export const WORK_PERIOD = `Oct 2024 – ${JOB_END_SHORT}`;
/** The label over a project's dates, on the case's facts and on Work. */
export const PERIOD_LABEL = 'Period';
export const MATTRESSES_PER_DAY = '700 mattresses a day';
/** The languages she speaks, with the codes the structured data gives them. */
const SPOKEN = [
  { code: 'en', text: 'English B2' },
  { code: 'fi', text: 'Finnish A1' },
  { code: 'uk', text: 'Ukrainian native' },
] as const;
export const LANGUAGES = SPOKEN.map(({ text }) => text).join(', ');
export const LANGUAGE_CODES = SPOKEN.map(({ code }) => code);
/** Where she lives, with the code the structured data gives it. */
export const COUNTRY = { name: 'Ukraine', code: 'UA' } as const;
export const SCHOOL = 'Mate Academy';
export const UNIVERSITY = 'National Pedagogical Dragomanov University';

/** The permit she will apply for, in the words Home, About, Contact and llms.txt share. */
export const PERMIT = 'work-based residence permit';

/** Words the components show; they come from here because a component carries none of its own. */
export const EMAIL_LABEL = 'Email me';
export const CV_LABEL = 'Download CV';
export const WRITE_TO_ME = 'Write to me';
/** The closing block's title at the end of every page but Contact, which keeps «Write to me». The ways the hand writes it, widest first, with the straight apostrophe (HandTitle). */
export const CLOSING_TITLE = {
  text: 'Let’s crack business problems',
  lines: [
    ["Let's crack business problems"],
    ["Let's crack", 'business problems'],
  ],
} as const;
/** The line under the closing title at the end of every page but Contact, which has its own. */
export const CLOSING_LINE = 'One email is enough to start';
export const SKIP_LABEL = 'Skip to content';
/** Read after a link to another site, which opens in a new tab: a screen reader user hears where they will land. */
export const NEW_TAB_LABEL = 'opens in a new tab';
export const MAIN_NAV_LABEL = 'Main';
/** The footer's two columns: what each group is, in a word (the menu panel tells its groups apart by space alone). */
export const PAGES_LABEL = 'Pages';
export const REACH_LABEL = 'Get in touch';
/** The phone and tablet header's button that opens the menu panel, and the panel's button that closes it. */
export const MENU_LABEL = 'Menu';
export const CLOSE_LABEL = 'Close menu';
export const HANDWRITTEN_NOTE_LABEL = 'Handwritten note';
export const LINKEDIN_LABEL = 'LinkedIn';
export const GITHUB_LABEL = 'GitHub';

/** The site in a few sentences: llms.txt and the Person in the structured data. */
export const SUMMARY =
  `${BRAND} is a ${ROLE} moving to Finland. She turns complex business rules into apps people use every day. She owned the frontend of a ${FACTORY_APP} from the first commit, and through two years of changing rules it never needed a rewrite. She starts by understanding the business, builds the shared parts other screens are made from, keeps each business rule in one place, and wrote a Claude Code skill that gives each of five projects a design system developers and AI agents both build from.`;

/** The CV's file in public/, named as the file Yana sends (2026-12-16), so it keeps that name when opened or saved. */
const CV_FILE = 'Yana_Momot_Frontend_Developer_CV.pdf';

export const CONTACTS = {
  email: 'yana.momot.dev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yana-momot',
  github: 'https://github.com/yanamomot',
  cv: `/${CV_FILE}`,
  /** The name the CV is saved under when downloaded. */
  cvFileName: CV_FILE,
} as const;

const EMAIL_SUBJECT = 'Frontend role';

/** An email to her with a subject, and a body when the site already knows what to say (the error screens' report). */
export function mailtoHref(subject: string, body?: string): string {
  const query = `subject=${encodeURIComponent(subject)}${body === undefined ? '' : `&body=${encodeURIComponent(body)}`}`;
  return `mailto:${CONTACTS.email}?${query}`;
}

/** The one action of the site: an email with a subject. */
export const emailHref = (): string => mailtoHref(EMAIL_SUBJECT);

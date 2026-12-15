/* The About page's words, verbatim from 03/about.md; title and description from 03/contact-meta.md; the preview card is the home page's. */
import { LANGUAGES, ROLE, PERMIT, SCHOOL, STACK, WORKING_TIME } from './common';

export const ABOUT_META = {
  title: 'About – Yana Momot',
  description: 'How I work, what the people who managed me say, and why Finland.',
} as const;

export const ABOUT_HERO = {
  title: 'I’m Yana.',
  /** The hand writes the straight apostrophe: it has no curly one. */
  written: "I'm Yana.",
  paragraphs: [
    'Before I build a screen, I find out what the data allows and what the person using it is doing at that moment: a planner at a desk, a worker with a scanner. The team I worked with built on that, and brought me the unclear problems first.',
    'I’m in Ukraine and moving to Finland.',
  ],
  portraitAlt: 'Yana Momot',
} as const;

export const BEST_WORK = {
  title: 'Where I do my best work',
  text: 'I do my best work on a product team whose product is live and still changing, close to the people who use it every day.',
} as const;

export const HOW_I_GOT_HERE = {
  title: 'How I got here',
  text: `I coached sport before I wrote code. In 2024 I studied full stack development at ${SCHOOL}, a Ukrainian coding school, and joined AltSolution, the web studio that built the factory’s app, as a frontend developer. Three months later I wrote the first line of code of the factory app and led its frontend for the next two years.`,
} as const;

export const SAY = {
  title: 'What people who managed me say',
  linkLabel: 'Read them on LinkedIn',
} as const;

export const FACTS_TITLE = 'Facts';

export const FACTS = [
  ['Role', ROLE],
  ['Experience', 'Frontend developer from August 2024 to November 2026; two years leading the frontend of one factory app'],
  ['Built with', STACK.join(', ')],
  ['Languages', LANGUAGES],
  ['Location', 'Ukraine, the same time zone as Finland'],
  ['Education', `Bachelor’s in Management, 2021–2025; ${SCHOOL}, full stack, 2024`],
] as const;

export const QUESTIONS_TITLE = 'Questions people ask';

export const QUESTIONS = [
  {
    question: 'Do you need a work permit?',
    answer: `Yes. I’m in Ukraine and will apply for a ${PERMIT}. Help with relocation would be welcome.`,
  },
  { question: 'Remote, hybrid or on site?', answer: `Any of them, ${WORKING_TIME}.` },
  { question: 'Why are you looking for a new role?', answer: 'The studio downsized in November 2026, and my position was cut.' },
  {
    question: 'Why Finland?',
    answer:
      'I want to build my career and my life in one place for the long term, and I want that place to be Finland: a stable country with a work culture built on trust and plain talk, which suits how I work. I’m learning Finnish (A1 now).',
  },
] as const;

export const OFF_WORK = {
  title: 'Off work',
  text: 'I walk a lot, enjoy a good conversation, and I’m a big fan of The Witcher and Elden Ring.',
} as const;

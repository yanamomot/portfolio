/* The About page's words, approved by Yana (CLAUDE.md); the preview card is the home page's. */
import { COUNTRY, JOB_END, JOB_PERIOD_FULL, LANGUAGES, ROLE, PERMIT, SCHOOL, STACK, UNIVERSITY, pageTitle } from './common';

export const ABOUT_META = {
  title: pageTitle('About'),
  description: 'How I came to frontend development, what the people who managed me say, and why I’m moving to Finland.',
} as const;

export const ABOUT_HERO = {
  title: 'I’m Yana, nice to meet you. And you are?',
  /** The lines the hand writes, widest first, with the straight apostrophe: it has no curly one. The title shows the first that fits its column (HandTitle). */
  lines: [
    ["I'm Yana, nice to meet you.", 'And you are?'],
    ["I'm Yana,", 'nice to meet you.', 'And you are?'],
    ["I'm Yana,", 'nice to', 'meet you.', 'And you are?'],
  ],
  paragraphs: [
    'Before writing the code behind a screen, I understand the problem, from what the data allows to what the person using it is doing at that moment, a planner at a desk or a worker with a scanner.',
    'For two years I owned the frontend of a mattress factory’s ERP, and the team brought its unclear problems to me first.',
    'Moving from Ukraine to Finland.',
  ],
} as const;

export const BEST_WORK = {
  title: 'Where I do my best work',
  text: 'On a live app that keeps changing, close to the people who use it every day.',
} as const;

export const HOW_I_GOT_HERE = {
  title: 'How I got here',
  text: `Coaching children and adults at a fitness center came first. It taught me to notice patterns and to explain things simply. In 2024 I studied full-stack web development at ${SCHOOL}, a Ukrainian coding school, and led the team of our full-stack group project. That August I joined AltSolution as a frontend developer. In October I made the first commit of the factory app and owned its frontend for the next two years.`,
} as const;

export const SAY = {
  title: 'What people who managed me say',
  linkLabel: 'Read them on LinkedIn',
} as const;

export const FACTS_TITLE = 'Facts';

export const FACTS = [
  ['Role', ROLE],
  ['Experience', [`Frontend developer, ${JOB_PERIOD_FULL}`, 'Two years owning the frontend of a factory ERP']],
  ['Stack', STACK.join(', ')],
  ['Languages', LANGUAGES],
  ['Location', `${COUNTRY.name}, the same time zone as Finland`],
  ['Education', [`Bachelor’s in Management of Socio-Cultural Activities, ${UNIVERSITY}, 2021–2025`, `${SCHOOL}, full-stack web development, 2024`]],
] as const;

export const QUESTIONS_TITLE = 'Questions people ask';

export const QUESTIONS = [
  {
    question: 'Do you need a work permit?',
    answer: `Yes. I’m in Ukraine and will apply for a ${PERMIT}.`,
  },
  { question: 'Remote, hybrid or on site?', answer: 'Any of them. I’m looking for a full-time role in web or mobile development.' },
  { question: 'Why are you looking for a new role?', answer: `The company downsized its team in ${JOB_END}.` },
  {
    question: 'How do you use AI in your work?',
    answer:
      'Developers and AI agents on five projects build from design systems set up by a Claude Code skill I wrote. The skill keeps each system’s documentation in sync with the code.',
  },
  {
    question: 'Why Finland?',
    answer:
      'I want to build my career and my life in one place for the long term. That place is Finland. It is a stable country whose work culture is built on trust and plain talk, the way I like to work.',
  },
] as const;

export const OFF_WORK = {
  title: 'Off work',
  text: 'I go on long walks, love a good conversation and can play The Witcher and Elden Ring for hours. Elden Ring has taught me that losing to the same boss a hundred times is how you beat it.',
} as const;

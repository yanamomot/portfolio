/* The 404 and error screens' words, verbatim from 03/contact-meta.md (2026-12-13). */

export const NOT_FOUND = {
  title: 'Page not found – Yana Momot',
  heading: 'This page isn’t here.',
  /** The hand writes the straight apostrophe: it has no curly one. */
  written: ['This page', "isn't here."],
  line: 'The link may be old or mistyped.',
  home: 'Go to the home page',
  caseLink: 'Read the factory app case',
} as const;

export const SITE_ERROR = {
  title: 'Something broke – Yana Momot',
  heading: 'Something broke on my side.',
  line: 'It may be a one-off. If it keeps happening, I’d like to know.',
  retry: 'Try again',
  report: 'Tell me about it',
  subject: 'Site error',
} as const;

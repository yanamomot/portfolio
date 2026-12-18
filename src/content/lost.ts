/* The 404 and error screens' words, approved by Yana (CLAUDE.md). */
import { pageTitle } from './common';

export const NOT_FOUND = {
  title: pageTitle('Page not found'),
  heading: 'This page isn’t here',
  /** The hand writes the straight apostrophe: it has no curly one. */
  written: ['This page', "isn't here"],
  line: 'The link may be old or mistyped.',
  home: 'Go to the home page',
  caseLink: 'Read the factory app case',
} as const;

export const SITE_ERROR = {
  title: pageTitle('Something broke'),
  heading: 'Something broke on my side.',
  line: 'It may be a one-off. If it keeps happening, I’d like to know.',
  retry: 'Try again',
  report: 'Tell me about it',
  subject: 'Site error',
} as const;

/** The error report's body: the page's address and the error's digest, so a report needs no questions back. */
export const reportBody = (page: string, digest: string | undefined): string => `Page: ${page}${digest ? `\nError: ${digest}` : ''}`;

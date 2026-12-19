/* The Contact page's words, approved by Yana (CLAUDE.md). */
import { CLOSING_LINE, LANGUAGES, PERMIT, pageTitle } from './common';

export const CONTACT_LINE = 'Tell me about your team and what you are building';

export const CONTACT_META = {
  title: pageTitle('Contact'),
  /* the two pen lines carry no full stop of their own (pen texts end without one), so the print adds them */
  description: `${CONTACT_LINE}. ${CLOSING_LINE}.`,
} as const;

export const CONTACT_FACTS = [
  ['Where', 'Remote, hybrid or on site in Finland'],
  ['Start', 'Once the residence permit is granted'],
  ['Permit', `I will apply for a ${PERMIT}`],
  ['Languages', LANGUAGES],
] as const;

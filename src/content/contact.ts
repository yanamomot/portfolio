/* The Contact page's words, verbatim from 03/contact-meta.md. */
import { LANGUAGES, PERMIT, WORKING_TIME } from './common';
import { CLOSING_LINE } from './home';

export const CONTACT_LINE = 'Tell me about your product and your team.';

export const CONTACT_META = {
  title: 'Contact – Yana Momot',
  description: `${CONTACT_LINE} ${CLOSING_LINE}`,
} as const;

export const CONTACT_FACTS = [
  ['Where', 'Finland: remote, hybrid or on site'],
  ['Start', `Once the residence permit is ready; ${WORKING_TIME}`],
  ['Permit', `I will apply for a ${PERMIT}`],
  ['Languages', LANGUAGES],
] as const;

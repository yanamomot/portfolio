import { FACTS } from '@/content/about';
import { CONTACTS, FOUR_MORE_PROJECTS, PERMIT, ROUTES, STACK, SUMMARY } from '@/content/common';
import { siteUrl } from '@/lib/site-url';

export const dynamic = 'force-static';

const page = (path: string) => `${siteUrl}${path}`;

/** A row of the About page's facts; fails the build when it is gone. */
function fact(label: string): string {
  const row = FACTS.find(([name]) => name === label);
  if (!row) throw new Error(`The About facts have no "${label}" row`);
  return row[1];
}

/* Written at build time, so every address is absolute (the site's own origin comes from siteUrl). The facts come from the About page. */
const text = `# Yana Momot

> ${SUMMARY}

The factory is not named on this site, and every screen shown uses demo data.

## Pages

- [Home](${page(ROUTES.home)}): who she is and what she is looking for.
- [Work](${page(ROUTES.work)}): one app in depth, a design system that went on to ${FOUR_MORE_PROJECTS}, and the online stores she started on.
- [Case study](${page(ROUTES.case)}): how she led the frontend of the factory's web app for two years, and the decisions that kept it working while the factory changed its rules.
- [About](${page(ROUTES.about)}): how she works, what the people who managed her say, key facts and answers to common questions.
- [Contact](${page(ROUTES.contact)}): how to reach her and what she is looking for.

## Facts

- ${fact('Experience')}.
- Built with ${STACK.slice(0, -1).join(', ')} and ${STACK.at(-1)}.
- ${fact('Languages')}. Lives in ${fact('Location')}.
- Looking for a full-time role in Finland. She will apply for a ${PERMIT} from Ukraine and can start once it is ready.

## Profiles

- Email: ${CONTACTS.email}
- LinkedIn: ${CONTACTS.linkedin}
- GitHub: ${CONTACTS.github}
`;

export function GET(): Response {
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

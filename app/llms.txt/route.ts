import { FACTS } from '@/content/about';
import { BRAND, CONTACTS, PERMIT, ROUTES, STACK, SUMMARY } from '@/content/common';
import { siteUrl } from '@/lib/site-url';

export const dynamic = 'force-static';

const page = (path: string) => `${siteUrl}${path}`;

/** A row of the About page's facts; fails the build when it is gone. */
function fact(label: string): string {
  const row = FACTS.find(([name]) => name === label);
  if (!row) throw new Error(`The About facts have no "${label}" row`);
  // several parallel items (two places of study) read as one line in plain text
  return typeof row[1] === 'string' ? row[1] : row[1].join('. ');
}

/* Written at build time, so every address is absolute (the site's own origin comes from siteUrl). The facts come from the About page. */
const text = `# ${BRAND}

> ${SUMMARY}

The factory is not named on this site, and every screen shown uses demo data.

## Pages

- [Home](${page(ROUTES.home)}): who she is and what she is looking for.
- [Work](${page(ROUTES.work)}): her main project, a mattress factory's ERP, a Claude Code skill used on five projects, and three more projects for a fabric store, a marketplace and an esports platform.
- [Case study](${page(ROUTES.case)}): how she owned the frontend of a mattress factory's ERP for two years, and the decisions that let it handle changing production rules without a rewrite.
- [About](${page(ROUTES.about)}): how she came to frontend development, what the people who managed her say, key facts and answers to common questions.
- [Contact](${page(ROUTES.contact)}): how to reach her and what she is looking for.

## Facts

- ${fact('Experience')}.
- Built with ${STACK.slice(0, -1).join(', ')} and ${STACK.at(-1)}.
- ${fact('Languages')}. Lives in ${fact('Location')}.
- Looking for a full-time web or mobile role in Finland. She will apply for a ${PERMIT} from Ukraine and can start once it is granted.

## Contact

- Email: ${CONTACTS.email}
- LinkedIn: ${CONTACTS.linkedin}
- GitHub: ${CONTACTS.github}
`;

export function GET(): Response {
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

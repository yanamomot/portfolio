import { siteUrl } from '@/lib/site-url';

/* a static export needs routes to be static */
export const dynamic = 'force-static';

/* A route instead of Next's robots metadata file, which cannot write a Content-Signal line. Content-Signal states the
   site's preference for AI use and matches what the rules already allow everyone: search, answers and training. */
const text = `User-Agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

export function GET(): Response {
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

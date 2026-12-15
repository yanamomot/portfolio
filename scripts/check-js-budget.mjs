// First-load JavaScript per page of the static export: the <script src> files of each route's html, gzipped at level 9.
// Scripts marked nomodule (Next's polyfills) are left out: browsers that run modules never download them.
// Fails (exit 1) when a page is over the budget. Inline scripts (the RSC payload, the structured data) are not counted:
// they are page content, not code the page has to download as files; their size is shown beside the total.
// The pages are the routes of out/sitemap.xml plus the 404 page; a page with no script file fails too (a page that loads
// no code is a regex that stopped matching, not a page under the budget).
// Usage: node scripts/check-js-budget.mjs   (after `npm run build`)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const OUT = 'out';
const BUDGET_KB = 120;

const routes = [...readFileSync(join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
if (routes.length === 0) {
  console.error(`No <loc> in ${OUT}/sitemap.xml: no pages to budget.`);
  process.exit(1);
}
// `/` is index.html, `/work` is work.html
const PAGES = Object.fromEntries([...routes.map((route) => [route, route === '/' ? 'index.html' : `${route.slice(1)}.html`]), ['/404', '404.html']]);

const gzipSize = (buffer) => gzipSync(buffer, { level: 9 }).length;
const kb = (bytes) => (bytes / 1024).toFixed(1);

const rows = Object.entries(PAGES).map(([route, file]) => {
  const html = readFileSync(join(OUT, file), 'utf8');
  const tags = [...html.matchAll(/<script\s[^>]*\bsrc="([^"]+)"[^>]*>/gi)].filter((match) => !/\bnomodule\b/i.test(match[0]));
  const sources = [...new Set(tags.map((match) => new URL(match[1], 'http://x').pathname))];
  const bytes = sources.reduce((sum, source) => sum + gzipSize(readFileSync(join(OUT, source))), 0);
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].reduce((sum, match) => sum + gzipSize(Buffer.from(match[1])), 0);
  return { route, files: sources.length, bytes, inline };
});

console.log(`First-load JS, gzip level 9 (budget ${BUDGET_KB} KB)`);
console.log('route'.padEnd(22), 'files'.padStart(5), 'JS KB'.padStart(8), 'inline KB'.padStart(10));
for (const { route, files, bytes, inline } of rows) {
  console.log(route.padEnd(22), String(files).padStart(5), kb(bytes).padStart(8), kb(inline).padStart(10), bytes / 1024 > BUDGET_KB ? ' OVER' : '');
}

const bare = rows.filter(({ files }) => files === 0);
if (bare.length > 0) {
  console.error(`\nNo script files found for: ${bare.map(({ route }) => route).join(', ')}`);
  process.exit(1);
}

const over = rows.filter(({ bytes }) => bytes / 1024 > BUDGET_KB);
if (over.length > 0) {
  console.error(`\nOver the ${BUDGET_KB} KB budget: ${over.map(({ route, bytes }) => `${route} (${kb(bytes)} KB)`).join(', ')}`);
  process.exit(1);
}

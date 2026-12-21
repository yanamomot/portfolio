import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CASE_META } from '@/content/case';
import { CONTACTS, NAV, ROUTES } from '@/content/common';
import { PATHS, SITE_ORIGIN } from './helpers';

/* Reads the static export (out/) from disk; no browser. */
const OUT = 'out';
const read = (file: string): string => readFileSync(join(OUT, file), 'utf8');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** The page's html file in out/: `/` is index.html, `/work` is work.html. */
const htmlFile = (path: string): string => (path === ROUTES.home ? 'index.html' : `${path.slice(1)}.html`);

// the loops below run over PATHS and NAV: if either came up empty they would pass having checked nothing
test('the site has five routes and four menu links', () => {
  expect(PATHS).toHaveLength(5);
  expect(NAV).toHaveLength(4);
});

test('out/ holds every route\'s html, the 404 page and the root files', () => {
  for (const file of [...PATHS.map(htmlFile), '404.html', 'sitemap.xml', 'robots.txt', 'llms.txt', 'favicon.ico', 'icon.svg', 'apple-icon.png']) {
    expect(existsSync(join(OUT, file)), `out/${file}`).toBe(true);
  }
});

test('sitemap.xml lists the five routes on the site origin', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1] ?? ''));
  expect(listed.map((url) => url.origin), 'origins of the <loc>s').toEqual(listed.map(() => SITE_ORIGIN));
  expect(listed.map((url) => url.pathname).sort()).toEqual([...PATHS].sort());
});

test('sitemap.xml dates only the case, with the day its text last changed', () => {
  const dated = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((match) => [new URL(match[1] ?? '').pathname, match[2]]);
  expect(dated).toEqual([[ROUTES.case, CASE_META.modified]]);
});

test('robots.txt allows crawling and points to the sitemap on the site origin', () => {
  // one group for every crawler, the Content-Signal line inside it
  expect(read('robots.txt')).toBe(
    `User-Agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
  );
});

test('llms.txt links the five pages and the ways to reach her, all absolute on the site origin', async ({ request }) => {
  const text = read('llms.txt');
  const pages = [...text.matchAll(/^- \[[^\]]+\]\((\S+)\):/gm)].map((match) => match[1] ?? '');
  expect(pages.map((url) => new URL(url).origin), 'origins of the page links').toEqual(pages.map(() => SITE_ORIGIN));
  expect(pages.map((url) => new URL(url).pathname).sort()).toEqual([...PATHS].sort());
  for (const url of pages) {
    const { pathname } = new URL(url);
    expect((await request.get(pathname)).status(), `${pathname} listed in llms.txt`).toBe(200);
  }
  // every other address in the file is a way to reach her
  const others = [...text.matchAll(/https?:\/\/[^\s)]+/g)].map((match) => match[0]).filter((url) => !pages.includes(url));
  expect(others).toEqual([CONTACTS.linkedin, CONTACTS.github]);
});

for (const path of PATHS) {
  test(`${path}: the Open Graph image is a 1200x630 PNG`, () => {
    const source = /<meta property="og:image" content="([^"]+)"/.exec(read(htmlFile(path)))?.[1];
    expect(source, 'og:image in the page head').toBeTruthy();
    const file = join(OUT, new URL(source ?? '').pathname);
    expect(existsSync(file), file).toBe(true);
    const image = readFileSync(file);
    expect(image.subarray(0, 8).equals(PNG_SIGNATURE), 'PNG signature').toBe(true);
    // IHDR is the first chunk: width and height are the two big-endian integers at bytes 16 and 20
    expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
  });
}

import { expect, test, type Page } from '@playwright/test';
import { BRAND, CONTACTS, ROLE, ROUTES, SCHOOL, UNIVERSITY, type Route } from '@/content/common';
import { CASE_HERO, CASE_META } from '@/content/case';
import { PATHS, SITE_ORIGIN } from './helpers';
import { CHROMIUM_ONLY } from './tags';

// without scripts the page is what a crawler reads: the server's html, not what React puts in the head afterwards
test.use({ javaScriptEnabled: false });

type Head = { canonical: string; ogUrl: string; ogImage: string; twitterImage: string; jsonLd: string[] };

/** What the page's head says about its own address; a missing tag reads as an empty string. */
const readHead = (page: Page): Promise<Head> =>
  page.evaluate(() => {
    const attribute = (selector: string, name: string) => document.querySelector(selector)?.getAttribute(name) ?? '';
    return {
      canonical: attribute('link[rel="canonical"]', 'href'),
      ogUrl: attribute('meta[property="og:url"]', 'content'),
      ogImage: attribute('meta[property="og:image"]', 'content'),
      twitterImage: attribute('meta[name="twitter:image"]', 'content'),
      jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => script.textContent ?? ''),
    };
  });

type Node = { [key: string]: unknown };
const isNode = (value: unknown): value is Node => typeof value === 'object' && value !== null && !Array.isArray(value);

/** The nodes of the page's one JSON-LD block; anything but a `@graph` of objects throws. */
const graphOf = (head: Head): Node[] => {
  expect(head.jsonLd, 'JSON-LD blocks').toHaveLength(1);
  const data: unknown = JSON.parse(head.jsonLd[0] ?? '');
  const graph = isNode(data) ? data['@graph'] : undefined;
  if (!Array.isArray(graph) || !graph.every(isNode)) throw new Error('the JSON-LD block has no @graph of objects');
  return graph;
};

/** Every `@id` in the value, however deep (a node's own and the references to other nodes). */
const idsIn = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(idsIn);
  if (!isNode(value)) return [];
  return Object.entries(value).flatMap(([key, inner]) => (key === '@id' && typeof inner === 'string' ? [inner] : idsIn(inner)));
};

/** The addresses of the site's own pages and images in the graph: the `@id`s and each node's `url` and `image`. */
const ownAddresses = (graph: Node[]): [string, string][] =>
  graph.flatMap((node, index): [string, string][] => [
    ...idsIn(node).map((id): [string, string] => [`JSON-LD node ${index} @id`, id]),
    ...(['url', 'image'] as const).flatMap((key): [string, string][] => {
      const value = node[key];
      return typeof value === 'string' ? [[`JSON-LD node ${index} ${key}`, value]] : [];
    }),
  ]);

for (const path of PATHS) {
  test(`${path}: canonical, og:url, images and structured data all use the site origin`, async ({ page }) => {
    await page.goto(path);
    const head = await readHead(page);
    const own: [string, string][] = [
      ['canonical', head.canonical],
      ['og:url', head.ogUrl],
      ['og:image', head.ogImage],
      ['twitter:image', head.twitterImage],
      ...ownAddresses(graphOf(head)),
    ];
    for (const [label, value] of own.slice(0, 4)) expect(value, `${label} is in the head`).not.toBe('');
    expect(own.length, 'addresses checked').toBeGreaterThan(4);
    const wrong = own.filter(([, value]) => new URL(value).origin !== SITE_ORIGIN).map(([label, value]) => `${label}: ${value}`);
    expect(wrong, `addresses outside ${SITE_ORIGIN}`).toEqual([]);
    expect(new URL(head.canonical).pathname, 'canonical path').toBe(path);
    expect(head.ogUrl, 'og:url is the canonical address').toBe(head.canonical);
  });
}

/** The nodes each page's graph holds: its own page type, plus the Person and the WebSite every page points at. */
const NODE_TYPES = {
  [ROUTES.home]: ['Person', 'WebPage', 'WebSite'],
  [ROUTES.work]: ['CollectionPage', 'Person', 'WebSite'],
  [ROUTES.case]: ['BreadcrumbList', 'Person', 'TechArticle', 'WebSite'],
  [ROUTES.about]: ['Person', 'ProfilePage', 'WebSite'],
  [ROUTES.contact]: ['ContactPage', 'Person', 'WebSite'],
} satisfies Record<Route, string[]>;

test('every route has its node types listed', { tag: CHROMIUM_ONLY }, () => {
  expect(Object.keys(NODE_TYPES).sort()).toEqual([...PATHS].sort());
});

test('the case\'s breadcrumbs lead Home, Work, the case, on the site origin', { tag: CHROMIUM_ONLY }, async ({ page }) => {
  await page.goto(ROUTES.case);
  const crumbs = graphOf(await readHead(page)).find((node) => node['@type'] === 'BreadcrumbList');
  expect(crumbs?.['itemListElement']).toEqual([
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}${ROUTES.home}` },
    { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_ORIGIN}${ROUTES.work}` },
    { '@type': 'ListItem', position: 3, name: CASE_HERO.title, item: `${SITE_ORIGIN}${ROUTES.case}` },
  ]);
});

test('About: the Person adds the facts the page shows, her schools, languages and country', { tag: CHROMIUM_ONLY }, async ({ page }) => {
  await page.goto(ROUTES.about);
  const person = graphOf(await readHead(page)).find((node) => node['@type'] === 'Person');
  expect(person).toMatchObject({
    address: { '@type': 'PostalAddress', addressCountry: 'UA' },
    knowsLanguage: ['en', 'fi', 'uk'],
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: UNIVERSITY },
      { '@type': 'EducationalOrganization', name: SCHOOL },
    ],
  });
});

for (const [path, types] of Object.entries(NODE_TYPES)) {
  test(`${path}: the structured data has ${types.join(', ')} and a complete Person`, async ({ page }) => {
    await page.goto(path);
    const graph = graphOf(await readHead(page));
    expect(graph.every((node) => typeof node['@type'] === 'string'), 'every node has an @type').toBe(true);
    expect(graph.map((node) => node['@type']).sort()).toEqual(types);
    // a search engine reads one page at a time: every @id the graph points at is a node of this same graph
    const nodes = new Set(graph.map((node) => node['@id']));
    expect(idsIn(graph).filter((id) => !nodes.has(id)), '@ids pointing outside the page').toEqual([]);
    const person = graph.find((node) => node['@type'] === 'Person');
    expect(person).toMatchObject({
      name: BRAND,
      jobTitle: ROLE,
      url: `${SITE_ORIGIN}/`,
      image: `${SITE_ORIGIN}/about/portrait-614.webp`,
      email: `mailto:${CONTACTS.email}`,
      sameAs: [CONTACTS.linkedin, CONTACTS.github],
    });
  });
}

for (const path of PATHS) {
  test(`${path}: the Open Graph image is served as a PNG`, { tag: CHROMIUM_ONLY }, async ({ page }) => {
    await page.goto(path);
    const { ogImage } = await readHead(page);
    expect(ogImage, 'og:image in the head').not.toBe('');
    const url = new URL(ogImage);
    // the image is fetched from the test server: its address is checked against the site origin above
    const response = await page.request.get(url.pathname + url.search);
    expect(response.status(), ogImage).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
  });

  test(`${path}: every #anchor link leads to an element`, async ({ page }) => {
    await page.goto(path);
    const hashes = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map((link) => link.getAttribute('href')?.slice(1) ?? ''));
    expect(hashes.length, 'anchor links on the page').toBeGreaterThan(0);
    const missing = await page.evaluate((ids) => ids.filter((id) => id === '' || !document.getElementById(decodeURIComponent(id))), hashes);
    expect(missing, 'anchors with no element').toEqual([]);
  });
}

test('the case is an Open Graph article with its dates, the other pages are websites', async ({ page }) => {
  const og = (property: string) => page.locator(`meta[property="${property}"]`);
  for (const path of PATHS) {
    await page.goto(path);
    if (path !== ROUTES.case) {
      await expect(og('og:type'), path).toHaveAttribute('content', 'website');
      continue;
    }
    await expect(og('og:type'), path).toHaveAttribute('content', 'article');
    await expect(og('article:published_time')).toHaveAttribute('content', CASE_META.published);
    await expect(og('article:modified_time')).toHaveAttribute('content', CASE_META.modified);
  }
});

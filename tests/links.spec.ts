import { expect, test, type Page } from '@playwright/test';
import { CONTACTS } from '@/content/common';
import { PATHS } from './helpers';
import { CHROMIUM_ONLY } from './tags';

/** Every URL a page points at: links, images, picture sources (srcset) and head links (icons, preloads). */
const urlsOf = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const attributes = (selector: string, name: string) =>
      [...document.querySelectorAll(selector)].map((element) => element.getAttribute(name) ?? '');
    const sources = attributes('img[srcset], source[srcset]', 'srcset').flatMap((list) =>
      list.split(',').map((candidate) => candidate.trim().split(/\s+/)[0] ?? ''),
    );
    return [
      ...attributes('a[href]', 'href'),
      ...attributes('img[src]', 'src'),
      ...attributes('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="preload"]', 'href'),
      ...sources,
    ].filter(Boolean);
  });

for (const path of PATHS) {
  test(`${path}: same-origin links and images resolve, external links are well-formed`, async ({ page, baseURL }) => {
    await page.goto(path);
    const origin = new URL(baseURL ?? '').origin;
    const urls = (await urlsOf(page)).map((value) => new URL(value, page.url()));

    const internal = [...new Set(urls.filter((url) => url.origin === origin).map((url) => url.pathname + url.search))];
    for (const target of internal) {
      const response = await page.request.get(target);
      expect(response.status(), `${target} linked from ${path}`).toBe(200);
    }

    for (const url of urls.filter((value) => value.origin !== origin)) {
      expect(['https:', 'mailto:'], `${url.href} linked from ${path}`).toContain(url.protocol);
      if (url.protocol === 'mailto:') expect(url.pathname).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
      else expect(url.hostname).toMatch(/\./);
    }

    // every email link is the site's one action, with its subject (written out here, so a changed helper shows)
    const emails = await page.locator('a[href^="mailto:"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(emails.length, `email links on ${path}`).toBeGreaterThan(0);
    for (const href of emails) expect(href, `email link on ${path}`).toBe(`mailto:${CONTACTS.email}?subject=Frontend%20role`);

    // The CV is saved under the same name as the file Yana sends, not as "cv.pdf".
    const cvLinks = page.locator(`a[href="${CONTACTS.cv}"]`);
    expect(await cvLinks.count(), `CV links on ${path}`).toBeGreaterThan(0);
    for (const link of await cvLinks.all()) {
      await expect(link, `CV link on ${path}`).toHaveAttribute('download', CONTACTS.cvFileName);
    }
  });
}

test('CV file is published', { tag: CHROMIUM_ONLY }, async ({ request }) => {
  const response = await request.get(CONTACTS.cv);
  expect(response.status(), `${CONTACTS.cv} is linked from every page`).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0, 5).toString('latin1')).toBe('%PDF-');
});

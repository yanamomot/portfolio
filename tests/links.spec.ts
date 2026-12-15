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
    const cv = new URL(CONTACTS.cv, origin).pathname;
    for (const target of internal.filter((value) => value !== cv)) {
      const response = await page.request.get(target);
      expect(response.status(), `${target} linked from ${path}`).toBe(200);
    }

    for (const url of urls.filter((value) => value.origin !== origin)) {
      expect(['https:', 'mailto:'], `${url.href} linked from ${path}`).toContain(url.protocol);
      if (url.protocol === 'mailto:') expect(url.pathname).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
      else expect(url.hostname).toMatch(/\./);
    }
  });
}

// Off until public/cv.pdf is added; remove .fixme together with that commit.
test.fixme('CV file is published', { tag: CHROMIUM_ONLY }, async ({ request }) => {
  const response = await request.get(CONTACTS.cv);
  expect(response.status(), `${CONTACTS.cv} is linked from every page`).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0, 5).toString('latin1')).toBe('%PDF-');
});

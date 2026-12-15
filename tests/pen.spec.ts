import { expect, test, type Page } from '@playwright/test';
import { NOT_FOUND_PATH, PATHS, readRoots, readStrokes, undrawn, watchProblems } from './helpers';

/** The pages the pen is on: the five routes and the 404 page. */
const PEN_PATHS = [...PATHS, NOT_FOUND_PATH];
/** A page is walked in steps of 60 % of the window; a page that needs more than this has grown past what the pen tests expect. */
const MAX_SCROLL_STEPS = 60;

const atBottom = (page: Page): Promise<boolean> =>
  page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2);

/** The h1 has text and is the topmost thing at its own centre: nothing covers it. */
const expectHeadingShown = async (page: Page) => {
  // 'instant': the page has `scroll-behavior: smooth`, which WebKit and Firefox follow for scrollTo; the h1 is read at once, not mid-scroll
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const heading = page.locator('h1');
  expect((await heading.textContent())?.trim()).toBeTruthy();
  const covered = await heading.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return !top || !element.contains(top);
  });
  expect(covered, 'something covers the h1').toBe(false);
};

/** At rest every visible stroke is fully drawn and shown, and there are some to check. */
const expectDrawn = async (page: Page) => {
  const strokes = await readStrokes(page);
  expect(strokes.length, 'visible strokes').toBeGreaterThan(0);
  expect(undrawn(strokes)).toEqual([]);
};

for (const width of [390, 1440]) {
  test.describe(`pen at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const path of PEN_PATHS) {
      test(`${path}: scrolled to the end, every mark is written`, async ({ page }) => {
        const problems = await watchProblems(page, { notFound: NOT_FOUND_PATH });
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const step = await page.evaluate(() => Math.round(window.innerHeight * 0.6));
        for (let steps = 0; steps < MAX_SCROLL_STEPS && !(await atBottom(page)); steps += 1) {
          await page.mouse.wheel(0, step);
          await page.waitForTimeout(250);
        }
        expect(await atBottom(page), `the end of ${path} is not reached in ${MAX_SCROLL_STEPS} steps`).toBe(true);

        const notDone = async () => (await readRoots(page)).filter(({ state }) => state !== 'done').map(({ index, state }) => `root ${index}: ${state}`);
        await expect.poll(notDone, { timeout: 20_000 }).toEqual([]);
        const roots = await readRoots(page);
        expect(roots.length, 'pen roots with visible strokes').toBeGreaterThan(0);
        // the mark nearest the page end is the one only the page-end rule (inView.ts reachEnd) can reach
        const last = roots.reduce((far, root) => (root.bottom > far.bottom ? root : far));
        expect(last.state, `the last pen root (${last.index}) of ${path}`).toBe('done');
        await expectDrawn(page);
        await expectHeadingShown(page);
        expect(problems).toEqual([]);
      });
    }
  });
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of PEN_PATHS) {
    test(`${path}: everything is written at load, with no scrolling`, async ({ page }) => {
      await page.goto(path);
      await expectDrawn(page);
      expect(await page.locator('[data-pen-state="waiting"], [data-pen-state="writing"]').count()).toBe(0);
      const running = (await readStrokes(page)).filter(({ animating }) => animating).length;
      expect(running, 'strokes with a running animation').toBe(0);
      await expectHeadingShown(page);
    });
  }
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of PEN_PATHS) {
    test(`${path}: marks are written and the text is there`, async ({ page }) => {
      await page.goto(path);
      await expectDrawn(page);
      expect(await page.locator('[data-pen-state]').count()).toBe(0);
      await expectHeadingShown(page);
    });
  }
});

import { expect, test } from '@playwright/test';
import { ROUTES } from '@/content/common';
import { PATHS, readRoots, readStrokes, undrawn } from './helpers';

/** The scripts of the page arrive this long after the page; pen.css holds the drawing back for 1.5 s, so the drawing shows before them. */
const SCRIPT_DELAY_MS = 3000;
/** Past the 1.5 s hold, before the scripts. */
const PROBE_AT_MS = 1800;

/** The pages with a mark below the first screen: every page but Contact, whose closing block is its title. */
const BELOW_FOLD_PATHS: readonly string[] = [ROUTES.home, ROUTES.work, ROUTES.case, ROUTES.about];

type PenChange = { inH1: boolean; from: string | null; to: string | null };

declare global {
  interface Window {
    penChanges: PenChange[];
  }
}

for (const path of PATHS) {
  test(`${path}: with slow scripts the first screen shows at once and is not redrawn; marks below are written when reached`, async ({ page }) => {
    let released = 0;
    await page.route('**/_next/static/**/*.js', async (route) => {
      await new Promise<void>((resolve) => setTimeout(resolve, SCRIPT_DELAY_MS));
      await route.continue();
      released += 1;
    });
    // every change of a data-pen-state, from before any script runs
    await page.addInitScript(() => {
      window.penChanges = [];
      new MutationObserver((records) => {
        for (const { target, oldValue } of records) {
          if (target instanceof Element) {
            window.penChanges.push({ inH1: target.closest('h1') !== null, from: oldValue, to: target.getAttribute('data-pen-state') });
          }
        }
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-pen-state'], attributeOldValue: true });
    });

    const start = Date.now();
    await page.goto(path, { waitUntil: 'commit' });
    await expect.poll(() => Date.now() - start, { intervals: [100], timeout: PROBE_AT_MS + 1500 }).toBeGreaterThanOrEqual(PROBE_AT_MS);

    // no script has run: the server's drawing is shown by pen.css after its hold, and nothing has armed a root
    expect(released, 'scripts released before the probe').toBe(0);
    // pen.css holds the drawing for 1.5 s from the page's first style pass, which comes after the commit: Firefox, and any engine
    // under load, can still be inside the hold at PROBE_AT_MS, so the h1 gets until just before the scripts instead of one instant
    await expect.poll(async () => undrawn(await readStrokes(page, 'h1')), { intervals: [100], timeout: SCRIPT_DELAY_MS - PROBE_AT_MS - 400 }).toEqual([]);
    expect(released, 'scripts released before the drawing showed').toBe(0);
    expect((await readStrokes(page, 'h1')).length, 'visible strokes of the h1').toBeGreaterThan(0);
    expect(await page.locator('[data-pen-state]').count(), 'roots with a state before the scripts').toBe(0);

    // the scripts arrive and the page hydrates: 'load' waits for the async scripts (networkidle does not count a request
    // held by page.route in Firefox), and React marks a node it has hydrated, after which the pen's layout effects have run
    await page.waitForLoadState('load');
    expect(released, 'scripts released').toBeGreaterThan(0);
    await page.waitForFunction(() => {
      const title = document.querySelector('h1');
      return title !== null && Object.keys(title).some((key) => key.startsWith('__reactFiber'));
    });
    const titleChanges = (await page.evaluate(() => window.penChanges)).filter(({ inH1 }) => inH1);
    const titleStates = titleChanges.flatMap(({ from, to }) => [from, to]);
    expect(titleStates, 'the on-screen title was hidden and written again').not.toContain('waiting');
    expect(titleStates, 'the on-screen title was hidden and written again').not.toContain('writing');
    expect(undrawn(await readStrokes(page, 'h1'))).toEqual([]);

    if (!BELOW_FOLD_PATHS.includes(path)) return;
    const firstScreenHeight = page.viewportSize()?.height ?? 0;
    expect(firstScreenHeight, 'viewport height').toBeGreaterThan(0);
    const below = (await readRoots(page)).filter(({ state, top }) => state === 'waiting' && top >= firstScreenHeight);
    expect(below.length, 'waiting marks below the first screen').toBeGreaterThan(0);
    const target = below[0];
    if (!target) throw new Error('no waiting mark below the first screen');
    const mark = page.locator('[data-pen-root]').nth(target.index);
    await mark.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await expect(mark).toHaveAttribute('data-pen-state', 'done', { timeout: 15_000 });
  });
}

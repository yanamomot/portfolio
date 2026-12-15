import type { Page } from '@playwright/test';
import { ROUTES } from '@/content/common';

export const PATHS: readonly string[] = Object.values(ROUTES);

/** A path no page lives at: the server answers with the site's 404 page. */
export const NOT_FOUND_PATH = '/no-such-page';

const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
if (!configuredOrigin) throw new Error('NEXT_PUBLIC_SITE_URL is not set: playwright.config.ts sets it, so run the tests through `playwright test`.');

/** The origin the site was built for (NEXT_PUBLIC_SITE_URL, the one the build bakes into canonical, sitemap and structured data). Without a trailing slash. */
export const SITE_ORIGIN = new URL(configuredOrigin).origin;

/** What a page must stay free of: console errors, uncaught errors, CSP violations and failed or error-status same-origin requests. */
export type Problems = string[];

/**
 * Starts collecting problems on the page; read the array at the end of the test and expect it to be empty.
 * `notFound` is a path whose own 404 response is expected (the 404 page): that one document response, and the browser's
 * console line about it, are not problems.
 */
export const watchProblems = async (page: Page, { notFound }: { notFound?: string } = {}): Promise<Problems> => {
  const problems: Problems = [];
  const isExpected404 = (url: string): boolean => notFound !== undefined && new URL(url).pathname === notFound;
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      console.error(`CSP violation: ${event.violatedDirective} blocked ${event.blockedURI}`);
    });
  });
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (/status of 404/.test(message.text()) && isExpected404(message.location().url)) return;
    problems.push(`console error: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()} (${request.failure()?.errorText})`));
  page.on('response', (response) => {
    if (response.status() === 404 && response.request().resourceType() === 'document' && isExpected404(response.url())) return;
    if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  return problems;
};

/** One stroke the reader can see (a hidden layout variant has no client rects) as the browser computes it. */
export type StrokeReading = {
  name: string;
  opacity: string;
  dashoffset: string;
  dasharray: string;
  /** Some CSS animation or transition on the stroke is running. */
  animating: boolean;
};

/** The visible strokes under `scope` (the whole page by default). */
export const readStrokes = (page: Page, scope = 'body'): Promise<StrokeReading[]> =>
  page.evaluate((selector) => {
    return [...document.querySelectorAll<SVGElement>(`${selector} [data-pen-stroke]`)]
      .filter((stroke) => stroke.getClientRects().length > 0)
      .map((stroke) => {
        const style = getComputedStyle(stroke);
        return {
          name: stroke.getAttribute('data-pen-stroke') ?? '',
          opacity: style.opacity,
          dashoffset: style.strokeDashoffset,
          dasharray: style.strokeDasharray,
          animating: stroke.getAnimations().some((animation) => animation.playState === 'running'),
        };
      });
  }, scope);

/** What is wrong with strokes that should be fully drawn and shown: an offset left (or one that is not a number), a dash pattern, a hidden stroke. */
export const undrawn = (strokes: readonly StrokeReading[]): string[] =>
  strokes.flatMap(({ name, opacity, dashoffset, dasharray }) => {
    const offset = parseFloat(dashoffset);
    return [
      ...(Number.isNaN(offset) || Math.abs(offset) > 0.001 ? [`${name}: dashoffset "${dashoffset}"`] : []),
      ...(dasharray !== 'none' ? [`${name}: dasharray "${dasharray}"`] : []),
      ...(opacity !== '1' ? [`${name}: opacity ${opacity}`] : []),
    ];
  });

/** A pen root is the outermost `[data-pen-root]`: an inner one is written by the outer one and has no state of its own. */
export type RootReading = { index: number; state: string | null; top: number; bottom: number };

/** The outermost pen roots that have a visible stroke, in document order; top and bottom are page coordinates. */
export const readRoots = (page: Page): Promise<RootReading[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-pen-root]')].flatMap((root, index) => {
      const nested = Boolean(root.parentElement?.closest('[data-pen-root]'));
      const visible = [...root.querySelectorAll('[data-pen-stroke]')].some((stroke) => stroke.getClientRects().length > 0);
      if (nested || !visible) return [];
      const box = root.getBoundingClientRect();
      return [{ index, state: root.getAttribute('data-pen-state'), top: box.top + window.scrollY, bottom: box.bottom + window.scrollY }];
    }),
  );

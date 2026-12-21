import { expect, test } from '@playwright/test';
import { BRAND, CLOSE_LABEL, CONTACTS, MENU_LABEL, NAV, ROUTES, emailHref } from '@/content/common';
import { NOT_FOUND_PATH, PATHS, watchProblems } from './helpers';

for (const path of PATHS) {
  test(`${path}: head, one h1, no errors`, async ({ page }) => {
    const problems = await watchProblems(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toHaveCount(1);
    expect((await page.title()).trim()).not.toBe('');
    // whole sentences: a description joined from pen lines (which end without a full stop) once read "…building One email…"
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^\S.*[.?!]$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\//);

    expect(problems).toEqual([]);
  });
}

test('an unknown path gives 404 with the site\'s 404 page', async ({ page }) => {
  const problems = await watchProblems(page, { notFound: NOT_FOUND_PATH });
  const response = await page.goto(NOT_FOUND_PATH);
  expect(response?.status()).toBe(404);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main a[href="/"]').first()).toBeVisible();
  // in the server's html, as a crawler reads it (React also writes the tag into the head after load)
  expect(await response?.text()).toContain('<meta name="robots" content="noindex"/>');
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('the skip link is the first stop and lands on an existing target', async ({ page, browserName }) => {
  await page.goto('/');
  const skip = page.locator('a.skip-link');
  await expect(skip).toHaveAttribute('href', '#top');
  await expect(page.locator('main#top')).toHaveCount(1);
  // Safari's default: Tab moves between form fields only and Option+Tab between all focusable elements, links included (WebKit on macOS keeps it)
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(skip).toBeFocused();
});

for (const { label, href } of NAV) {
  test(`header link "${label}" leads to ${href}`, async ({ page }) => {
    await page.goto(ROUTES.home);
    await page.locator('header nav').getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(href);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('header nav a[aria-current="page"]')).toHaveText(label);
  });
}

// on a phone the pages are in the menu panel (and in the footer, at the page's end)
test('on a phone the menu opens, Esc closes it back to its button, and a page link leads there and closes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(ROUTES.home);
  const menu = page.locator('header').getByRole('button', { name: MENU_LABEL, exact: true });
  const panel = page.getByRole('dialog', { name: MENU_LABEL });

  // from the keyboard, whose user needs the focus back (Safari does not focus a button on a click, so there is none to return)
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  const closeButton = panel.getByRole('button', { name: CLOSE_LABEL });
  await expect(closeButton).toBeFocused();
  // opened from the keyboard: the ring shows where the focus went
  expect(await closeButton.evaluate((button) => button.matches(':focus-visible'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(menu).toBeFocused();

  // opened by a click or a tap: the focus is on the cross, but no ring (Safari drew one, taking the scripted focus for the keyboard's)
  await menu.click();
  await expect(closeButton).toBeFocused();
  expect(await closeButton.evaluate((button) => button.matches(':focus-visible'))).toBe(false);
  await page.keyboard.press('Escape');

  await menu.click();
  await panel.getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page).toHaveURL(ROUTES.work);
  await expect(panel).toBeHidden();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  // widened past the point where the header's line fits, the panel has no place and closes
  await menu.click();
  await expect(panel).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 844 });
  await expect(panel).toBeHidden();
});

test('the case study opens from Work, and the header marks Work as its section', async ({ page }) => {
  await page.goto(ROUTES.work);
  await page.locator(`main a[href="${ROUTES.case}"]`).click();
  await expect(page).toHaveURL(ROUTES.case);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('header nav a[aria-current]')).toHaveCount(1);
  await expect(page.locator('header nav a[aria-current="true"]')).toHaveText('Work');
});

test.describe('without scripts on a phone', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  // the menu button needs a script, so the footer is the way between the pages
  for (const { label, href } of NAV) {
    test(`the footer link "${label}" leads to ${href}`, async ({ page }) => {
      await page.goto(href === ROUTES.home ? ROUTES.about : ROUTES.home);
      await page.locator('footer nav').getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(href);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
});

test('the name in the header leads home', async ({ page }) => {
  await page.goto(ROUTES.about);
  await page.locator('header').getByRole('link', { name: new RegExp(BRAND) }).first().click();
  await expect(page).toHaveURL(ROUTES.home);
  await expect(page.locator('h1')).toHaveCount(1);
});

/** The ways to reach her, in this order and no others: the email with its subject, the CV, LinkedIn, GitHub. The CV file itself is checked in links.spec.ts. */
const REACH = [emailHref(), CONTACTS.cv, CONTACTS.linkedin, CONTACTS.github];

test('the footer offers the ways to reach her and no others', async ({ page }) => {
  await page.goto(ROUTES.home);
  const hrefs = await page.locator('footer section a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(hrefs).toEqual(REACH);
});

test('on a phone the menu panel offers the same ways to reach her', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(ROUTES.home);
  await page.locator('header').getByRole('button', { name: MENU_LABEL, exact: true }).click();
  const panel = page.getByRole('dialog', { name: MENU_LABEL });
  await expect(panel).toBeVisible();
  const hrefs = await panel.locator('nav ~ p a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(hrefs).toEqual(REACH);
});

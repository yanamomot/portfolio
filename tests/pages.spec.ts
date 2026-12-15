import { expect, test } from '@playwright/test';
import { CONTACTS, NAV, ROUTES } from '@/content/common';
import { NOT_FOUND_PATH, PATHS, watchProblems } from './helpers';

for (const path of PATHS) {
  test(`${path}: head, one h1, no errors`, async ({ page }) => {
    const problems = await watchProblems(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toHaveCount(1);
    expect((await page.title()).trim()).not.toBe('');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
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

test('the name in the header leads home', async ({ page }) => {
  await page.goto(ROUTES.about);
  await page.locator('header').getByRole('link', { name: /Yana Momot/ }).first().click();
  await expect(page).toHaveURL(ROUTES.home);
  await expect(page.locator('h1')).toHaveCount(1);
});

// the CV file itself is checked in links.spec.ts
const FOOTER_LINKS = [
  { name: 'LinkedIn', href: CONTACTS.linkedin },
  { name: 'GitHub', href: CONTACTS.github },
  { name: 'CV', href: CONTACTS.cv },
  { name: 'email', href: `mailto:${CONTACTS.email}` },
];

for (const { name, href } of FOOTER_LINKS) {
  test(`the footer links to the ${name}`, async ({ page }) => {
    await page.goto(ROUTES.home);
    await expect(page.locator(`footer a[href^="${href}"]`)).toHaveCount(1);
  });
}

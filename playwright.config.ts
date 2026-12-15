import { defineConfig, devices } from '@playwright/test';
import { CHROMIUM_ONLY } from './tests/tags';

const PORT = 4800;

/* The origin the site is built for: the tests expect the canonical, sitemap and structured data to carry it (tests/helpers.ts).
   `npm test` builds with the same value; a build for another origin makes those tests fail. */
process.env.NEXT_PUBLIC_SITE_URL ??= `http://localhost:${PORT}`;

/* The tests run against the static export (out/), served by tests/serve.mjs with the headers of vercel.json.
   Build first: `NEXT_PUBLIC_SITE_URL=http://localhost:4800 npm run build`, or run `npm test`. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  /* On CI, WebKit on Linux now and then never fires `load` for one page (a different one each time; it does not happen
     locally). One retry keeps that from failing the run; the report still lists the test as flaky, with a trace of the
     failed try showing which request hung. */
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-first-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    /* Firefox and WebKit run what depends on the engine (rendering, pen drawing, navigation, request interception).
       The files and HTTP checks (export, headers and the tests tagged CHROMIUM_ONLY) do not, so they stay in Chromium. */
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: ['**/export.spec.ts', '**/headers.spec.ts'], grepInvert: new RegExp(CHROMIUM_ONLY) },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: ['**/export.spec.ts', '**/headers.spec.ts'], grepInvert: new RegExp(CHROMIUM_ONLY) },
  ],
  webServer: {
    command: `node tests/serve.mjs ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
  },
});

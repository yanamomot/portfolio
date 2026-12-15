import { expect, test } from '@playwright/test';
import { NOT_FOUND_PATH, PATHS } from './helpers';

/* The headers come from vercel.json, applied by tests/serve.mjs the way Vercel does. */

for (const path of [...PATHS, NOT_FOUND_PATH]) {
  test(`${path}: the html carries the security headers`, async ({ request }) => {
    const response = await request.get(path);
    const headers = response.headers();
    expect(headers['content-type']).toContain('text/html');
    const csp = headers['content-security-policy'] ?? '';
    for (const directive of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'none'"]) {
      expect(csp, 'Content-Security-Policy').toContain(directive);
    }
    expect(headers['strict-transport-security']).toMatch(/^max-age=\d{7,}/);
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
  });
}

/** The page's RSC payload file: `/` is `/index.txt`, `/work` is `/work.txt`. */
const payloadOf = (path: string): string => (path === '/' ? '/index.txt' : `${path}.txt`);

for (const path of PATHS) {
  test(`${payloadOf(path)}: the RSC payload is kept out of search`, async ({ request }) => {
    const response = await request.get(payloadOf(path));
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toBe('noindex');
  });
}

for (const file of ['/llms.txt', '/robots.txt']) {
  test(`${file}: stays indexable`, async ({ request }) => {
    const response = await request.get(file);
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toBeUndefined();
  });
}

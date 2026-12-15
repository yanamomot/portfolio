// Serves the static export (out/) the way Vercel does: clean URLs (/work -> work.html), 404.html with status 404 for
// unknown paths, and the headers of vercel.json (so the Content-Security-Policy is exercised). Usage: node tests/serve.mjs <port>
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const port = Number(process.argv[2]);
if (!Number.isInteger(port)) throw new Error('usage: node tests/serve.mjs <port>');

const root = resolve('out');
const rules = JSON.parse(readFileSync('vercel.json', 'utf8')).headers.map(({ source, headers }) => ({
  pattern: new RegExp(`^${source}$`),
  headers,
}));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.pdf': 'application/pdf',
};

/* Vercel injects these at deploy time (Web Analytics, Speed Insights); here they are empty scripts, so pages load them
   the same way without sending anything. */
const VERCEL_SCRIPTS = new Set(['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js']);

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** The file a URL path maps to: the file itself, `<path>.html` or `<path>/index.html`. */
const find = (pathname) => {
  const base = normalize(join(root, decodeURIComponent(pathname)));
  if (!base.startsWith(root)) return undefined;
  return [base, `${base}.html`, join(base, 'index.html')].find(isFile);
};

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  if (VERCEL_SCRIPTS.has(pathname)) {
    res.writeHead(200, { 'Content-Type': types['.js'] }).end('');
    return;
  }
  const found = find(pathname);
  const file = found ?? find('/404');
  if (!file) {
    res.writeHead(500).end('out/ has no 404.html: run the build first');
    return;
  }
  const headers = { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' };
  for (const { pattern, headers: list } of rules) {
    if (pattern.test(pathname)) for (const { key, value } of list) headers[key] = value;
  }
  res.writeHead(found ? 200 : 404, headers);
  res.end(readFileSync(file));
}).listen(port, () => console.log(`serving out/ on http://localhost:${port}`));

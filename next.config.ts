import type { NextConfig } from 'next';

/* A static export: `next build` writes the site to out/. The security headers live in vercel.json. */
const config: NextConfig = {
  output: 'export',
  experimental: { inlineCss: true },
};

export default config;

import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    /* No Content-Security-Policy on purpose: Next injects inline scripts (and the layout adds one) and a CSP needs
       per-request nonces to allow them; a static policy would break hydration. Add it with a nonce middleware later. */
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    return [
      { source: "/:path*", headers: security },
      {
        /* captures, tour data and sounds keep their file names when re-captured (no content hash), so not immutable:
           a day in the browser, a week of stale-while-revalidate, and a changed file shows up after the next visit */
        source: "/:dir(tours|erp|work)/:path*/:file(.+\\.(?:avif|webp|png|svg|json|mp3))",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  async redirects() {
    /* the CV file is public/cv.pdf */
    return [{ source: "/cv", destination: "/cv.pdf", permanent: false }];
  },
};

export default config;

# Portfolio of Yana Momot, Frontend Developer

My portfolio site at [yanamomot.vercel.app](https://yanamomot.vercel.app). It tells how I turn complex business rules into apps people use every day, through a full case study of a factory's ERP whose frontend I owned from the first commit.

The site's idea is my handwriting. A blue pen writes the main titles, underlines key phrases and circles the hard decision on a real screen. The pen is not a font or an animation library. Each letter is an SVG path, the finished drawing is rendered on the server, and a small script writes each mark once in the browser.

## How it is built

- **Next.js 15** (App Router) with **React 19** and **TypeScript** in strict mode, exported as a static site and hosted on Vercel.
- **The page works without JavaScript.** The text and the finished drawings are in the HTML, and the pen only adds the writing on top.
- **Accessible.** Colour pairs pass WCAG AA, there is a skip link and a visible focus ring, tap targets are at least 44px, and reduced motion shows every drawing already finished.
- **Light.** The JavaScript of every page is kept under a 120 KB gzip budget, checked on each build (`scripts/check-js-budget.mjs`).
- **Tested.** Playwright runs the pages in Chromium, WebKit and Firefox, covering the pen, navigation, links, SEO and structured data, security headers and the page without JavaScript.
- **Checked on every push.** GitHub Actions runs type checking, ESLint, Stylelint, the build, the budget and the tests (`.github/workflows/ci.yml`).
- **Documented.** `DESIGN.md` and `docs/design/` describe the design system, the pen, the layout and the rules for every text on the site.

The client of the case study is under NDA. The screens on the site are real, with customer names and order data replaced by demo data.

## Run it

Node.js 22.

```bash
npm ci
npm run dev        # local site
npm run typecheck
npm run lint       # ESLint and Stylelint
npm test           # build, JS budget, Playwright in three browsers
```

`npm test` needs the browsers once: `npx playwright install chromium webkit firefox`.

## Contact

[yana.momot.dev@gmail.com](mailto:yana.momot.dev@gmail.com) · [LinkedIn](https://www.linkedin.com/in/yana-momot)

# Portfolio site

Personal portfolio of Yana Momot, Frontend Developer. English only. Next.js 15 App Router, static export (`output: 'export'`), hosted on Vercel; security headers live in `vercel.json`.

@DESIGN.md
@docs/design/content.md
@docs/design/copy-substance.md
@docs/design/copy-wording.md
@docs/design/copy-process.md
@PRODUCT.md

`PRODUCT.md` is private and ignored by git (NDA details and where facts come from). If it is missing, ask Yana for it before writing about her work.

## Rules

- The copy in `src/content/` is approved by Yana. Do not rewrite it, and do not add new visitor-facing text (pages, alt texts, `llms.txt`, JSON-LD descriptions) without her decision: propose it and wait.
- NDA: never the client company's name, never personal data from the client's project, in text, screenshots, file names, URLs, metadata or commit messages. Only masked captures go into `public/`.
- The blue pen and its motion are the idea of the site. Do not cut them to win scores; keep the page complete without JavaScript (the pen only adds to it).
- `DESIGN.md` and `docs/design/` are current; if the code and a part disagree, fix the part.
- `public/Yana_Momot_Frontend_Developer_CV.pdf` is replaced only with the PDF of the updated CV.

## Commands

- `npm run dev`: local site.
- `npm run typecheck`, `npm run lint` (ESLint and the Stylelint geometry rules).
- `npm test`: builds for `http://localhost:4800`, checks the JS budget (120 KB gzip), runs Playwright in Chromium, WebKit and Firefox.
- A production build needs `NEXT_PUBLIC_SITE_URL` or Vercel's `VERCEL_PROJECT_PRODUCTION_URL`.

These checks run in CI on every push and pull request (`.github/workflows/ci.yml`). Before saying a change is done, run them locally and look at the affected pages on a phone width and a desktop width.

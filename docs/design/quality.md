# Accessibility and performance

## Accessibility

Text is `--i-print` (`#1b2140`) on `--i-paper` (`#e9eae5`) for body, `--i-print-soft` (`#545a73`) for small secondary text, and `--i-ink` (`#2441c4`) for the pen, links and focus. Computed contrast on the paper is 12.98:1 for print, 5.63:1 for soft print and 6.61:1 for ink, and 7.99:1 for white on ink (the skip link), all above the AA 4.5:1 for text. Check any new pair of colours for AA before using it; do not put `--i-print-soft` below 15px.

Keyboard: a skip link is the first Tab stop and lands on `<main>` (`app/layout.tsx`, `.skip-link` in `app/globals.css`). Focus is `--focus-ring` (2px, `--i-ink`) with a 3px offset (`:focus-visible`), 4px on links and menu items. The current page's link has `aria-current="page"`.

Touch: on a phone a target is at least 44px (`--tap`) high, and on a wider touch screen (a tablet, `pointer: coarse`) so are the actions in the page's text (`.action`). Primary and secondary actions get an invisible `::after` box that grows up and down to exactly `--tap`, and small links inside text get 12px vertical padding and a 12px box to each side (`::after`), so the text itself does not move (`src/ui/Links.module.css`). On a phone the byline's box takes the 4px below it and the rest above (`SiteHeader.module.css`). A new control on a phone gets the same treatment, and neighbours never share a target. Known limits: links inside a sentence (CV, email) are 18 and 36px wide, which WCAG 2.5.8 allows for inline text, and the short link CV is 30 to 32px wide because its neighbours' boxes meet it; every action and menu link is 44px. Actions that wrap onto rows are 20px apart on a phone so that two rows never share a target.

Text size: the page is checked at a browser default font of 200% (32px) at 320, 390, 768 and 1440px wide: text grows, there is no horizontal scroll, and the pen marks stay on their words.

Pen: every drawing is `aria-hidden`, with its words in the DOM as text. A step note has `role="note"`. Reduced motion leaves every drawing finished, and smooth scrolling is off (`app/globals.css`). Under forced colours (Windows contrast themes) the pen's strokes take the system's text colour, `CanvasText`, as the text does (`src/pen/pen.css`).

## Performance

The budget for first-load JavaScript is 120 KB gzip per page. `npm run budget` checks it on `out/` (`scripts/check-js-budget.mjs`) and `npm test` runs it between the build and the browser tests; run it after a change that adds a dependency or a client component. The pen is kept light for this reason: strokes are built on the server, there is one `IntersectionObserver` for all marks (`src/pen/inView.ts`), and of the pen only `Pen`, `PenMark` and the writer run in the browser. The other client code is the header's menu (`SiteHeader.tsx`), the error screens and Vercel's Analytics and Speed Insights (`app/layout.tsx`). A new dependency needs a reason and a measurement.

Layout shift stays near 0: the one measured shift is the font swap (CLS ≤ 0.014, `app/layout.tsx`). Drawings reserve their size before they are written (`aspect-ratio` and `width` from the lettering's own units in `HandTitle.tsx` and `HandNote.tsx`), the plate's room above the screen is part of the canvas from the start (`Plate.module.css`), and the font uses `display: swap`. Anything new that loads or draws late must reserve its box in the same way.

CSS is inlined (`experimental.inlineCss` in `next.config.ts`), so the first content arrives with the HTML. Images are served as AVIF and WebP with a long cache (`vercel.json`); below the first screen they are lazy.

The pen animates stroke dashes on the main thread, so a new mark is tested on a slow phone: the title must be visible within 1.5 s and must not be redrawn when the script arrives late (see [the pen](pen.md)).

The pen must never hide text. If a change would make words unreadable at any moment, with or without script, it does not ship.

## Code checks

`npm run typecheck` runs tsc in its strictest useful mode (`tsconfig.json`): `strict`, `noUncheckedIndexedAccess`, no unused locals or parameters, no implicit returns, no switch fall-through, `override` written out. `npm run lint` runs ESLint (`eslint.config.mjs`): Next.js's rules, the rules of hooks, and over all TypeScript typescript-eslint's `recommendedTypeChecked`, which reads the types to forbid `any`, a promise nobody handles and unused variables. CI (`.github/workflows/ci.yml`) runs both with `npm test` and only reads the repository. Fix what they report; a rule is loosened only with a comment saying why, as `prefer-const` is for a `let` an earlier closure reads.

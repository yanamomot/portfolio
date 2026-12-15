# The pen

The pen is the site's signature. It lives in `src/pen/`. This file says what it draws, when, and how to add a mark.

## What it draws

Title lettering (`HandTitle`), a short note in her hand (`HandNote`), an underline under a phrase of running text (`PenMark`, usually through `Underlined`), a loop with an arrow and a note over a region of a real screen (`Plate`), and the single loop around the "Truck plan" step (`Steps.tsx`). Every stroke is an SVG path with `pathLength="1"` and a `data-pen-stroke` attribute whose value is its kind: `note`, `underline`, `loop` or `arrow`.

The finished drawing is rendered on the server. The browser gets final paths and a small script that hides a mark and writes it once.

## Rules

One pen action per screen. The first screen of every page only writes its H1, and there is no loop on "Email me". Lower down, one gesture per section.

The pen never hides text. Every drawing is decorative (`aria-hidden`), and the words are in the DOM for screen readers and search: `HandTitle` keeps the title in a `visually-hidden` span, `HandNote` the note, `Plate` a "Handwritten note" paragraph.

Notes in her hand are short, lower-case, at most six words (`HandNote`, `PlateMark` in `Plate.tsx`), and add a judgement instead of repeating the text.

## Timing

All numbers are in `src/pen/penPlan.ts` and `src/pen/writer.ts`.

The hand has one speed, 1000 screen pixels per second (`PEN_PX_PER_SECOND`), so a long stroke takes longer and a short one stays quick. A flick is never shorter than 0.25 s. The order inside one mark is the mark, a 0.12 s lift, the arrow, a 0.2 s lift, then the note stroke after stroke at one steady speed. The mark and arrow ease with `cubic-bezier(0.4, 0, 0.3, 1)`, the note is linear. A whole mark takes at most 3 s (`PEN_MOST_SECONDS`); a longer plan is played faster, never cut. A root can set a shorter cap with `most`: H1s use `H1_MOST_SECONDS` (1.6 s), home passes 1.4 s.

A mark is written when its top passes 60 percent down the window (`VIEW_LINE` in `src/pen/inView.ts`). At the bottom of the page, every mark on screen counts as reached, so the last marks are never left empty. A mark wholly above the window (a reload mid-page) is shown finished. First-screen marks (`first`) are written after the web fonts are ready and a 250 ms beat (`FIRST_SCREEN_BEAT_MS`), one after another.

Stroke width at rest is `--pen-mark-width`, 1.75px, or 2px from 640px (`src/pen/pen.css`). A title draws its line in its own units instead (`--hand-stroke` times a pressure of ±6 %, `HandTitle.module.css`), so it scales with the title, and `Steps.module.css` sets 2.4px for the loop and 2.2px for its note.

## No script, reduced motion, slow phones

With no script the drawing is simply there, finished. With `prefers-reduced-motion: reduce`, `registerPen` returns at once and nothing is hidden (`writer.ts`); a switch to reduced motion mid-page finishes every live mark. On a slow phone the server's finished drawing is held back from the first paint only until the script arms it, and if the script is late or never comes it shows after 1.5 s (the inline script in `app/layout.tsx` adds `pen-late`; a timer, because WebKit holds back CSS animations while a page loads) and is not redrawn: a mark already visible on load is left as it is (`shownOnScreen`).

## How to add a mark

A phrase in running text: wrap it in `<Underlined>` (`src/pen/Underlined.tsx`). It stays on one line, so the line lies under all of it. The stroke is the calm wave (`underlineFor` in `src/pen/paths.ts`: the hand's first underline drawn 1.7 times longer and 0.7 as deep), at one size on every phrase: `PenMark` measures the phrase and draws the wave to its length rather than stretching one wave, so a short phrase is no wavier than a long one. When it is longer than its line (a 320 px phone, a large text setting, wider spacing from a reader's style sheet) `PenMark` marks it `data-broken`, lets it break and writes a stroke under each line, one after another (`penPlan.ts` sequences `underline` strokes); with no script the same stroke lies under every line as a background picture. The row's grid track is `minmax(0, 1fr)`, so a long phrase never widens its column. Under a figure with no descenders, set `--pen-underline-drop` to move the line closer (`PenMark.module.css`; the default is -6px).

A title: `<HandTitle as="h1" | "h2" size="display" | "title" text wide narrow />`. `wide` is the lines from 640px, `narrow` the lines on a phone; both default to `[text]` on one line, and the build fails if the drawn lines differ from `text`. Letters are spaced by their ink (`lettering` in `src/pen/letters.ts`): neighbours keep 6.5–13 letter units apart and every gap between words is 22 units from the last ink to the next, so no pair touches at any size. A mark wholly above or below its neighbour (an apostrophe beside a small letter) is held to 13 units across, not straight, so it is never drawn past the letter; `tests/letters.spec.ts` checks the letters stay in writing order. Pass `first` for an H1 on the first screen and `most` to cap its writing time.

A note beside something: `<HandNote text size="sm" | "md" | "lg" />`, at most six lower-case words.

A loop on a real screen: `<Plate src height alt crop cropPhone marks caption width />` (`src/pen/Plate.tsx`). Crops and marks are rectangles in source pixels of a 1920 px wide capture. Each mark is `{ at, note? }`, and a note gets an arrow down to the loop unless it sits closer than 24 px to it. The build fails if a crop leaves the capture or a mark leaves its crops. The loop is generated for the box by `handLoop` in `src/pen/shapes.ts`, seeded from the image path, so the same input gives the same drawing on server and client.

A loop around printed words: use the shared loop path `strokes.loop` from `src/pen/paths.ts`, inside a `Pen` root, as `Steps.tsx` does; the loop is sized to the words (`width: fit-content`, taller than the text, with the note 30px below) so it never crosses the letters.

A new kind of stroke needs its `data-pen-stroke` kind handled in `penPlan.ts`; any kind other than `arrow` and `note` is played as the mark itself. A drawing that is stretched with `preserveAspectRatio="none"` is redrawn in pixels by `writer.ts` so its line keeps one width.

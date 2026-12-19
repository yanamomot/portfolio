# The pen

The pen is the site's signature. It lives in `src/pen/`. This file says what it draws, when, and how to add a mark.

## What it draws

Title lettering (`HandTitle`), a short note in her hand (`HandNote`), an underline under a phrase of running text (`PenMark`, usually through `Underlined`), a loop with an arrow and a note over a region of a real screen (`Plate`), and the single loop around the "Truck plan" step (`Steps.tsx`). Every stroke is an SVG path with `pathLength="1"` and a `data-pen-stroke` attribute whose value is its kind: `note`, `underline`, `loop` or `arrow`.

The finished drawing is rendered on the server. The browser gets final paths and a small script that hides a mark and writes it once.

## Rules

One pen action per screen. The first screen of every page only writes its H1, and there is no loop on "Email me". Lower down, one gesture per section. The one exception is the rows of "How I work" on home (`Home.tsx`): each row underlines its own result, so a reader scanning the list sees every result, and the four underlines may share a screen. No other list repeats this.

The pen never hides text. Every drawing is decorative (`aria-hidden`), and the words are in the DOM for screen readers and search: `HandTitle` keeps the title in a `visually-hidden` span, `HandNote` the note, `Plate` a "Handwritten note" paragraph.

Notes in her hand are short, lower-case, at most six words (`HandNote`, `PlateMark` in `Plate.tsx`). A note never repeats the print on the same screen or the page's lead, word for word or in other words. It does one of three things: says what the text leaves out (what the circled thing means in practice, as "the factory builds from this one" on the recipe version), adds a new fact (as "all planners, one live plan" beside the truck plan step), or gives a short professional judgement or a curiosity that makes the reader look closer. It stays literal, with one reading, and true like any other copy. If no such note exists, leave it out and let the pen only mark.

An underline marks the result inside a sentence (`Underlined`), so it repeats by design; it falls on the phrase that carries the impact, not on a detail.

## What the pen says

The pen is the first thing the eye lands on, and on a quick scan it is often the only thing read. So whatever it writes, underlines or circles is the strongest message available at that spot, not just a correct one. Pick it by writing several candidates and keeping the one a reader should remember if they read nothing else there:

- An H1 carries the page's main claim about her (home, the case), plainly names the page where the reader needs to know where they are (Work, the 404), or on About greets the reader in her voice ("I'm Yana, nice to meet you. And you are?").
- An underline falls on the result that proves the paragraph: a number or the scale where there is one, otherwise the outcome. Not on a topic or a detail, and it reads on its own.
- A loop circles the spot on the real screen where her decision can be seen.
- A note is the strongest of the three kinds in Rules above for that spot: what it means in practice, the scale, or her part in it.

The rules for all copy hold here too: true, literal, one reading ([how it reads](copy-wording.md)). When the current text is already the strongest, it stays.

## Timing

All numbers are in `src/pen/penPlan.ts` and `src/pen/writer.ts`.

The hand has one speed, 1000 screen pixels per second (`PEN_PX_PER_SECOND`), so a long stroke takes longer and a short one stays quick. A flick is never shorter than 0.25 s. The order inside one mark is the mark, a 0.12 s lift, the arrow (its shaft, then its head), a 0.2 s lift, then the note stroke after stroke at one steady speed. The mark and arrow ease with `cubic-bezier(0.4, 0, 0.3, 1)`, the note is linear. A whole mark takes at most 3 s (`PEN_MOST_SECONDS`); a longer plan is played faster, never cut. Titles are faster than the hand and all at one pace, 1725 letter units per second (`TITLE_UNITS_PER_SECOND` in `HandTitle.tsx`, a small letter is 22 units): a title's time is its length in letters over the pace, so it is the same on a phone and a desktop, a short title is quick and a long one takes longer (the home H1 about 2 s, the closing title about 1 s). A fixed time per title made a long one race and a short one crawl.

A mark is written when its top passes 60 percent down the window (`VIEW_LINE` in `src/pen/inView.ts`). At the bottom of the page, every mark on screen counts as reached, so the last marks are never left empty. A mark wholly above the window (a reload mid-page) is shown finished. First-screen marks (`first`) are written after the web fonts are ready and a 250 ms beat (`FIRST_SCREEN_BEAT_MS`), one after another.

Stroke width at rest is `--pen-mark-width`, 2px at every window width (`src/pen/pen.css`). A title draws its line in its own units instead (`--hand-stroke` times a pressure of ±6 %, `HandTitle.module.css`), so it scales with the title, and a plate scales its own line with the plate (below). A note beside print has one size at every width: it never shrinks to fit; with `maxWidth` it is on one line where its place is wide enough and broken into lines where it is not.

## No script, reduced motion, slow phones

With no script the drawing is simply there, finished. With `prefers-reduced-motion: reduce`, `registerPen` returns at once and nothing is hidden (`writer.ts`); a switch to reduced motion mid-page finishes every live mark. On a slow phone the server's finished drawing is held back from the first paint only until the script arms it, and if the script is late or never comes it shows after 1.5 s (the inline script in `app/layout.tsx` adds `pen-late`; a timer, because WebKit holds back CSS animations while a page loads) and is not redrawn: a mark already visible on load is left as it is (`shownOnScreen`). That holds on load only: a page reached by a link has never been painted, so its marks are written as on a load, though `pen-late` stays on `<html>` (`onLoad` in `writer.ts`).

## How to add a mark

A phrase in running text: wrap it in `<Underlined>` (`src/pen/Underlined.tsx`). It stays on one line, so the line lies under all of it. The stroke is the calm wave (`underlineFor` in `src/pen/paths.ts`: the hand's first underline drawn 1.7 times longer and 0.7 as deep), at one size on every phrase: `PenMark` measures the phrase and draws the wave to its length rather than stretching one wave, so a short phrase is no wavier than a long one. When it is longer than its line (a 320 px phone, a large text setting, wider spacing from a reader's style sheet) `PenMark` marks it `data-broken`, lets it break and writes a stroke under each line, one after another (`penPlan.ts` sequences `underline` strokes); with no script the same stroke lies under every line as a background picture. The row's grid track is `minmax(0, 1fr)`, so a long phrase never widens its column. The line lies just under the descenders at any size and leading (the half-leading less 4px, `PenMark.module.css`).

A title: `<HandTitle as="h1" | "h2" size="display" | "title" text lines />`. Its size runs smoothly with the window, a small letter from 20px in a 360px window to 34px in a 1440px one for `display` and from 15px to 26px for `title`, held at the ends, and its line's weight runs with it (`HAND_SIZES` in `src/pen/handParams.ts`, shared with the link-preview images). It never shrinks to fit: `lines` lists ways to write it in lines, widest first, and the title shows the first that fits its column at its size, by a container query on itself. Only when even the last does not fit (a column under about 320px) is it scaled down. `lines` defaults to `[[text]]`, and the build fails if any way's lines differ from `text`. Letters are spaced by their ink (`lettering` in `src/pen/letters.ts`): neighbours keep 6.5–13 letter units apart and every gap between words is 22 units from the last ink to the next, so no pair touches at any size. A mark wholly above or below its neighbour (an apostrophe beside a small letter) is held to 13 units across, not straight, so it is never drawn past the letter; `tests/letters.spec.ts` checks the letters stay in writing order. Pass `first` for an H1 on the first screen; its pace is the titles' one (Timing). Lines start at the left; `align="center"` centres each under the widest, for a title in a centred block (the closing block).

A note beside something: `<HandNote text maxWidth />`, at most six lower-case words; pass `maxWidth` when one line would not fit the narrowest column (the truck plan note breaks after its comma).

A loop on a real screen: `<Plate src height alt crop cropPhone marks caption frames />` (`src/pen/Plate.tsx`). Crops and marks are rectangles in source pixels of a 1920 px wide capture. Each mark is `{ at, note? }`. The plate is drawn between a 320 and a 1280 px plate: at 320 it shows `cropPhone`, at 1280 `crop`, and everything on it (the view's zoom, the loop, the note's letters from 8.5 to 11.5 px, the pen's line from 1.5 to 2 px, the room above the screen) runs in a straight line between, so it scales smoothly and in proportion with no step. One image set holds both crops (`-view-<w>`). A note is on one line while it takes at most 62 % of the plate and in broken lines on a narrower one; its arrow, a shaft stretched to its length and a head, runs down to the loop. The build fails if a crop leaves the capture or a mark leaves its crops. The loop is generated for the box by `handLoop` in `src/pen/shapes.ts`, seeded from the image path, so the same input gives the same drawing on server and client.

A loop around printed words: use the shared loop path `strokes.loop` from `src/pen/paths.ts`, inside a `Pen` root, as `Steps.tsx` does; the loop is sized to the words (`width: fit-content`, taller than the text, with the note 30px below) so it never crosses the letters.

A new kind of stroke needs its `data-pen-stroke` kind handled in `penPlan.ts`; any kind other than `arrow` and `note` is played as the mark itself. A drawing that is stretched with `preserveAspectRatio="none"` is redrawn in pixels by `writer.ts` so its line keeps one width.

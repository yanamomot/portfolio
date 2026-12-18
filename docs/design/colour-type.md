# Colour and type

## Colour

All colours are custom properties on `:root` in `app/globals.css`. Nothing else in the CSS should introduce a colour of its own (Stylelint fails on it, see [tokens](tokens.md)). The places that cannot read a variable (the `themeColor`, the error screen, the social cards) use the literals of `src/lib/palette.ts`, and `tests/palette.spec.ts` checks they equal the CSS.

| Token | Value | Role |
| --- | --- | --- |
| `--i-paper` | `#e9eae5` | the page and `<html>` background, a calm cool stone grey; also the viewport `themeColor` in `app/layout.tsx` |
| `--i-rule` | `#cdcfc7` | hairlines (row borders, the caption rule) |
| `--i-print` | `#1b2140` | body text, a blue-black that belongs to the same ink as the pen |
| `--i-print-soft` | `#545a73` | captions, status lines, small secondary text |
| `--i-ink` | `#2441c4` | the pen, primary links, focus rings, text selection |

`--pen-mark-stroke` is set to `--i-ink`, so every pen stroke takes the pen's colour. The browser chrome takes a literal colour, so if `--i-paper` changes, `themeColor` in `app/layout.tsx` changes with it.

White is `--i-white` (`#ffffff`) and appears only as the background of a captured screen (`Plate.module.css`), as selected text and as the skip link's text on blue. The plate has a hairline ring and a soft shadow in print colour at low alpha (`--shadow-plate`, `rgb(27 33 64 / ...)`, the same blue-black as `--i-print`).

## Font

One family for everything printed: Atkinson Hyperlegible Next, a variable font loaded with `next/font/google` as `--font-atkinson` (`app/layout.tsx`), `display: swap`, fallback `system-ui, sans-serif`. It is licensed under SIL OFL 1.1. Three weights: 400 for text, 600 for titles, names, `b` and `strong`, the skip link and secondary links, 700 only for the one blue action (Email me). Titles stand apart by size, not by a weight of their own.

Handwriting is never a font. It is vector letters built on the server by `src/pen/letters.ts`.

## Scale

Sizes are tokens in rem (`--fs-*`, named by px at the default 16px) and follow the browser's font size. Six sizes, each with one role: 15 small print (captions, labels, the footer's column names), 18 body, 20 the lead, actions and row titles on a phone, 22 the lead and actions, 24 row titles and the menu panel's pages, 34 the error screen's printed title. Body text is 18px with line-height 1.6 at every width (`app/globals.css`). Line-heights: 1.3 titles and actions, 1.4 the one-line header, 1.5 the lead and all 15px text, 1.6 body.

| Use | Desktop | Phone | File |
| --- | --- | --- | --- |
| lead, big text, actions | 22 | 20 | `Home.module.css`, `Closing.module.css` |
| row title (print) | 24, weight 600 | 20 | `Row.module.css` |
| row body | 18, line-height 1.6 | 18 | `Row.module.css` |
| header | 18 | 15 | `SiteHeader.module.css` |
| footer links | 18 | 18 | `SiteFooter.module.css` |
| captions, status, the footer's column names | 15 | 15 | `Plate.module.css`, `Home.module.css`, `SiteFooter.module.css` |

Headings are weight 400 by default (`app/globals.css`), 600 for the printed row titles and the error screen's title, all with `text-wrap: balance`. Paragraphs, list items, captions and quotes use `text-wrap: pretty` (`app/globals.css`). Links are underlined with `text-underline-offset` 3px, or 6px for primary and secondary actions.

The hand's size is set per title in letter units, where a small letter is 22 units high (`src/pen/HandTitle.module.css`, `HandNote.module.css`). The 22 is the unit of the lettering, not a font size.

| Hand | Small letter on screen | Line weight |
| --- | --- | --- |
| H1, `display` (About's longer greeting is a `title`) | from 20px in a 360px window to 34px in a 1440px one, smoothly, held at the ends (rem, so it grows with the font) | from 2.8px to 4px |
| section title, `title` | from 15px to 26px, the same way | from 2px to 3px |
| note | 12.5px | the pen's own (below) |

A title's line weight is part of the drawing (`--hand-stroke`, in letter units): where a narrow window shrinks a title below its size, the line shrinks with it, so the letters keep one weight at every width.

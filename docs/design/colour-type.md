# Colour and type

## Colour

All colours are custom properties on `:root` in `app/globals.css`. Nothing else in the CSS should introduce a colour of its own (Stylelint fails on it, see [tokens](tokens.md)). The places that cannot read a variable (the `themeColor`, the error screen, the social cards) use the literals of `src/lib/palette.ts`, and `tests/palette.spec.ts` checks they equal the CSS.

| Token | Value | Role |
| --- | --- | --- |
| `--i-paper` | `#e9eae5` | the page and `<html>` background, a calm cool stone grey; also the viewport `themeColor` in `app/layout.tsx` |
| `--i-rule` | `#cdcfc7` | hairlines (row borders, the caption rule) |
| `--i-print` | `#1b2140` | body text, a blue-black that belongs to the same ink as the pen |
| `--i-print-soft` | `#545a73` | captions, status lines, small secondary text |
| `--i-ink` | `#2441c4` | the pen, primary links, focus rings, the current menu item, text selection |

`--pen-mark-stroke` is set to `--i-ink`, so every pen stroke takes the pen's colour. The browser chrome takes a literal colour, so if `--i-paper` changes, `themeColor` in `app/layout.tsx` changes with it.

White is `--i-white` (`#ffffff`) and appears only as the background of a captured screen (`Plate.module.css`), as selected text and as the skip link's text on blue. The plate has a hairline ring and a soft shadow in print colour at low alpha (`--shadow-plate`, `rgb(27 33 64 / ...)`, the same blue-black as `--i-print`).

## Font

One family for everything printed: Atkinson Hyperlegible Next, a variable font loaded with `next/font/google` as `--font-atkinson` (`app/layout.tsx`), `display: swap`, fallback `system-ui, sans-serif`. It is licensed under SIL OFL 1.1. Weights used in the CSS are 400 for body, 500 for `b` and `strong` and the skip link, 600 for emphasis and the byline name, 650 for row titles, 700 for primary links.

Handwriting is never a font. It is vector letters built on the server by `src/pen/letters.ts`.

## Scale

Sizes are tokens in rem (`--fs-*`, named by px at the default 16px) and follow the browser's font size. Body text is 19px (`--fs-19`) with line-height 1.6 and 18px under 640px (`app/globals.css`). The scale is 15, 18, 19, 20, 22, 24, 26 and 34; the line-heights are 1.3, 1.4, 1.5 and 1.6. The sizes in use, in px at the default, are 15, 18, 22 and 24 on desktop, and on a phone 15, 18, 19 and 20, with the lead and action lines stepping down from 22 to 19 and 20.

| Use | Desktop | Phone | File |
| --- | --- | --- | --- |
| lead, big text, actions | 22 | 19 (lead), 20 (actions) | `Home.module.css`, `Closing.module.css` |
| row title (print) | 24, weight 650 | 20 | `Row.module.css` |
| row body | 18, line-height 1.6 | 18 | `Row.module.css` |
| header | 18 | 15 | `SiteHeader.module.css` |
| captions, status, footer | 15 | 15 | `Plate.module.css`, `Home.module.css`, `SiteFooter.module.css` |

Headings are weight 400 with `text-wrap: balance`. Paragraphs, list items, captions and quotes use `text-wrap: pretty` (`app/globals.css`). Links are underlined with `text-underline-offset` 3px, or 5px for menu and primary actions.

The hand's size is set per title in letter units, where a small letter is 22 units high (`src/pen/HandTitle.module.css`, `HandNote.module.css`). The 22 is the unit of the lettering, not a font size.

| Hand | Small letter on screen | Line weight |
| --- | --- | --- |
| H1, `display` | 34px; 28px up to 1180px; 20px under 640px (rem, so they grow with the font) | 4px; 3.5px; 2.8px |
| section title, `title` | 26px; 15px under 640px | 3px; 2px |
| note `sm`, `md`, `lg` | 10px, 12.5px, 20px | the pen's own (below) |

A title's line weight is part of the drawing (`--hand-stroke`, in letter units): where a narrow window shrinks a title below its size, the line shrinks with it, so the letters keep one weight at every width.

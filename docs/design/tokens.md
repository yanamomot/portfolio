# Tokens, units and the CSS gate

## Where values live

Every size, space, radius, line weight, weight, tracking, measure, shadow, photo tone, timing and colour used by a component is a custom property in the first `:root` block of `app/globals.css` (the second only gives a phone a lower `--header-h`), or a documented local token inside one module (`--arrow` and `--loop-*` in `Steps.module.css`, `--gutter` and `--edge` in `SiteFrame.module.css`, `--panel-edge` in `SiteHeader.module.css`, `--plate-w`, `--ink-bleed` and `--note-*` in `Plate.module.css`). A module does not write a raw number for these.

| Family | Tokens | What they are |
| --- | --- | --- |
| type | `--fs-15` … `--fs-34` (6 sizes), `--lh-13` … `--lh-16` (4), `--fw-400`, `--fw-600`, `--fw-700`, `--ls-tight`, `--measure` | sizes in rem, each named by its px at the default 16px; line-heights as plain numbers; three weights; the row titles' tracking; the longest line of text (62ch) |
| space | `--sp-2` … `--sp-200`, `--frame-w`, `--panel-w` | margins, paddings, gaps, offsets, in rem, named by px at the default; the content's widest (80rem) and the tablet menu panel (24rem) |
| lines and radii | `--hairline`, `--radius-2`, `--radius-pill`, `--radius-round`, `--focus-ring`, `--icon-line` | the few values that stay in px, the circle of an avatar, the menu icon's line in its own units |
| surface | `--shadow-plate`, `--i-white`, `--photo-tone`, `--portrait-phone` | the screen plate's ring and shadow, white, the photos' tone, a portrait's share of a phone's column |
| motion | `--motion-panel` | the menu panel and its backdrop; the pen's timing is set from script (`writer.ts`) |
| header and page | `--header-h`, `--i-scrim`, `--pen-half-leading` | the header's height (one space step), the page dimmed behind the menu panel, the gap under the glyphs in a line box |
| touch | `--tap` | 44px, in px because a fingertip does not follow the font size |

The names carry the px value, so a token's name says what it is. The scale has been merged once (17 and 17.5 into 18, 21 into 20; 14, 18, 28, 30, 152 into the next step; radius 3 into 2; four line-heights), so a value that is not in the lists above is not allowed. What is still close: 18, 20, 22 and 24 in type, and 2, 3, 4 and 6 in space, which are optical nudges (underline offsets, label alignment) and not steps of a rhythm.

## Units

Font sizes, spacing and everything tied to text are in rem or em, so the page follows the browser's font setting. That includes the hand: `--hand-unit` and `--note-unit` (set by `HandTitle.tsx` and in `HandNote.module.css`) are rem, so a title or a note grows with the text, and the loop and underline offsets (`Steps.module.css`, `PenMark.module.css`) are rem too. Media queries are in em (`39.99875em` is 639.98px, `53.99875em` is 863.98px, `73.75em` is 1180px, `40em` is 640px), so the layout folds by text size as well as by window width.

Left in px, each with a comment in the code: the pen's line weights (`--pen-mark-width`, a line and not a size), `--hand-stroke` (a coordinate inside the drawing, which must not grow a second time), `--gutter`, `--edge` and the portrait widths (page geometry), `--tap`, borders and radii. TypeScript colours come from one module, `src/lib/palette.ts`; `tests/palette.spec.ts` fails if it differs from `app/globals.css`.

## Stylelint

`npm run lint:css` (part of `npm run lint` and of `npm test`) uses `stylelint.config.mjs`, built-in rules only. It forbids hex, named and functional colours outside `app/globals.css`; any px unit (also in custom properties and media queries) outside `app/globals.css`; media queries whose width is not in em; a literal length in font-size, line-height, margin, padding, gap, inset, radius, shadow, outline-offset and underline properties; and, since the geometry audit of 2026-12-17, a literal font-weight, letter-spacing, text-indent, width or height (also ch), filter function, transition or animation duration, or stroke-width. A real exception is a `stylelint-disable-next-line <rule> -- <reason>` comment on the line; do not loosen the config.

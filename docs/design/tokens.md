# Tokens, units and the CSS gate

## Where values live

Every size, space, radius, line weight, shadow and colour used by a component is a custom property in the second `:root` block of `app/globals.css`, or a documented local token inside one module (`--arrow` and `--loop-*` in `Steps.module.css`, `--gutter` and `--edge` in `SiteFrame.module.css`). A module does not write a raw number for these.

| Family | Tokens | What they are |
| --- | --- | --- |
| type | `--fs-15` … `--fs-34` (8 sizes), `--lh-13` … `--lh-16` (4) | sizes in rem, each named by its px at the default 16px; line-heights as plain numbers |
| space | `--sp-2` … `--sp-200` | margins, paddings, gaps, offsets, in rem, named by px at the default |
| lines and radii | `--hairline`, `--radius-2`, `--radius-pill`, `--focus-ring` | the few values that stay in px |
| surface | `--shadow-plate`, `--i-white` | the screen plate's ring and shadow, white |
| touch | `--tap` | 44px, in px because a fingertip does not follow the font size |

The names carry the px value, so a token's name says what it is. The scale has been merged once (17 and 17.5 into 18, 21 into 20; 14, 18, 28, 30, 152 into the next step; radius 3 into 2; four line-heights), so a value that is not in the lists above is not allowed. What is still close: 18, 19 and 20 in type, and 2 to 6 and 10 in space, which are optical nudges (underline offsets, label alignment) and not steps of a rhythm.

## Units

Font sizes, spacing and everything tied to text are in rem or em, so the page follows the browser's font setting. That includes the hand: `--hand-unit` and `--note-unit` (`HandTitle.module.css`, `HandNote.module.css`) are rem, so a title or a note grows with the text, and the loop and underline offsets (`Steps.module.css`, `PenMark.module.css`) are rem too. Media queries are in em (`39.99875em` is 639.98px, `73.75em` is 1180px, `40em` is 640px), so the layout folds by text size as well as by window width.

Left in px, each with a comment in the code: the pen's line weights (`--pen-mark-width`, a line and not a size), `--hand-stroke` (a coordinate inside the drawing, which must not grow a second time), `--gutter`, `--edge` and the portrait widths (page geometry), `--tap`, borders and radii. TypeScript colours come from one module, `src/lib/palette.ts`; `tests/palette.spec.ts` fails if it differs from `app/globals.css`.

## Stylelint

`npm run lint:css` (part of `npm run lint` and of `npm test`) uses `stylelint.config.mjs`, built-in rules only. It forbids hex, named and functional colours outside `app/globals.css`; any px unit (also in custom properties and media queries) outside `app/globals.css`; media queries whose width is not in em; and a literal length in font-size, line-height, margin, padding, gap, inset, radius, shadow, outline-offset and underline properties. A real exception is a `stylelint-disable-next-line <rule> -- <reason>` comment on the line; do not loosen the config.

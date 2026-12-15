# Layout

## Frame

Every page sits in `SiteFrame` (`src/site/SiteFrame.module.css`): one 12-column grid, 1280px wide at most, centred, with a side margin (`--edge`) and a column gap (`--gutter`) that change with the width.

| Width | `--edge` | `--gutter` | Top padding |
| --- | --- | --- | --- |
| above 1180px | 80px | 32px | 56px |
| up to 1180px | 48px | 24px | 56px |
| under 640px | 20px | 24px | 28px |

The frame's maximum width is `80rem + 2 * --edge`, so the content is 1280px wide whatever the margin. Sections lay their own columns on the 12 with `grid-template-columns: repeat(12, minmax(0, 1fr))` and `column-gap: var(--gutter)`.

## Breakpoints

There are two, and the CSS uses only these, written in em so they follow the browser's font size: 73.75em (`max-width: 73.75em`, 1180px at the default) where the multi-column layouts fold, and 39.99875em (`max-width: 39.99875em`, 639.98px, "under 640") for the phone. The pen's own CSS uses `min-width: 40em` for the thicker stroke, which is the same line. Two small rules use `19.99em` (under 320px at the default, so only a large font on a phone): a phrase that cannot fit a line may break (`Underlined.module.css`, `PenMark.module.css`). A new layout should not add a third breakpoint without a reason.

## Columns

A printed row (`src/site/Row.module.css`) is a hairline on top, then a head over columns 1 to 4, a body over 5 to 9 (or 5 to 10 when `wide`) and an aside over 10 to 12. The body's paragraphs are at most 62ch wide. The home page's lead sits in columns 1 to 4, the quote in 6 to 9 and the contact block in 10 to 12 (`Home.module.css`); up to 1180px the lead and quote take 6 columns each and the contact block goes full width below. Under 640px everything is one column, and on the home page the way to reach her comes before the quote so it stays on the first screen.

## Air

Space between sections is large on purpose, one thought per screen. On desktop a section starts 160px or 200px below the previous one (`padding-block-start` in `Home.module.css`, `Case.module.css`), decisions in the case study are 96px apart and 160px when a screen sits between them (`Case.module.css`). On a phone these become 96px and 120px. Inside a section the gaps are 16 to 48px. Do not tighten the large gaps to fit more on a screen.

## Plates

A captured screen is as wide as the grid, `min(1280px, 100vw - 160px)` (`PLATE_WIDTH` in `src/site/Case.tsx`). Its caption sits under it with a 12px gap, a hairline above, and the rule is as long as the caption and no longer (`width: fit-content`, at most 60ch, `Plate.module.css`). Under 640px a plate can use a separate phone crop so the screen stays readable.

## Header and footer

The header is a byline on the left and three links on the right (`NAV` in `src/content/common.ts`: Work, About, Contact), wrapping to a column under 640px (`SiteHeader.module.css`). The current page's link is blue and underlined (`aria-current="page"`). The footer is one 15px line.

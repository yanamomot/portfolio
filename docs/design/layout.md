# Layout

## Frame

Every page sits in `SiteFrame` (`src/site/SiteFrame.module.css`): one 12-column grid, 1280px wide at most, centred, with a side margin (`--edge`) and a column gap (`--gutter`) that change with the width.

| Width | `--edge` | `--gutter` | Header |
| --- | --- | --- | --- |
| above 1180px | 80px | 32px | 80px |
| up to 1180px | 48px | 24px | 80px |
| under 640px | 20px | 24px | 72px |

Nothing sits above the header: the frame has no top padding, and the header's own height (`--header-h`, `globals.css`) is the space at the top. The page starts 48px below the header, 32px on a phone (`margin-block-end` in `SiteHeader.module.css`).

The frame's maximum width is `80rem + 2 * --edge`, so the content is 1280px wide whatever the margin. Sections lay their own columns on the 12 with `grid-template-columns: repeat(12, minmax(0, 1fr))` and `column-gap: var(--gutter)`.

## Breakpoints

There are three, written in em so they follow the browser's font size: 73.75em (`max-width: 73.75em`, 1180px at the default) where the multi-column layouts fold, 53.99875em (`max-width: 53.99875em`, under 864px) where the header's line gives way to the menu button (`SiteHeader.module.css`), and 39.99875em (`max-width: 39.99875em`, 639.98px, "under 640") for the phone. `min-width: 40em` is the same line seen from above (the recommendations side by side on About, the grown touch targets on a tablet). Two small rules use `19.99em` (under 320px at the default, so only a large font on a phone): a phrase that cannot fit a line may break (`Underlined.module.css`, `PenMark.module.css`). A new layout should not add a fourth breakpoint without a reason.

## Columns

A printed row (`src/site/Row.module.css`) is a hairline on top, then a head over columns 1 to 4, a body over 5 to 9 (or 5 to 10 when `wide`), and below them, when a row has one, a screen across all 12 (`below`). The body's paragraphs are at most 62ch wide. The home page's lead sits in columns 1 to 4, the quote in 5 to 8 and the contact block in 10 to 12 (`Home.module.css`); up to 1180px the lead and quote take 6 columns each and the contact block goes full width below. Under 640px everything is one column, and on the home page the way to reach her comes before the quote so it stays on the first screen.

## Air

Space between sections is large on purpose, one thought per screen. On desktop a section starts 160px or 200px below the previous one (`padding-block-start` in `Home.module.css`, `Case.module.css`), decisions in the case study are 96px apart and 160px when a screen sits between them (`Case.module.css`). On a phone these become 96px and 120px. Inside a section the gaps are 16 to 48px. Do not tighten the large gaps to fit more on a screen.

## Plates

A captured screen is as wide as the grid, `min(1280px, 100vw - 160px)` (`PLATE_FRAMES` in `src/site/Case.tsx`). Its caption sits under it with a 12px gap, a hairline above, and the rule is as long as the caption and no longer (`width: fit-content`, at most `--measure`, 62ch, `Plate.module.css`). Under 640px a plate can use a separate phone crop so the screen stays readable.

## Header and footer

The header is sticky, one line on the page's paper, 80px tall (72px on a phone: `--header-h` in `globals.css`, one spacing token, with the line in its middle and no frame padding above it), and a hairline rule shows under it once the page scrolls (where scroll-driven animations exist). Its paper also reaches a whole window up (`::before`), because iOS 26 Safari draws the page under its status bar and address bar, above the header, and the scrolled text would show there. Every rule on the site, the header's, the rows' and the footer's, is as wide as the text column: one line, one length. From 54em it holds the byline on the left and, on the right, the four pages (`NAV` in `src/content/common.ts`: Home, Work, About, Contact) and Download CV, the recruiter's first step, underlined in print weight 600 as on the pages (`CvLink`), so the page keeps its one blue action, Email me. Under a pointer a link turns blue, as everywhere on the site (`@media (hover: hover)`, so a tap leaves nothing stuck). The current page looks as the others: its handwritten title says where the reader is, and `aria-current` tells a screen reader. Narrower, it holds the byline and a menu button: three lines, 24px, 1.5 thick, in the text's colour with round ends, in a square 44px target (`--tap`), named «Menu» for screen readers. The menu button opens a modal `<dialog>` on the same paper, the page behind it dimmed a little (`--i-scrim`): a 24rem column on the right edge of a tablet (a hairline at its left, the byline stays in sight beside it) and the whole screen of a phone. Its top line lies where the header's is, so the close button, a cross named «Close menu», lands on the three lines; below come the four pages at 24px and 48px under them, with no caption (the space tells the groups apart), the ways to reach her in a column at 20px: Email me, Download CV, LinkedIn, GitHub (`.actions`), Email me the panel's one blue word. Esc, a click beside the panel, a link or Back closes it; the page under it does not scroll (`SiteHeader.tsx`, `SiteHeader.module.css`). The pattern follows clearly.design. `scroll-padding-top` in `globals.css` keeps a jump to a section or a focused control below the header. The footer is the menu panel laid out across the page's foot (`SiteFooter.tsx`): the byline at 18px on the left, then two columns at 18px, each under a small grey caption: the four Pages (blue under a pointer, as the header's) and Get in touch (Email me in blue, Download CV underlined, then LinkedIn and GitHub, as in the menu panel and on the first screen), their rows on the same lines. On a desktop the two columns stand on the page's 12-column grid, from its 7th and 9th column, so they keep off the right edge; on a tablet they sit at the right edge. On a phone the byline is above and the two columns are two equal halves, so the second starts in the middle.

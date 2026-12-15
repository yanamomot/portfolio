# Idea and principles

The site is a static export (`next.config.ts`, `output: "export"`) of five pages: home, work, one case study, about and contact (`ROUTES` in `src/content/common.ts`), plus a 404 and an error screen. It has one action: an email to the owner, with a 30-minute booking call beside it (`CONTACTS`, `BOOKING_LABEL`).

## The two voices

Her hand is display type. The H1 of each page and a few section titles are written with the pen's own letters (`src/pen/letters.ts`), never with a handwriting font. All other text is set in one print face, small and even. The hand is large and lively, the print is plain and exact, and the page lives on the gap between them.

## Rules that keep it coherent

The pen writes only the page H1s, "How I work", "What I decided" and "Write to me". Decision and project titles stay in print, because six handwritten titles in a row would make the hand worth less.

One pen action per screen. On the home page's first screen the pen only writes the H1; there is no loop around "Email me". Further down, the pen has one gesture per section: an underline on a phrase, or the loop around "Truck plan" in the step strip.

The pen shows a real thing. Screens in the case study are real captures with demo data, cropped to what the text is about, and the pen circles the zone where the decision lies. A pen note never repeats the text next to it. It is a short professional judgement, such as "looks simple. it isn't.", or it is left out and the pen only marks.

Only one colour besides paper and print exists, the blue of the pen (`--i-ink`). There is no dark theme: `colorScheme` is `light` in `app/layout.tsx`.

Printed parts are shared. Rows, the closing block, links and the step strip each live once (`src/site/Row.tsx`, `Closing.tsx`, `src/ui/Links.tsx`, `Steps.tsx`) and pages compose them. A new page uses them before it invents markup.

## What stays out

No icons in the step strip, no hamburger menu (the header holds three links on every width), no gradients, no second accent colour, no fonts for handwriting, no pen on every heading. Check a new idea against the list above before building it.

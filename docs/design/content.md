# Content and copy

## Where texts live

All site copy is in `src/content/` (`common.ts`, `home.ts`, `work.ts`, `case.ts`, `about.ts`, `contact.ts`, `lost.ts`, `testimonials.ts`). Components in `src/site/` take their words from there and carry none of their own, apart from the labels of one-off controls. Every internal link comes from `ROUTES` in `common.ts`. When a page's text changes, change the content file, not the component.

The site is in English only (`<html lang="en">` in `app/layout.tsx`). The owner's role is "Frontend Developer" (`ROLE` in `common.ts`). The contact action is an email with a fixed subject, and the second action is a booking link labelled "Book a 30-minute call" (`BOOKING_LABEL`).

## Writing

Write plain sentences about work that happened, with facts that the owner can stand behind. Numbers and claims come from real sources and are not invented. Use the first person or the owner's name as the page already does, and keep a page in one voice.

Use no em dash as a pause. Use a comma, a full stop or brackets. Use an en dash in ranges, as in "Oct 2024 – Nov 2026" (`src/content/case.ts`, `work.ts`). A range inside a phrase that must not break, such as "2–3 hours", carries word joiners around the dash so it never splits across lines (`src/content/work.ts`).

Avoid text that reads as machine-written: no stacks of bullets with a bold label, no colon-led fragments where a sentence works, no stock words such as "robust" or "seamless".

## NDA

Two rules of the client's NDA apply everywhere: text, screenshots, file names, URLs and metadata.

1. The name of the client company never appears. The site says "a mattress factory" and "the factory".
2. No personal data of real people from the client's project appears: names, phone numbers, emails, addresses, customer codes. Order codes and "Customer N" in the screens are demo data. Recommendations are shown with their authors' names and roles, as the authors published them on LinkedIn.

Screens are real captures of the app with demo data, and anything that could identify the client or a person is masked in the capture. A caption says so in plain words, for example "Truck planner, real screen, demo data." (`Plate.tsx`, prop `caption`). A new capture is checked for names, logos and addresses before it is added to `public/`.

## Images

Captures are 1920 px wide with a `Picture` wrapper (`src/ui/Picture.tsx`) and are cropped with `Plate`, not pre-cropped, so the crop is data and can differ on a phone. Link-preview cards are drawn by `src/og/ogImage.tsx` (1200 × 630): who at the top (her name in bold, then the role), the title written in her hand, a proof line under it. Home, work, about and contact share one card, and the case study has its own.

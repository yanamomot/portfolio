# Content

## Where texts live

All site copy is in `src/content/` (`common.ts`, `home.ts`, `work.ts`, `case.ts`, `about.ts`, `contact.ts`, `lost.ts`, `testimonials.ts`). Components in `src/site/` take their words from there and carry none of their own, apart from the labels of one-off controls. Every internal link comes from `ROUTES` in `common.ts`, and so does every fact more than one place states: her name and role (`BRAND`, `ROLE`, `pageTitle`), the job's dates (`JOB_END` and the periods), the portrait (`PORTRAIT`), the languages and country with their codes for the structured data, and the email (`mailtoHref`). Use them, never retype them, so a changed fact changes everywhere at once. When a page's text changes, change the content file, not the component.

The site is in English only (`<html lang="en">` in `app/layout.tsx`). The owner's role is "Frontend Developer" (`ROLE` in `common.ts`). The contact action is an email with a fixed subject, and the second action beside it is Download CV.

## Writing

The rules for the copy itself are in three parts: [what goes on the site](copy-substance.md), [how it reads](copy-wording.md) and [changing a text](copy-process.md).

## NDA

Two rules of the client's NDA apply everywhere: text, screenshots, file names, URLs and metadata.

1. The name of the client company never appears. The site says "a mattress factory" and "the factory".
2. No personal data of real people from the client's project appears: names, phone numbers, emails, addresses, customer codes. Order codes and "Customer N" in the screens are demo data. Recommendations are shown with their authors' names and roles, as the authors published them on LinkedIn.

Screens are real captures of the app with demo data, and anything that could identify the client or a person is masked in the capture. A caption says so in plain words, for example "Truck planner, real screen, demo data." (`Plate.tsx`, prop `caption`). A new capture is checked for names, logos and addresses before it is added to `public/`.

## Images

Captures are 1920 px wide at the source and their crops are data in `Plate` (`crop`, `cropPhone`), so a phone can show a different part. One view is exported per capture, the smallest rectangle holding both crops, at the widths in `VIEW_WIDTHS` (`src/pen/Plate.tsx`, 1280 to 3200 px, AVIF and WebP, `-view-<w>` files in `public/work/`), and `Plate` zooms into it with the `Picture` wrapper (`src/ui/Picture.tsx`). A changed crop needs the view exported again, with the script kept outside the repo next to the masked captures (the repo holds only the results): cut the smallest rectangle holding both crops from the 1920 px capture and save it at each width in `VIEW_WIDTHS` as AVIF and WebP (`<name>-view-<w>`). Link-preview cards are drawn by `src/og/ogImage.tsx` (1200 × 630): who at the top (her name in bold, then the role), the title written in her hand, a proof line under it. Home, work, about and contact share one card, and the case study has its own.

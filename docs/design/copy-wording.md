# Copy: how it reads

What a text says is decided in [Copy: what goes on the site](copy-substance.md). This part is about the words.

## Tone

Lighter than the CV, still corporate. Short, plain sentences a reader in Finland reads in their second language. Prefer the easy word: "Off work", not "Outside work". The site may hook the reader at once (the home H1 does), but through a concrete claim, never through a pun or a teaser. Use the first person, or her name where the page already does (the summary in `common.ts` says "She"), and keep one voice on a page.

## Literal, with one reading

- A sentence says exactly what happened. An image is allowed only when every reader gets it at once, with one meaning ("the code behind a screen"). An image that has to be worked out or can be read two ways is out ("the problem comes before the screen", "the next one starts here"). A plain contrast that every reader gets is fine, as in How I work ("Found before the code, a gap costs a question. Found after release, it costs a rework.").
- Read each sentence for a second, wrong meaning. "Five projects build from one design system" suggests one shared system; each project has its own, so it became "each of five projects".
- Keep scope words exact: "each", "every", "all", "only", "never" are facts, not style.

## Not every sentence starts with "I"

The site is first person, but a run of "I…" headings and openers reads as self-praise and as monotone. Headings state a principle or a result:

- How I work: "Understand the business before the code.", "Keep each business rule in one place."
- Case decisions: "5. Weak Wi-Fi no longer loses scans", "3. Old orders keep the recipe they were built from"

Inside a paragraph, open with the situation or the result where it reads naturally ("On the order editor, 11 of my 14 questions changed the specification").

## Punctuation and machine tells

- No em dash as a pause; use a comma, a full stop or brackets. An en dash only in ranges, as in "Oct 2024 – Nov 2026". A range inside a phrase that must not break carries word joiners around the dash so it never splits across lines.
- No triads by habit (three adjectives, three parallel clauses). Use the count the facts have.
- No colons in the copy, in headings, alt texts and link previews too (a label beside its value in a facts list, such as "Role" and "Frontend Developer", is layout, not copy): a colon that introduces an explanation or a list reads as machine-written. Write it as plain sentences, or join with a comma, "and", "so" or "because" ("…opens faster, because each screen loads only what it needs").
- No semicolons either, in the copy, in quotes we translate and in what the site writes for machines (llms.txt). Two clauses become two sentences, or one with a comma and "but" ("Several orders of one customer can move together, but orders of different customers cannot."). A list of items stays a list, joined by commas.
- No filler links between sentences ("That means", "In other words", "This is why"). If a sentence needs one to connect, rewrite the pair.
- No construction repeated across the site as a habit. Watch above all for "from X to Y" used for rhythm rather than a real range, ", so" consequences sentence after sentence, "also" and "I also", and "the same" or "every" several times in one block. Count them over all pages before showing; a real range ("from 4 MB to 0.8 MB", "from Ukraine to Finland") is fine.
- One "and" joins two clauses at most. A sentence that chains clause after clause with "and" ("…as the code changes, and developers and AI agents build from it") is split into two. An "and" inside a plain list is fine.
- No stacks of bullets with a bold label, no stock words such as "robust", "seamless", "leverage".

## Pen texts are copy too

The titles and notes the pen writes (`HandTitle`, `HandNote`, `Underlined`) follow every rule here, and a note never repeats the text beside it (what a note may say is in [the pen](pen.md#rules)). A pen title or note ends without a full stop; a question keeps its question mark. A printed heading that is a full sentence (How I work, the error screen) keeps its full stop; a numbered one (the case's decisions) reads as an item of a list and has none. Keep them short enough to write by hand, and check every character exists in `src/pen/letters.ts`: `lettering()` throws on an unknown one.

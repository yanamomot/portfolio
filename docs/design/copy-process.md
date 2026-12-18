# Copy: changing a text

How a change to the copy is proposed, shown and checked. The rules for the text itself are in [what goes on the site](copy-substance.md) and [how it reads](copy-wording.md).

## A reason for every change

- Change a text only for a reason you can name: it breaks a rule in these parts, a fact is wrong or weak, or the CV says it better. "Sounds nicer" is not a reason. Give Yana that reason with every change, including the pen texts and the removed sentences, and mark which option you recommend.
- If the current wording is already the best one, leave it. A new wording that is no better is a change for nothing.
- Layout and structure follow the same rule. Do not regroup a block (rows into a grid, a list into columns) along with a copy change unless the reason is stated and agreed. How I work on Home stays in rows for that reason.
- Before writing, compare several wordings and propose the strongest, with the reason it beats the others. A clever device (a question, a slogan, a "not X but Y") does not win by being clever; the plain, literal wording usually does.
- A wording Yana has turned down does not come back in a later round, not even reworded. Keep her decisions next to the proposal so the next pass starts from them.

## Show it on the page

Yana decides on the real page, not on a list of strings. Every proposal is shown before and after on the page, in a demo copy of the site under `.research/` (ignored by git), and every change is visible there: the words the pen writes, removed sentences and removed blocks included. The real `src/content/` changes only after her OK.

## Check before showing

Every wording is checked against all the rules in these parts before Yana sees it, the options offered in a chat included, not only the final text.

1. Each changed claim is matched to a source (`PRODUCT.md`, the CV). Anything without one is removed or asked about.
2. Every sentence passes the weight test; excuses and hours are gone (grep the copy for "hour").
3. Each sentence has one reading; scope words match the facts.
4. The facts agree with the CV, and the wording does not copy it.
5. Headings and openers are not a run of "I".
6. No colon, semicolon or em dash in the copy (grep it), and no pen text ends with a full stop (a printed heading that is a full sentence keeps one unless it is numbered, [how it reads](copy-wording.md#pen-texts-are-copy-too)).
7. The page still reads in order: impact, then how, no jumps from topic to topic.
8. Every pen text is the strongest message for its spot ([what the pen says](pen.md#what-the-pen-says)), and no pen note repeats the print on its screen or the page's lead. Pen texts render (no unknown letters) and fit on a phone and a desktop width.
9. `npm run typecheck`, `npm run lint` and `npm test` pass; tests that quote changed copy are updated in the same change.

/* Typography helpers for page copy. */

const NBSP = '\u00a0';
/** U+2060 WORD JOINER: no break on either side, and no visible width. */
const WJ = '\u2060';
const UNIT = 'KB|MB|GB|ms|s|h|px|minutes?|seconds?|hours?';

/**
 * Copy that must not break where a reader would stumble: a number stays with its unit ("60 KB"), a range with its
 * dash ("15\u201320 minutes", "Oct 2024 \u2013 Nov 2026") and an arrow with the values it joins. Same words, only the spaces
 * between them become no-break spaces.
 */
export function nowrap(text: string): string {
  return text
    .replace(new RegExp(`(\\d) (${UNIT})\\b`, 'g'), `$1${NBSP}$2`)
    .replace(/([A-Z][a-z]{2}) (\d{4}) \u2013 ([A-Z][a-z]{2}) (\d{4})/g, `$1${NBSP}$2${NBSP}\u2013${NBSP}$3${NBSP}$4`)
    .replace(/(\d)\u2013(\d)/g, `$1${WJ}\u2013${WJ}$2`)
    .replace(/(\S) \u2192 (~?\d)/g, `$1${NBSP}\u2192${NBSP}$2`);
}

/** nowrap() on every string of a value, however deep (a number keeps its unit, a range its dash). */
export const typeset = <T,>(v: T): T =>
  (typeof v === 'string' ? nowrap(v) : Array.isArray(v) ? v.map(typeset) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeset(x)])) : v) as T;

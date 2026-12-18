import { expect, test } from '@playwright/test';
import { ABOUT_HERO } from '@/content/about';
import { NOT_FOUND } from '@/content/lost';
import { TRUCK_PLAN_NOTE } from '@/content/home';
import { HAND } from '@/pen/handParams';
import { lettering } from '@/pen/letters';
import { CHROMIUM_ONLY } from './tags';

/* The hand-written lines with an apostrophe: a mark that sits high beside small letters, where the spacing once drew a
   letter back past its neighbour ("m I' Yana."). Pure arithmetic, no browser. */
const LINES = [...new Set([...ABOUT_HERO.lines.flat(), ...NOT_FOUND.written, TRUCK_PLAN_NOTE])];

/** The leftmost x of each letter's strokes, in writing order. */
const lefts = (line: string, options: Parameters<typeof lettering>[1]): number[] => {
  const { strokes } = lettering(line, options);
  let at = 0;
  return [...line.replaceAll(' ', '')].map((char) => {
    const count = lettering(char).strokes.length;
    const xs = strokes.slice(at, at + count).flatMap(({ d }) => (d.match(/-?\d*\.?\d+/g) ?? []).map(Number).filter((_, i) => i % 2 === 0));
    at += count;
    return Math.min(...xs);
  });
};

for (const line of LINES) {
  for (const [kind, options] of [['title', HAND], ['note', {}]] as const) {
    test(`the letters of "${line}" (${kind}) stay in writing order ${CHROMIUM_ONLY}`, () => {
      const edges = lefts(line, options);
      expect(edges.length).toBeGreaterThan(1);
      edges.slice(1).forEach((left, index) => expect(left, `letter ${index + 2} of "${line}"`).toBeGreaterThan(edges[index] ?? left));
    });
  }
}

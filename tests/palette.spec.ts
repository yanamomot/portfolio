import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { INK, PAPER, PRINT, PRINT_SOFT, RULE } from '@/lib/palette';
import { CHROMIUM_ONLY } from './tags';

/* app/globals.css holds the colours as variables, src/lib/palette.ts as literals for the places that cannot read a variable. */
const css = readFileSync('app/globals.css', 'utf8');
const variable = (name: string): string | undefined => new RegExp(`${name}:\\s*(#[0-9a-f]{6});`, 'i').exec(css)?.[1]?.toLowerCase();

test(`the colour literals in TypeScript equal the CSS variables ${CHROMIUM_ONLY}`, () => {
  expect({
    paper: variable('--i-paper'),
    rule: variable('--i-rule'),
    print: variable('--i-print'),
    printSoft: variable('--i-print-soft'),
    ink: variable('--i-ink'),
  }).toEqual({ paper: PAPER, rule: RULE, print: PRINT, printSoft: PRINT_SOFT, ink: INK });
});

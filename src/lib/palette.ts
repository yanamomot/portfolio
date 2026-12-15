/* The page's colours as literals, for the places that cannot read a CSS variable: the browser chrome's themeColor
   (app/layout.tsx), the error screen that renders without the site's styles (app/global-error.tsx) and the social cards
   (src/og). app/globals.css is the other copy; tests/palette.spec.ts fails when the two differ. */
export const PAPER = '#e9eae5';
export const RULE = '#cdcfc7';
export const PRINT = '#1b2140';
export const PRINT_SOFT = '#545a73';
export const INK = '#2441c4';

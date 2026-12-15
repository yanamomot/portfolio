/**
 * Short words in her hand: any English word (capitals, digits and . ' ? ! - : , too), plus ä, an
 * apostrophe, a plus, an arrow, her smiley and a cup. Separate letters, one path a stroke, baseline at y 0, a tall t with a bar that flies up, small letters about 22 units high. Each letter is drawn
 * at x 0 and placed by its advance; the whole word is later scaled to the size it is needed at.
 */

type Glyph = { paths: readonly string[]; advance: number };

/** Hundredths of a letter unit: finer than any screen shows, and short in the server-rendered markup. */
const round = (value: number): number => Math.round(value * 100) / 100;

const move = (path: string, dx: number, dy = 0): string =>
  path.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${round(Number(x) + dx)} ${round(Number(y) + dy)}`);

/** How far a lively letter may sit off the line, in letter units (a small letter is 22 high). */
const DRIFT = 3;

/**
 * A number from -1 to 1 for the index-th letter of a text: the same text always drifts the same way. Rounded to a
 * thousandth, because Math.sin of a large number differs in its last bits between engines and the server's note must
 * match the browser's when it hydrates.
 */
function drift(text: string, index: number): number {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const value = Math.sin(hash + index * 12.9898) * 43758.5453;
  return Math.round(((value - Math.floor(value)) * 2 - 1) * 1000) / 1000;
}

/** The α-like a without its tail: the bowl that d, g and q share. */
const BOWL = 'M15 -17C9 -22 1 -19 0 -10C-1 -2 7 1 13 -5';
const ALPHA = 'M17 -17C11 -22 1 -19 0 -10C-1 -2 7 1 13 -5C16 -9 18 -15 19 -20C19 -12 20 -4 25 0';

const GLYPHS: Record<string, Glyph> = {
  t: { paths: ['M12 -62C10 -40 8 -18 7 0', 'M-1 -30C7 -34 16 -38 26 -42'], advance: 34 },
  r: { paths: ['M0 -21C1 -14 1 -7 0 0', 'M1 -12C3 -20 10 -24 15 -20'], advance: 24 },
  y: { paths: ['M0 -21C2 -14 8 -5 14 -1', 'M21 -22C19 -10 13 6 6 14C3 18 -2 18 -4 15'], advance: 28 },
  i: { paths: ['M0 -20C1 -13 1 -6 0 0', 'M1 -33C1 -32 1 -31 1 -30'], advance: 16 },
  o: { paths: ['M9 -22C2 -22 -2 -12 1 -5C4 1 13 1 14 -8C15 -16 12 -22 6 -23'], advance: 21 },
  u: { paths: ['M0 -21C-1 -12 0 -2 7 0C13 1 16 -6 17 -12', 'M17 -21C17 -13 17 -6 19 0'], advance: 28 },
  n: { paths: ['M0 -21C1 -14 1 -7 0 0', 'M1 -14C4 -22 12 -24 15 -17C16 -11 16 -5 16 0'], advance: 26 },
  // h, the α-like a, m, e and the smiley were first traced for v3's portrait note («that's me ☺»), moved to x 0. The rest are drawn in the
  // same hand from her sample page («coffee friendly», «music», «desk», «phone», «enough», «cup», «yoga», «dev»); b, j,
  // q, w, x, z and ä are not on it and are made to match: separate letters, round bowls, tall stems that lean a little.
  a: { paths: [ALPHA], advance: 32 },
  ä: { paths: [ALPHA, 'M8 -31C8 -30 8 -29 8 -28', 'M16 -32C16 -31 16 -30 16 -29'], advance: 32 },
  b: { paths: ['M4 -64C4 -42 2 -20 0 0', 'M1 -12C4 -21 13 -23 16 -15C18 -7 12 1 3 -1'], advance: 26 },
  c: { paths: ['M15 -18C11 -23 3 -21 1 -13C-1 -5 4 1 10 0C13 -1 15 -3 17 -5'], advance: 24 },
  d: { paths: [BOWL, 'M16 -62C15 -40 14 -18 16 0'], advance: 28 },
  e: {
    paths: ['M3 -9C11 -9 19 -10 22 -13C23 -18 17 -22 11 -22C4 -22 0 -16 1 -9C2 -2 9 1 17 0C21 -1 25 -3 29 -7'],
    advance: 30,
  },
  f: { paths: ['M22 -60C14 -66 8 -58 7 -44C6 -28 5 -12 4 0', 'M-2 -28C6 -30 14 -32 22 -34'], advance: 26 },
  g: { paths: [BOWL, 'M17 -21C17 -8 16 6 12 14C8 20 1 19 -1 14'], advance: 26 },
  h: {
    paths: ['M9 -68C9 -54 7 -42 4 -30C2 -20 1 -10 0 0', 'M1 -14C4 -22 12 -26 15 -19C17 -13 16 -6 16 0'],
    advance: 28,
  },
  j: { paths: ['M8 -21C9 -8 8 6 4 13C1 17 -4 16 -6 12', 'M9 -33C9 -32 9 -31 9 -30'], advance: 16 },
  k: { paths: ['M4 -62C4 -42 2 -20 0 0', 'M18 -24C13 -18 7 -14 2 -11C9 -8 15 -4 20 0'], advance: 28 },
  l: { paths: ['M4 -64C4 -42 2 -20 2 -4C3 0 6 1 9 -1'], advance: 16 },
  m: {
    paths: [
      'M0 -18C2 -23 6 -24 9 -21C10 -17 9 -8 8 0',
      'M9 -16C12 -22 20 -24 22 -18C23 -12 22 -6 22 0',
      'M22 -16C25 -22 33 -24 35 -18C36 -12 35 -6 35 0',
    ],
    advance: 42,
  },
  p: { paths: ['M0 -21C1 -6 1 8 0 18', 'M1 -14C4 -22 13 -24 16 -15C18 -7 11 0 2 -3'], advance: 26 },
  q: { paths: [BOWL, 'M17 -21C17 -8 17 6 18 18C20 15 22 13 24 12'], advance: 28 },
  s: { paths: ['M14 -19C10 -23 2 -22 1 -16C0 -11 6 -10 10 -9C15 -7 16 -2 12 1C8 3 2 2 -1 -1'], advance: 24 },
  v: { paths: ['M0 -21C3 -14 6 -7 9 0C12 -8 15 -15 19 -22'], advance: 26 },
  w: { paths: ['M0 -21C2 -14 4 -7 7 0C9 -6 11 -11 13 -14C15 -9 17 -4 20 0C23 -8 26 -15 29 -22'], advance: 36 },
  x: { paths: ['M0 -21C6 -14 11 -7 17 0', 'M17 -21C11 -14 6 -7 0 0'], advance: 24 },
  z: { paths: ['M0 -20C6 -21 12 -21 17 -21C11 -14 6 -7 0 0C6 0 12 0 18 1'], advance: 24 },
  // Capitals and digits are drawn after the lower-case, from its habits and not from her sample page: strokes start at the top and
  // come down, a stem ends in a small foot like the l's, stems are tall and lean a little (a capital is 58 against a tall small
  // letter's 62, a digit 46), crossings overshoot by a hair, bowls are uneven and not quite closed, and the letters stand apart.
  A: { paths: ['M-1 1C5 -19 11 -40 18 -58C22 -40 28 -19 35 -2C36 0 38 1 40 0', 'M6 -19C14 -21 23 -22 32 -22'], advance: 42 },
  B: {
    paths: [
      'M5 -58C5 -38 3 -18 1 -3C1 0 4 1 7 -1',
      'M3 -57C15 -60 25 -55 24 -45C23 -36 13 -32 3 -31',
      'M4 -31C17 -32 30 -26 29 -14C28 -3 15 2 3 -1',
    ],
    advance: 37,
  },
  C: { paths: ['M30 -46C25 -57 11 -58 5 -44C-1 -29 1 -10 10 -3C17 2 27 0 31 -9'], advance: 36 },
  D: { paths: ['M4 -58C4 -38 2 -18 0 -3C0 0 3 1 6 -1', 'M0 -56C16 -60 34 -48 33 -28C32 -10 20 1 2 -2'], advance: 39 },
  E: {
    paths: [
      'M29 -55C21 -58 12 -57 5 -57C5 -38 3 -18 1 -3C1 0 4 1 7 0',
      'M-1 -31C8 -32 16 -32 24 -31',
      'M6 -1C14 1 23 0 31 -3',
    ],
    advance: 35,
  },
  F: {
    paths: ['M27 -55C20 -58 12 -57 5 -57C5 -38 3 -18 1 -3C1 0 4 1 7 0', 'M-1 -31C7 -32 15 -32 22 -30'],
    advance: 30,
  },
  G: {
    paths: [
      'M30 -46C25 -57 11 -58 5 -44C-1 -29 1 -10 10 -3C17 2 28 0 31 -10C32 -16 31 -20 30 -24',
      'M31 -25C27 -25 22 -24 17 -23',
    ],
    advance: 38,
  },
  H: {
    paths: ['M5 -58C5 -38 3 -18 1 -3C1 0 4 1 7 -1', 'M27 -55C27 -36 26 -18 26 -1', 'M2 -29C10 -30 20 -30 29 -29'],
    advance: 37,
  },
  I: { paths: ['M6 -56C6 -38 4 -18 2 0'], advance: 18 },
  J: { paths: ['M14 -57C14 -38 14 -14 10 -4C7 3 0 4 -3 -2'], advance: 22 },
  K: { paths: ['M5 -58C5 -38 3 -18 1 -3C1 0 4 1 7 -1', 'M27 -57C20 -46 11 -36 2 -28C11 -21 21 -10 29 1'], advance: 35 },
  L: { paths: ['M5 -58C5 -38 3 -18 2 -5C2 0 8 1 14 0C20 -1 25 -3 30 -4'], advance: 33 },
  M: { paths: ['M0 1C1 -19 2 -38 3 -58C8 -42 13 -26 17 -13C21 -28 26 -43 31 -54C32 -36 33 -18 32 0'], advance: 40 },
  N: { paths: ['M1 1C1 -19 2 -38 3 -58C12 -38 20 -18 29 -1C29 -18 30 -38 32 -56'], advance: 38 },
  O: { paths: ['M20 -57C7 -58 -1 -46 0 -29C1 -10 10 1 20 0C30 -1 38 -14 37 -31C36 -47 28 -57 17 -56C15 -55 14 -54 13 -53'], advance: 43 },
  P: { paths: ['M5 -58C5 -38 3 -18 1 -3C1 0 4 1 7 -1', 'M3 -57C15 -60 29 -55 28 -43C27 -31 15 -27 4 -29'], advance: 35 },
  Q: {
    paths: [
      'M20 -57C7 -58 -1 -46 0 -29C1 -10 10 1 20 0C30 -1 38 -14 37 -31C36 -47 28 -57 17 -56C15 -55 14 -54 13 -53',
      'M23 -14C28 -9 33 -4 40 0',
    ],
    advance: 45,
  },
  R: {
    paths: [
      'M5 -58C5 -38 3 -18 1 -3C1 0 4 1 7 -1',
      'M3 -57C15 -60 29 -55 28 -43C27 -31 15 -27 4 -29',
      'M15 -28C20 -19 25 -9 30 1',
    ],
    advance: 37,
  },
  S: { paths: ['M29 -48C25 -57 10 -59 6 -49C2 -39 12 -34 19 -30C29 -24 28 -8 20 -3C13 2 4 0 0 -7'], advance: 35 },
  T: { paths: ['M-2 -55C9 -58 22 -58 33 -57', 'M16 -57C15 -38 13 -18 12 -3C12 0 15 1 18 -1'], advance: 35 },
  U: { paths: ['M0 -57C0 -32 1 -4 14 -1C26 2 30 -20 31 -52'], advance: 38 },
  V: { paths: ['M0 -56C6 -38 12 -18 17 1C22 -18 28 -40 36 -60'], advance: 38 },
  W: { paths: ['M0 -56C4 -37 8 -18 12 1C16 -16 19 -28 23 -37C27 -22 31 -10 35 1C40 -18 45 -38 51 -58'], advance: 56 },
  X: { paths: ['M0 -56C10 -38 22 -16 33 1', 'M33 -57C22 -38 9 -16 -1 0'], advance: 38 },
  Y: { paths: ['M-1 -56C6 -44 12 -34 18 -25', 'M35 -58C28 -38 21 -16 16 -1'], advance: 38 },
  Z: { paths: ['M0 -55C10 -58 21 -57 31 -56C21 -38 10 -16 -1 -1C10 1 22 0 33 2'], advance: 38 },
  '0': { paths: ['M12 -46C4 -47 0 -33 1 -21C2 -8 7 1 14 0C21 -1 26 -12 25 -25C24 -37 20 -46 12 -46C10 -45 9 -44 8 -42'], advance: 33 },
  '1': { paths: ['M1 -34C6 -40 11 -44 14 -48C14 -32 13 -14 12 -3C12 0 15 1 17 0'], advance: 25 },
  '2': { paths: ['M2 -37C5 -48 19 -50 23 -41C26 -30 12 -16 0 -1C8 -2 19 0 29 -2'], advance: 32 },
  '3': { paths: ['M2 -43C8 -50 21 -49 22 -39C23 -31 13 -27 7 -27C16 -27 26 -23 25 -12C24 -2 10 3 0 -5'], advance: 31 },
  '4': { paths: ['M18 -48C12 -35 6 -22 -1 -14C8 -14 19 -15 30 -13', 'M21 -48C21 -31 19 -14 19 1'], advance: 33 },
  '5': { paths: ['M24 -46C17 -45 10 -45 3 -44C3 -37 2 -32 1 -26C8 -31 19 -30 22 -21C25 -9 12 1 0 -5'], advance: 29 },
  '6': { paths: ['M21 -47C10 -44 2 -31 1 -18C0 -6 6 2 14 0C22 -1 25 -11 20 -18C15 -23 6 -19 2 -12'], advance: 29 },
  '7': { paths: ['M-1 -45C8 -46 19 -47 28 -46C21 -32 15 -16 11 0'], advance: 31 },
  '8': {
    paths: ['M13 -46C5 -47 1 -39 7 -33C12 -27 25 -23 24 -12C23 -2 8 3 3 -6C-2 -14 8 -25 16 -31C23 -36 22 -45 12 -45'],
    advance: 31,
  },
  '9': {
    paths: ['M22 -31C21 -41 12 -47 5 -43C-1 -38 1 -26 9 -24C17 -23 23 -29 23 -35', 'M23 -35C23 -22 22 -10 18 -3C15 2 7 4 2 -1'],
    advance: 31,
  },
  // dots sit on the baseline like the i's dot (a stroke a few units long), the question and exclamation marks are as tall as a capital
  '.': { paths: ['M2 -3C2 -2 2 -1 2 0'], advance: 12 },
  ':': { paths: ['M2 -18C2 -17 2 -16 2 -15', 'M2 -3C2 -2 2 -1 2 0'], advance: 12 },
  '?': { paths: ['M0 -48C4 -56 16 -56 18 -47C20 -38 10 -34 8 -26C8 -22 8 -20 8 -18', 'M8 -3C8 -2 8 -1 8 0'], advance: 26 },
  '!': { paths: ['M4 -56C4 -42 3 -28 2 -17', 'M2 -3C2 -2 2 -1 2 0'], advance: 14 },
  '-': { paths: ['M0 -12C5 -13 11 -13 16 -12'], advance: 22 },
  '+': { paths: ['M8 -23C8 -16 8 -9 7 -2', 'M0 -12C5 -13 11 -13 16 -12'], advance: 24 },
  // a cup of coffee, drawn the way she draws the smiley: a few loose strokes, steam last
  // a mug as tall as the tall letters, set a little apart from the word before it: rim, body, handle, saucer, three wisps of steam
  '☕': {
    paths: [
      move('M0 -30C10 -32 24 -32 34 -30', 8),
      move('M0 -29C1 -14 4 -2 13 0C20 1 28 -2 31 -12C33 -18 34 -24 34 -29', 8),
      move('M33 -24C42 -26 44 -16 38 -12C36 -11 34 -11 32 -12', 8),
      move('M-4 3C10 5 28 5 40 3', 8),
      move('M10 -38C7 -44 13 -48 10 -56', 8),
      move('M19 -38C16 -45 22 -50 19 -60', 8),
      move('M28 -38C25 -44 31 -48 28 -55', 8),
    ],
    advance: 60,
  },
  '→': { paths: ['M0 -10C10 -12 20 -11 31 -10', 'M23 -17C26 -14 29 -12 32 -10C29 -8 26 -6 23 -3'], advance: 42 },
  "'": { paths: ['M2 -46C2 -42 1 -38 0 -35'], advance: 12 },
  // a comma on the baseline: a short tick that hooks down and left, like the apostrophe but lower
  ',': { paths: ['M3 -3C3 1 2 5 0 8'], advance: 12 },
  '☺': { paths: ['M5 -19C5 -18 5 -17 5 -16', 'M17 -20C17 -19 17 -18 17 -17', 'M0 -9C5 0 18 0 23 -9'], advance: 30 },
};

/** The gap between words: from the rightmost ink of a word to the first ink of the next, in letter units. */
const WORD_GAP = 22;
/** Neighbouring letters keep their ink at least this far apart (centre to centre, so a heavy line never makes them touch)... */
const LETTER_NEAREST = 6.5;
/** ...and at most this far, so a letter with a wide reach of its own (the bar of a t) does not drift off its word. */
const LETTER_FURTHEST = 13;
/** The step a letter is moved by while its spacing is found: half a unit, finer than a hand is steady. */
const SPACING_STEP = 0.5;

/** How far a stroke's pressure strays from the line's weight: just enough to show a ballpoint, never a heavy letter beside a light one. */
const PRESSURE = 0.06;

/** Each stroke's path and its pressure, 1 being the line's own weight. */
export type Lettering = { strokes: readonly { d: string; pressure: number }[]; width: number };

type LetteringOptions = {
  /** Each letter sits a little off the line and a little closer or further from the last one. */
  lively?: boolean;
  /** A share of each letter's advance: under 1 sets the letters closer, as a quick, practised hand does. The ink limits above still hold. */
  tracking?: number;
  /** The gap between words, in letter units, measured on the ink. */
  wordGap?: number;
};

type Point = readonly [number, number];

/** Points along a glyph's strokes (M and C segments only, as every glyph is drawn), placed at x 0 with its drift. */
function inkOf(paths: readonly string[], dx: number, dy: number): Point[] {
  const points: Point[] = [];
  for (const path of paths) {
    const values = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const commands = path.match(/[MC]/g) ?? [];
    if (commands.length === 0 || /[^MC\d\s.-]/.test(path)) throw new Error(`A glyph path other than M and C: "${path}"`);
    let at = 0;
    let [x, y] = [0, 0];
    const value = (): number => {
      const next = values[at++];
      if (next === undefined) throw new Error(`A glyph path ends early: "${path}"`);
      return next;
    };
    for (const command of commands) {
      if (command === 'M') {
        [x, y] = [value(), value()];
        points.push([x + dx, y + dy]);
        continue;
      }
      const [x1, y1, x2, y2, x3, y3] = [value(), value(), value(), value(), value(), value()];
      for (let step = 1; step <= 10; step += 1) {
        const t = step / 10;
        const u = 1 - t;
        points.push([
          u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3 + dx,
          u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3 + dy,
        ]);
      }
      [x, y] = [x3, y3];
    }
  }
  return points;
}

/** The squared distance between the nearest ink of two letters, the second moved right by `shift`. Squared, so it is
 *  exact arithmetic and every engine finds the same spacing. */
function nearest(left: readonly Point[], right: readonly Point[], shift: number): number {
  let least = Number.POSITIVE_INFINITY;
  for (const [x, y] of left) for (const [u, v] of right) least = Math.min(least, (u + shift - x) ** 2 + (v - y) ** 2);
  return least;
}

/** Where a letter's origin goes after the previous one at `from`: started at the advance, then moved until the ink is between the limits.
 *  A mark that sits wholly above or below its neighbour (an apostrophe beside a small letter) is held to the limit
 *  across, not straight: straight it is always further than the limit, and would be drawn back past the letter. */
function spaced(previous: readonly Point[], from: number, ink: readonly Point[], start: number): number {
  let origin = start;
  const gap = (): number => nearest(previous, ink, origin - from);
  const ys = (points: readonly Point[]): number[] => points.map(([, y]) => y);
  const sideBySide = Math.max(...ys(previous)) >= Math.min(...ys(ink)) && Math.max(...ys(ink)) >= Math.min(...ys(previous));
  const previousRight = from + Math.max(...previous.map(([x]) => x));
  const inkLeft = Math.min(...ink.map(([x]) => x));
  const tooFar = (): boolean => (sideBySide ? gap() > LETTER_FURTHEST ** 2 : origin + inkLeft - previousRight > LETTER_FURTHEST);
  for (let guard = 0; gap() < LETTER_NEAREST ** 2 && guard < 200; guard += 1) origin += SPACING_STEP;
  for (let guard = 0; tooFar() && guard < 200; guard += 1) origin -= SPACING_STEP;
  return origin;
}

/**
 * The strokes of a short phrase, in the order a hand writes them, and the width they take. Letters are spaced by their
 * ink, not only their advance: none touches the next, none drifts off its word, and every gap between words is the same.
 * Each stroke has a pressure of its own (the same text always presses the same way), which the page may turn into a
 * slightly heavier or lighter line.
 */
export function lettering(text: string, { lively = false, tracking = 1, wordGap = WORD_GAP }: LetteringOptions = {}): Lettering {
  const strokes: { d: string; pressure: number }[] = [];
  let previous: { ink: readonly Point[]; origin: number } | undefined;
  let next = 4;
  let wordRight: number | undefined;
  let afterSpace = false;
  [...text].forEach((char, index) => {
    if (char === ' ') {
      afterSpace = true;
      return;
    }
    const glyph = GLYPHS[char];
    if (!glyph) throw new Error(`No lettering for "${char}"`);
    const dy = lively ? drift(text, index) * DRIFT : 0;
    const dx = lively ? drift(text, index + text.length) * (DRIFT / 2) : 0;
    const ink = inkOf(glyph.paths, dx, dy);
    const inkLeft = Math.min(...ink.map(([x]) => x));
    const inkRight = Math.max(...ink.map(([x]) => x));
    const newWord = afterSpace && wordRight !== undefined;
    let origin = next;
    if (afterSpace && wordRight !== undefined) origin = wordRight + wordGap - inkLeft;
    else if (previous) origin = spaced(previous.ink, previous.origin, ink, next);
    afterSpace = false;
    glyph.paths.forEach((path, stroke) =>
      strokes.push({ d: move(path, origin + dx, dy), pressure: 1 + drift(text, index * 7 + stroke + 2 * text.length) * PRESSURE }),
    );
    // the word's furthest ink so far: a bar or a tail may reach past the last letter
    wordRight = newWord || wordRight === undefined ? origin + inkRight : Math.max(wordRight, origin + inkRight);
    previous = { ink, origin };
    next = origin + glyph.advance * tracking;
  });
  return { strokes, width: next };
}

/** The hand has no curly apostrophe: the text a drawing of `text` spells. */
export const toHand = (text: string): string => text.replaceAll('’', "'");

/** A small letter is this high, in letter units: a note's size is given as the height of its small letters. */
export const SMALL_LETTER = 22;
/** A written line's box in letter units: tall letters reach about 68 above the baseline (the box reaches 72), descenders about 18 below. */
export const ASCENT = 72;
export const NOTE_LINE = 92;

/** Words into lines no wider than `maxWidth` letter units, each line taking as many words as fit. */
function fill(words: readonly string[], maxWidth: number): string[] {
  const lines: string[] = [];
  for (const word of words) {
    const last = lines.at(-1);
    const longer = last === undefined ? word : `${last} ${word}`;
    if (last !== undefined && lettering(longer).width <= maxWidth) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Halvings of the width a balanced break is searched in; finer than a letter after a dozen. */
const BALANCE_STEPS = 12;

/**
 * A quick note in lively lettering, broken between words into lines no wider than `maxWidth` letter units (one line when
 * absent). A break goes after a comma when every clause fits; otherwise the lines are balanced, as a hand writes a note
 * into a space: the narrowest width that still needs no more lines. A word wider than that keeps a line of its own. A character without a glyph throws.
 */
export function noteLines(text: string, maxWidth = Number.POSITIVE_INFINITY): Lettering[] {
  const words = text.split(/\s+/).filter(Boolean);
  let lines = fill(words, maxWidth);
  // a note that needs a break takes it after a comma when every clause fits, as a hand would
  const clauses = text.split(/,\s+/).map((clause, index, all) => (index < all.length - 1 ? `${clause},` : clause));
  if (lines.length > 1 && clauses.length > 1 && clauses.every((clause) => lettering(clause).width <= maxWidth)) {
    lines = clauses;
  } else if (lines.length > 1) {
    let low = 0;
    let high = Math.max(...lines.map((line) => lettering(line).width));
    for (let step = 0; step < BALANCE_STEPS; step += 1) {
      const middle = (low + high) / 2;
      const tried = fill(words, middle);
      if (tried.length > lines.length) low = middle;
      else [high, lines] = [middle, tried];
    }
  }
  return lines.map((line) => lettering(line, { lively: true }));
}

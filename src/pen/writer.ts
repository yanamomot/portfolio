import { watchInView } from './inView';
import { pathLength, stretchPath } from './pathGeometry';
import { planPen, STROKE_KINDS, type PenStroke, type StrokeKind } from './penPlan';

/*
 * The pen. The finished drawing is in the server's markup; this module only hides a mark (data-pen-state "waiting",
 * pen.css) and writes it once, when the reader reaches it: every stroke has pathLength="1", so pen.css draws it by one
 * CSS transition of stroke-dashoffset from 1 to 0, and this module only says when each stroke starts and how long it
 * takes (penPlan.ts). A root may set its pace in letter units per second (data-pen-pace, the titles): its time is then
 * its length in letter units over the pace, the same on every screen; without it the hand's speed and the shared limit
 * hold. Nothing is measured on load: when a mark is written, each of its drawings is read once (its box and its paths'
 * CTM) to turn path lengths, computed from the path data, into screen pixels.
 * Reduced motion and no script leave the drawing finished; nothing here runs for them.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
/** Marks on the first screen wait for the web fonts (they reflow the text round a mark), then this beat after the print. */
const FIRST_SCREEN_BEAT_MS = 250;
/** A little past the plan's end, so the last stroke's transition has finished before the drawing goes back to rest. */
const SETTLE_MS = 50;
const STROKE = '[data-pen-stroke]';
const STEP_PROPERTIES = ['--pen-at', '--pen-for', '--pen-ease', '--pen-px'] as const;

type PenState = 'waiting' | 'writing' | 'done';

/** Roots written (or being written): a remount (Strict Mode) must not write them again. */
const written = new WeakSet<Element>();
/** How to finish each live root at once, for a switch to reduced motion mid-page. */
const finishers = new Set<() => void>();
/** The first screen's marks, written one after another after the fonts and the beat. */
let firstScreen: Promise<void> | undefined;
/**
 * Whether the marks registering now belong to the page's load: its first render registers them all in one commit, and
 * the next task ends the load. Only then can a drawing already be on screen (pen-late, a slow phone); on a page reached
 * by a link the drawing has never been painted, though pen-late, left on <html> since the load, no longer hides it.
 */
let loading: boolean | undefined;
const onLoad = (): boolean => {
  if (loading === undefined) {
    loading = true;
    window.setTimeout(() => {
      loading = false;
    });
  }
  return loading;
};

/** Appends to the first screen's queue; a queue that has run out starts again with the fonts and the beat (a client navigation). */
const queueFirstScreen = (run: () => Promise<void>) => {
  const queue = (firstScreen ?? document.fonts.ready.then(() => wait(FIRST_SCREEN_BEAT_MS))).then(run);
  firstScreen = queue;
  void queue.then(() => {
    if (firstScreen === queue) firstScreen = undefined;
  });
};

const setState = (root: HTMLElement, state: PenState) => {
  root.dataset.penState = state;
};

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

let watchingMotion = false;
const watchMotion = () => {
  if (watchingMotion) return;
  watchingMotion = true;
  window.matchMedia(REDUCED).addEventListener('change', (event) => {
    if (event.matches) [...finishers].forEach((finish) => finish());
  });
};

/** A stroke's kind from its `data-pen-stroke`; an unknown or missing value throws, so the mark is shown finished and the error is reported. */
function strokeKind(path: SVGPathElement): StrokeKind {
  const kind = STROKE_KINDS.find((known) => known === path.dataset.penStroke);
  if (!kind) throw new Error(`Unknown data-pen-stroke "${path.dataset.penStroke ?? ''}" (expected ${STROKE_KINDS.join(', ')})`);
  return kind;
}

/**
 * The root's strokes with their length on screen. A drawing stretched to its box (preserveAspectRatio="none") is
 * redrawn in pixels first, so its line keeps one width while it is written; a hidden drawing or path (display: none)
 * is left out of the timing and simply shows when the mark is done.
 */
function strokesOf(root: HTMLElement): PenStroke<SVGPathElement>[] {
  const drawings = Array.from(root.querySelectorAll('svg')).flatMap((svg) => {
    // a path hidden by its own class has no box either
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>(STROKE)).filter((path) => path.getClientRects().length > 0);
    const box = svg.getBoundingClientRect();
    return paths.length > 0 && box.width > 0 ? [{ svg, paths, box }] : [];
  });
  drawings.forEach(({ svg, paths, box }) => {
    if (svg.preserveAspectRatio.baseVal.align !== SVGPreserveAspectRatio.SVG_PRESERVEASPECTRATIO_NONE) return;
    const view = svg.viewBox.baseVal;
    paths.forEach((path) => path.setAttribute('d', stretchPath(path.getAttribute('d') ?? '', box.width / view.width, box.height / view.height, [view.x, view.y])));
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  });
  // all reads first, then the writes, so the browser computes its layout once
  const strokes = drawings.flatMap(({ paths }) =>
    paths.map((path) => {
      const matrix = path.getCTM();
      const scale = matrix ? Math.hypot(matrix.a, matrix.b) : 1;
      return {
        item: path,
        kind: strokeKind(path),
        scale,
        length: pathLength(path.getAttribute('d') ?? '') * scale,
      };
    }),
  );
  strokes.forEach(({ item, scale }) => item.style.setProperty('--pen-px', String(scale)));
  return strokes;
}

/**
 * On a slow load the script comes after pen.css has stopped holding the drawing back: a mark the reader already sees
 * finished is left as it is, rather than hidden and written again. Marks off screen are still written when reached.
 * Asked on load only (`onLoad`).
 */
function shownOnScreen(root: HTMLElement): boolean {
  // a drawing hidden by its layout (the wide or narrow lines of a title) runs no animation, so ask a visible stroke
  const stroke = Array.from(root.querySelectorAll<SVGPathElement>(STROKE)).find((path) => path.getClientRects().length > 0);
  if (!stroke || getComputedStyle(stroke).opacity !== '1') return false;
  const box = root.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}

/**
 * Hides the marks inside `root` and writes them once the reader reaches them: when the root's top passes 60 % of the
 * window (inView.ts), or after the fonts and a beat when any of it is on screen on load. A root wholly above the window (a reload
 * mid-page) is simply shown. Call it before the first paint (a layout effect); returns the cleanup.
 */
export function registerPen(root: HTMLElement): () => void {
  if (written.has(root) || window.matchMedia(REDUCED).matches) return () => undefined;
  if (onLoad() && shownOnScreen(root)) {
    written.add(root);
    return () => undefined;
  }
  watchMotion();

  let live = true;
  let started = false;
  let timer: number | undefined;
  let settled: (() => void) | undefined;
  let stopWatching: (() => void) | undefined;
  setState(root, 'waiting');

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    stopWatching?.();
    window.clearTimeout(timer);
    finishers.delete(finish);
    root.querySelectorAll<SVGPathElement>(STROKE).forEach((path) => STEP_PROPERTIES.forEach((name) => path.style.removeProperty(name)));
    written.add(root);
    setState(root, 'done');
    settled?.();
  };
  finishers.add(finish);

  const write = () =>
    new Promise<void>((resolve) => {
      if (!live || started || done) return resolve();
      started = true;
      written.add(root);
      settled = resolve;
      try {
        const strokes = strokesOf(root);
        const pace = Number(root.dataset.penPace);
        // a title's paths are drawn in letter units, so their length in the path data is its length in letters
        const letters = () => strokes.reduce((sum, { item }) => sum + pathLength(item.getAttribute('d') ?? ''), 0);
        const plan = pace > 0 ? planPen(strokes, letters() / pace) : planPen(strokes);
        plan.steps.forEach(({ item, start, seconds, ease }) => {
          item.style.setProperty('--pen-at', `${start.toFixed(3)}s`);
          item.style.setProperty('--pen-for', `${seconds.toFixed(3)}s`);
          item.style.setProperty('--pen-ease', ease);
        });
        setState(root, 'writing');
        timer = window.setTimeout(finish, plan.end * 1000 + SETTLE_MS);
      } catch (error) {
        // the mark is shown finished and the error still surfaces, without stopping the marks queued after this one
        finish();
        reportError(error);
      }
    });

  let firstReport = true;
  stopWatching = watchInView(root, ({ inView, passed, onScreen }) => {
    // a first-screen mark (data-pen-first) on screen on load is written then, even below the line: a first-screen
    // title that starts low on a short phone would otherwise stay empty until a scroll
    const onLoad = firstReport && (inView || (onScreen && root.hasAttribute('data-pen-first')));
    firstReport = false;
    if (passed) {
      finish();
      return;
    }
    if (!inView && !onLoad) return;
    stopWatching?.();
    if (onLoad) {
      queueFirstScreen(write);
    } else {
      // a mark reached by scrolling while the first screen is still being written waits its turn
      void (firstScreen ?? Promise.resolve()).then(write);
    }
  });

  return () => {
    live = false;
    stopWatching?.();
    if (started) finish();
    else {
      finishers.delete(finish);
      delete root.dataset.penState;
    }
  };
}

/**
 * The page's one IntersectionObserver, shared by every pen mark. Its line is 60 %
 * down the window: an element is "in view" once its top has passed that line, which is where a reader has reached it.
 * A mark near the end of the page may never get that high (the page ends first): once the reader is at the bottom (or
 * the page cannot scroll), every mark on screen counts as reached.
 */
const VIEW_LINE = '0px 0px -40% 0px';

export type InView = {
  /** The element is between the top of the window and the 60 % line. */
  inView: boolean;
  /** The element is wholly above the window: the reader has passed it (a reload mid-page, a jump to an anchor). */
  passed: boolean;
  /** Some of the element is in the window, above the line or below it. */
  onScreen: boolean;
};

type Handler = (state: InView) => void;

const handlers = new Map<Element, Handler>();
let observer: IntersectionObserver | undefined;

const shared = (): IntersectionObserver => {
  observer ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) =>
        handlers.get(entry.target)?.({
          inView: entry.isIntersecting,
          passed: !entry.isIntersecting && entry.boundingClientRect.bottom <= 0,
          onScreen: entry.boundingClientRect.bottom > 0 && entry.boundingClientRect.top < window.innerHeight,
        }),
      );
      // a page that cannot scroll is at its end from the start, and no scroll event will say so
      reachEnd();
    },
    { rootMargin: VIEW_LINE },
  );
  return observer;
};

const atBottom = (): boolean => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

/** At the bottom of the page, reports every watched element on screen as reached. */
const reachEnd = () => {
  if (!atBottom()) return;
  handlers.forEach((handler, element) => {
    const box = element.getBoundingClientRect();
    if (box.bottom > 0 && box.top < window.innerHeight) handler({ inView: true, passed: false, onScreen: true });
  });
};

let listening = false;
const listenForEnd = () => {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', reachEnd, { passive: true });
  window.addEventListener('resize', reachEnd, { passive: true });
};

/**
 * Calls `onChange` with the element's state at once (the observer's first report) and each time it crosses the line.
 * One handler per element. Returns the function that stops watching.
 */
export function watchInView(element: Element, onChange: Handler): () => void {
  handlers.set(element, onChange);
  shared().observe(element);
  listenForEnd();
  return () => {
    handlers.delete(element);
    observer?.unobserve(element);
  };
}

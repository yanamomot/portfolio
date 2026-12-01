import { useState, type FocusEvent, type KeyboardEvent } from 'react';

/** Marks a button as one stop of a roving list. */
const ROVING_ATTR = 'data-roving';

/**
 * One tab stop for a list of step buttons. The current step is the stop; arrow keys, Home and End move focus
 * inside the list (wrapping at the ends, as the APG toolbar pattern does) and the stop follows focus (so Shift+Tab comes back to where the visitor was). Moving focus picks
 * nothing: the tour only changes on a click or Enter. When the current step changes, the stop goes back to it.
 *
 * Put `listProps` on the list's container and `itemProps(i)` on each button (index in list order, from 0).
 */
export function useRovingStop(current: number, count: number) {
  const clamp = (i: number) => Math.min(Math.max(i, 0), Math.max(count - 1, 0));
  const [stop, setStop] = useState({ for: current, at: current });
  // the stop goes back to the current step when it changes (derived while rendering: no extra pass)
  if (stop.for !== current) setStop({ for: current, at: current });
  const at = clamp(stop.for === current ? stop.at : current);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(`[${ROVING_ATTR}]`)];
    const from = items.indexOf(e.target as HTMLElement);
    if (from < 0) return;
    const to =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? (from + 1) % items.length
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? (from - 1 + items.length) % items.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? items.length - 1
              : -1;
    if (to < 0) return;
    e.preventDefault();
    items[to].focus();
  };

  return {
    listProps: { onKeyDown },
    itemProps: (i: number) => ({
      [ROVING_ATTR]: '',
      tabIndex: i === at ? 0 : -1,
      onFocus: (e: FocusEvent<HTMLElement>) => {
        if (e.currentTarget.tabIndex !== 0) setStop({ for: current, at: i });
      },
    }),
  };
}

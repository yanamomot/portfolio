import { useLayoutEffect, useRef, type RefObject } from 'react';
import { FIT_RESERVE_EVENT } from '@/components/erp-kit/frames/fitReserveEvent';
import { observeResize } from '@/lib/observeResize';

/** The guided camera inside a box (ScreenTour's legibility probe has the same attribute and is skipped). */
const CAMERA = '[data-camera]:not([data-camera-probe])';

interface Options {
  /** What in the box is the thing being fitted (a CSS selector); by default the guided camera. */
  target?: string;
  /** Room outside the box that shares the viewport with it (a dialog's margins and head, the sticky bars over a stop). */
  around?: (box: HTMLElement) => number;
  /** Another element whose size changes `around` (re-measured on its resize too). */
  watch?: RefObject<HTMLElement | null>;
}

/**
 * The room a guided camera has to leave in the viewport (CSS `--fit-reserve`, read by ScreenTour's camera rule and by FitFrame), measured
 * instead of guessed: everything in `box` that is not the camera (padding, the dots row, the gaps) plus `around`. That
 * room does not change with the camera's size, so one measurement settles it; it is taken again when the box or
 * `watch` resizes (a camera appearing or going changes the box too) and on a window resize. Set inline on the box.
 */
export function useFitReserve(boxRef: RefObject<HTMLElement | null>, enabled: boolean, { around, watch, target = CAMERA }: Options = {}): void {
  // read by the measurement, which is set up once per `enabled`: the caller's latest `around` without re-subscribing
  const aroundRef = useRef(around);
  useLayoutEffect(() => {
    aroundRef.current = around;
  });

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!enabled || !box) return;
    const measure = () => {
      const camera = box.querySelector<HTMLElement>(target);
      if (!camera || camera.offsetHeight === 0) return;
      const reserve = Math.ceil((aroundRef.current?.(box) ?? 0) + box.offsetHeight - camera.offsetHeight);
      const value = `${reserve}px`;
      if (box.style.getPropertyValue('--fit-reserve') === value) return;
      box.style.setProperty('--fit-reserve', value);
      // what reads the reserve in script (FitFrame) measures again: a custom property changing is no resize
      camera.dispatchEvent(new Event(FIT_RESERVE_EVENT));
    };
    measure();
    window.addEventListener('resize', measure);
    const unobserve = observeResize([box, watch?.current], measure);
    return () => {
      window.removeEventListener('resize', measure);
      unobserve();
      box.style.removeProperty('--fit-reserve');
    };
  }, [boxRef, enabled, watch, target]);
}

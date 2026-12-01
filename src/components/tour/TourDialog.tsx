'use client';

import { Fragment, Suspense, useEffect, useRef, useState, type JSX, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { tourControls } from '@/content/tour';
import { lockModal, unlockModal } from '@/lib/modalOpen';
import { STACK_MIN_SCALE, ScreenTour, topScale } from './ScreenTour';
import type { TourBeat, TourConfig, TourPhase } from './types';
import styles from './TourDialog.module.css';
import { useFitReserve } from './useFitReserve';

/** The screen state a still picture of `beat` shows. */
const stillPhase = (beat: TourBeat): TourPhase => beat.still?.phase ?? (beat.kind === 'event' ? 'after' : 'before');

/** What Tab can reach inside the dialog (an inert part, e.g. the camera's screen, is skipped). */
const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** After the last resize this long, a dialog that lost focus to the page gets it back on its title. */
const REFOCUS_MS = 150;

/**
 * The room a dialog opened now leaves its camera, measured on an off-screen copy of the dialog's own frame (the dialog
 * classes: its width and height rules, the head, the body's padding and the popover's column), so no CSS number is
 * repeated here and every width rule (the fluid page width above 1920 px, a phone's full-screen dialog) is honoured.
 * The height leaves out the dots row under the camera, so the estimate errs wide: a sharper file, never a blurry one.
 * Null where nothing is laid out (no layout engine).
 */
function measureCameraRoom(): { width: number; height: number; floor: number } | null {
  const make = (className: string, parent: HTMLElement) => {
    const el = document.createElement('div');
    el.className = className;
    parent.append(el);
    return el;
  };
  const probe = make(`${styles.dialog} ${styles.probe}`, document.body);
  const head = make(styles.head, probe);
  head.textContent = 'M';
  const body = make(styles.body, probe);
  const room = make(styles.room, body);
  const fill = make(styles.fill, body);
  const floor = make(styles.floor, body);
  const measured = {
    width: fill.offsetWidth - room.offsetWidth,
    height: probe.clientHeight - head.offsetHeight - body.offsetHeight,
    floor: floor.offsetWidth,
  };
  probe.remove();
  return measured.width > 0 && measured.height > 0 ? measured : null;
}

/** The camera box a dialog opened now would give this tour, for picking the image file it will ask for. */
function estimatedCamera({ designWidth, designHeight, cameraRatio }: TourConfig): { width: number; height: number } | null {
  const room = measureCameraRoom();
  if (!room) return null;
  const aspect = cameraRatio ?? designWidth / designHeight;
  // the camera is never narrower than its floor (ScreenTour.module.css: --tour-camera-min)
  const width = Math.max(room.floor, Math.min(room.width, room.height * aspect));
  return { width, height: width / aspect };
}

/**
 * A compact stop's guided tour on demand: the trigger opens a native modal dialog (showModal: the page behind is
 * inert) with the guided ScreenTour inside, mounted only while open, so it starts on its overview each time. Esc,
 * Close (or any other close request) closes it and focus returns to the trigger; Tab and Shift+Tab wrap inside it.
 * The page behind does not scroll while it is open (<html> carries MODAL_OPEN_ATTR; its scroll position is put back
 * on close), the first frame is fetched when the trigger is hovered, focused or touched, and a resize that rebuilds
 * the tour (focus falls to the page) puts focus on the dialog's title.
 */
export function TourDialog({ config, trigger, title }: { config: TourConfig; trigger: ReactNode; title: string }): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scrollY = useRef(0);
  /** True while the tour's own history entry is on the stack (pushed on open, popped on close). */
  const entryPushed = useRef(false);
  /** The first frame is being fetched ahead of the dialog (the trigger was hovered, focused or touched), at this scale. */
  const [preload, setPreload] = useState<{ scale: number | undefined } | null>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // The camera fits the viewport minus what stands round it, as a route stop reserves room round its demo
  // (--fit-reserve, measured by useFitReserve): beside the body's own room (padding, the dots row, the gap), the
  // viewport outside the dialog (its max-height margin), its borders and the head (its title may wrap).
  useFitReserve(bodyRef, open, {
    watch: headRef,
    around: () => {
      const dialog = dialogRef.current;
      const head = headRef.current;
      if (!dialog || !head) return 0;
      const maxHeight = parseFloat(getComputedStyle(dialog).maxHeight);
      const outside = Number.isFinite(maxHeight) ? Math.max(0, window.innerHeight - maxHeight) : 0;
      return outside + dialog.offsetHeight - dialog.clientHeight + head.offsetHeight;
    },
  });
  const warmUp = () => {
    if (preload) return;
    const camera = estimatedCamera(config);
    setPreload({ scale: camera ? topScale(config.beats, camera, config.designWidth, config.designHeight) : undefined });
  };
  // from the tour's label, not useId: like ScreenTour's idBase (see there)
  const titleId = `tour-dialog-${config.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

  const show = () => {
    scrollY.current = window.scrollY;
    try {
      dialogRef.current?.showModal();
    } catch {
      return; // the dialog could not open (e.g. it is open already): nothing is locked, no tour is mounted
    }
    // after showModal: if it throws the page is not left locked
    lockModal(dialogRef);
    /* the tour has its own history entry on top of the panel's, so Back closes the tour first and only then the panel */
    history.pushState({ ...(history.state as object | null), tour: true }, '', location.href);
    entryPushed.current = true;
    setOpen(true);
  };
  const close = () => dialogRef.current?.close();
  /** The dialog has closed (any way): the tour goes, focus goes back to the trigger. */
  const onClose = () => {
    setOpen(false);
    /* closed by the button or Esc: take our entry off the history (a Back that closed it has done so already) */
    if (entryPushed.current) {
      entryPushed.current = false;
      history.back();
    }
    unlockModal(dialogRef);
    // the page stood still behind the dialog; focus goes back without scrolling to the trigger
    window.scrollTo({ top: scrollY.current, behavior: 'instant' });
    triggerRef.current?.focus({ preventScroll: true });
  };
  /** A close request the browser makes (Esc, a phone's back gesture) goes through close() like the button. */
  const onCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    close();
  };

  // Back (or a phone's back gesture) lands on the entry below ours: the tour closes, the panel under it stays
  useEffect(() => {
    if (!open) return;
    const onPop = () => {
      if (!entryPushed.current || (history.state as { tour?: boolean } | null)?.tour) return;
      entryPushed.current = false;
      dialogRef.current?.close();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open]);

  // the lock never outlives the dialog (the stop unmounting while it is open)
  useEffect(() => () => unlockModal(dialogRef), []);

  // A resize that rebuilds the tour (the camera and the static stack swap) removes the focused control: focus falls to
  // the page behind. Once the resize has settled, it goes to the dialog's title.
  useEffect(() => {
    if (!open) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      const dialog = dialogRef.current;
      const title = titleRef.current;
      if (!title || !dialog?.open || dialog.contains(document.activeElement)) return;
      // focusable by script only: as a markup tabindex it would take the dialog's opening focus from Close (WebKit)
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    };
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, REFOCUS_MS);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(timer);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape' && !e.defaultPrevented) {
      // handled here, before the tour's own Esc (which only ends its guide): Esc closes the dialog
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => !el.closest('[inert], [hidden]'));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    // a modal dialog keeps Tab inside: past the last control back to the first, and the other way round
    if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    }
  };

  return (
    <>
      {/* the wrapper only listens (hover, focus and touch bubble up to it); it adds no box */}
      <span
        className={styles.trigger}
        onPointerEnter={warmUp}
        onFocus={warmUp}
        onTouchStart={warmUp}
      >
        {/* the name carries the module: the stops each have this button, and a list of buttons must tell them apart */}
        <Button ref={triggerRef} variant="quiet" onClick={show} ariaLabel={typeof trigger === 'string' ? `${trigger}: ${title}` : undefined}>
          {trigger}
        </Button>
      </span>
      {/* the first frame, fetched ahead at the width the open dialog will ask for (the tour's own responsive sources),
          so the dialog opens on a picture, not an empty frame; gone once the dialog shows it */}
      {preload && !open && (
        <div hidden aria-hidden="true">
          <Suspense fallback={null}>
            {config.renderScreen('before', config.beats[0].id, {
              mode: 'camera',
              eager: true,
              scale: preload.scale,
            })}
            {/* a narrow dialog opens on the static stack: each crop's placeholder is fetched ahead too */}
            {config.beats.map((b) => (
              <Fragment key={b.id}>{config.renderScreen(stillPhase(b), b.id, { mode: 'stack', scale: STACK_MIN_SCALE, eager: true })}</Fragment>
            ))}
          </Suspense>
        </div>
      )}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={onClose}
        onCancel={onCancel}
        onKeyDown={onKeyDown}
      >
        <div ref={headRef} className={styles.head}>
          <h2 ref={titleRef} id={titleId} className={styles.title}>
            {title}
          </h2>
          <Button variant="secondary" onClick={close}>
            {tourControls.close}
          </Button>
        </div>
        {/* the tour's popover stays inside the dialog's body (ScreenTour's [data-tour-bounds]) */}
        <div ref={bodyRef} className={styles.body} data-tour-bounds="">
          {open && <ScreenTour {...config} />}
        </div>
      </dialog>
    </>
  );
}

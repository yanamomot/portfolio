'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from 'react';
import { TourDialog } from '@/components/tour/TourDialog';
import { TOURS } from '@/components/tours';
import { Caption } from '@/components/ui/Caption';
import { MAP_ORDER, mapTiles, type ModuleId } from '@/content/case/map';
import { lockModal, unlockModal } from '@/lib/modalOpen';
import { PanelTabs } from './PanelTabs';
import { POSTERS, POSTER_SIZES, THUMB_SIZES, cropOf, cropSrcSet, posterSrcSet } from './posters';
import styles from './ModulePanel.module.css';

/** A click on the backdrop this soon after the panel opened is the second half of a double click on the tile, not a wish to close. */
const BACKDROP_GUARD_MS = 300;

const TABBABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * One module, one level deeper than its tile: a side sheet (a bottom sheet on a phone) with the real screen, how it
 * works and my part. The real screens' tour opens from here in its own dialog (TourDialog, reused as it is).
 */
export function ModulePanel({ id, onClose, onNavigate }: { id: ModuleId | null; onClose: () => void; onNavigate: (id: ModuleId) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openedAt = useRef(0);
  const isOpen = id !== null;
  /* the body shown: it outlives `id` by one effect, so a dialog open inside it (the tour) closes properly first */
  const [shown, setShown] = useState<ModuleId | null>(id);
  if (id !== null && id !== shown) setShown(id);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.hasAttribute('open')) {
      try {
        dialog.showModal();
      } catch {
        return;
      }
      openedAt.current = performance.now();
      lockModal(dialogRef);
      closeRef.current?.focus();
    } else if (!isOpen) {
      for (const inner of dialog.querySelectorAll('dialog[open]')) (inner as HTMLDialogElement).close();
      if (dialog.hasAttribute('open')) dialog.close();
      unlockModal(dialogRef);
      setShown(null);
    }
  }, [isOpen]);

  useEffect(() => () => unlockModal(dialogRef), []);

  /* Previous at the first module or Next at the last one is not rendered: the button that had focus is gone, and focus
     would fall to <body> behind the open modal. Keep it in the sheet: on the other step, else on Close. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.hasAttribute('open') || dialog.contains(document.activeElement)) return;
    (dialog.querySelector<HTMLElement>('[data-step]') ?? closeRef.current)?.focus();
  }, [shown]);

  /* a press on the sheet's own surface (its padding, or where a step button was a moment ago in a double click) would
     move focus to <body> behind the modal: keep it where it is */
  const onSheetMouseDown = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) e.preventDefault();
  };

  /* only a click outside the sheet is a backdrop click: a click on the sheet's own padding (a fast second click where a
     step button was a moment ago) also targets the dialog element, and must not close it */
  const onSheetClick = (e: MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog || e.target !== dialog || performance.now() - openedAt.current <= BACKDROP_GUARD_MS) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
  };

  /* React carries a nested dialog's close and cancel up the component tree: the tour's own dialog closing must not
     close the panel, so only events of this dialog count */
  const onDialogClose = (e: SyntheticEvent) => {
    if (e.target !== e.currentTarget) return;
    unlockModal(dialogRef);
    if (isOpen) onClose();
  };
  /* Esc or a phone's back gesture: close through the same path as the button */
  const onCancel = (e: SyntheticEvent) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    onClose();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape' && !e.defaultPrevented) {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => !el.closest('dialog dialog') || el.closest('dialog') === e.currentTarget);
    if (items.length === 0) return;
    const [first, last] = [items[0], items[items.length - 1]];
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
  };

  const index = shown ? MAP_ORDER.indexOf(shown) : -1;
  const tile = shown ? mapTiles[shown] : null;
  const prev = index > 0 ? MAP_ORDER[index - 1] : null;
  const next = index >= 0 && index < MAP_ORDER.length - 1 ? MAP_ORDER[index + 1] : null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.sheet}
      data-ground="light"
      aria-labelledby="module-panel-title"
      onClose={onDialogClose}
      onCancel={onCancel}
      onKeyDown={onKeyDown}
      onMouseDown={onSheetMouseDown}
      onClick={onSheetClick}
    >
      {shown && tile ? (
        <div className={styles.body}>
          <header className={styles.head}>
            <Caption as="p" stitch>{`Module ${index + 1} of ${MAP_ORDER.length}`}</Caption>
            <h2 id="module-panel-title" className={styles.title}>
              {tile.name}
            </h2>
            <p className={styles.share}>{tile.share}% of today’s code is mine</p>
            <p className={styles.detail}>{tile.detail}</p>
            <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
              Close
            </button>
          </header>

          <PanelTabs
            key={shown}
            label={`${tile.name}: details`}
            tabs={[
              {
                id: 'screen',
                label: 'Screen',
                render: () => {
                  const poster = POSTERS[shown];
                  const crop = cropOf(shown);
                  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
                  return (
                    <div className={styles.screen}>
                      {/* my window: the real capture cut near 1:1 so its text reads; the whole frame is the small thumbnail under it */}
                      <picture className={styles.window}>
                        <source type="image/avif" srcSet={cropSrcSet(poster, 'avif')} sizes={POSTER_SIZES} />
                        <img src={`/tours/${poster.folder}/${poster.stem}-crop-1104.webp`} srcSet={cropSrcSet(poster, 'webp')} sizes={POSTER_SIZES} width={crop.w} height={crop.h} alt={poster.alt} loading="lazy" decoding="async" />
                      </picture>
                      <div className={styles.whole}>
                        <div className={styles.thumb} style={{ aspectRatio: `1920 / ${poster.h}` }}>
                          <picture>
                            <source type="image/avif" srcSet={posterSrcSet(poster)} sizes={THUMB_SIZES} />
                            <img src={`/tours/${poster.folder}/${poster.stem}-1920.png`} width={1920} height={poster.h} alt="The whole screen, the cropped part outlined." loading="lazy" decoding="async" />
                          </picture>
                          <span
                            className={styles.outline}
                            aria-hidden="true"
                            style={{ left: pct(crop.x, 1920), top: pct(crop.y, poster.h), width: pct(crop.w, 1920), height: pct(crop.h, poster.h) }}
                          />
                        </div>
                        <TourDialog config={TOURS[shown]} trigger="Walk through the screens" title={tile.name} />
                      </div>
                    </div>
                  );
                },
              },
              {
                id: 'how',
                label: 'How it works',
                render: () => (
                  <ul className={styles.lines}>
                    {tile.how.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ),
              },
              { id: 'mine', label: 'My part', render: () => <p className={styles.mine}>{tile.mine}</p> },
            ]}
          />

          <nav className={styles.foot} aria-label="Other modules">
            {prev ? (
              <button type="button" className={styles.step} data-step="" onClick={() => onNavigate(prev)}>
                ← Previous: {mapTiles[prev].name}
              </button>
            ) : (
              <span />
            )}
            {next ? (
              <button type="button" className={styles.step} data-step="" data-next="" onClick={() => onNavigate(next)}>
                Next: {mapTiles[next].name} →
              </button>
            ) : null}
          </nav>
        </div>
      ) : null}
    </dialog>
  );
}

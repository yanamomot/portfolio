'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { Button } from '@/ui/Button';
import { useModalDialog } from '@/lib/useModalDialog';
import { Picture } from '../Picture';
import styles from './Lightbox.module.css';

type Props = {
  /** A tour capture without width and extension, e.g. `/tours/planner/before` (see Picture). */
  src: string;
  alt: string;
  title: string;
  caption: string;
};

/* the first width is the thumbnail's fallback; the larger ones serve the dialog, which is as wide as the window */
const THUMB_WIDTHS = [1280] as const;
const FULL_WIDTHS = [1280, 1920, 2560] as const;

/**
 * A case screenshot: a button card that opens the full capture in a modal dialog with its title and caption. Esc and
 * the Close button close it and focus returns to the card. The page behind is locked while it is open (modalOpen).
 */
export function Lightbox({ src, alt, title, caption }: Props) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const captionId = useId();
  const closeDialog = useCallback(() => setOpen(false), []);
  const { dialogProps, close } = useModalDialog({ open, onClose: closeDialog, triggerRef });

  return (
    <>
      <button ref={triggerRef} type="button" className={styles.card} aria-haspopup="dialog" aria-label={`View full screenshot: ${title}`} onClick={() => setOpen(true)}>
        <Picture base={src} widths={THUMB_WIDTHS} sizes="(max-width: 1023px) 90vw, 420px" alt="" className={styles.thumb} />
        <span className={styles.zoom} aria-hidden="true">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3h5v5M8 17H3v-5M17 3l-5.5 5.5M3 17l5.5-5.5" />
          </svg>
        </span>
      </button>
      <dialog {...dialogProps} className={styles.dialog} aria-labelledby={titleId} aria-describedby={captionId} onClick={(e) => e.target === e.currentTarget && close()}>
        {open ? (
          <div className={styles.body}>
            <header className={styles.head}>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              <Button variant="head" onClick={close}>
                Close
              </Button>
            </header>
            <Picture base={src} widths={FULL_WIDTHS} sizes="(max-width: 1023px) 100vw, 1200px" alt={alt} className={styles.full} loading="eager" />
            <p id={captionId} className={styles.caption}>{caption}</p>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

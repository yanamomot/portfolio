import { useCallback, useEffect, useRef, type KeyboardEvent, type RefObject, type SyntheticEvent } from 'react';
import { lockModal, unlockModal } from './modalOpen';

type Options = {
  open: boolean;
  /** Sets the owner's `open` state to false. */
  onClose: () => void;
  /** The element that opened the dialog: it gets focus back, since Safari does not focus a clicked button (so `activeElement` is no help). */
  triggerRef: RefObject<HTMLElement | null>;
};

/**
 * The logic every modal <dialog> of the site shares: showModal while `open`, the page locked behind it (modalOpen), Esc and
 * the platform's cancel closing it, and focus back on the trigger. Spread `dialogProps` on the <dialog>; call `close` from
 * its own buttons and backdrop.
 */
export function useModalDialog({ open, onClose, triggerRef }: Options) {
  const ref = useRef<HTMLDialogElement>(null);
  const owner = useRef({});

  useEffect(() => {
    const dialog = ref.current;
    const token = owner.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      try {
        dialog.showModal();
      } catch {
        return;
      }
      lockModal(token);
    }
    if (!open) {
      if (dialog.open) dialog.close();
      unlockModal(token);
    }
  }, [open]);

  /* an unmount while open must not leave the page locked */
  useEffect(() => {
    const token = owner.current;
    return () => unlockModal(token);
  }, []);

  const close = useCallback(() => {
    onClose();
    triggerRef.current?.focus();
  }, [onClose, triggerRef]);

  const dialogProps = {
    ref,
    /* Esc and a phone's back gesture arrive as `cancel`: close through the same path as the buttons */
    onCancel: (e: SyntheticEvent) => {
      e.preventDefault();
      close();
    },
    onKeyDown: (e: KeyboardEvent<HTMLDialogElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    },
    /* the dialog closed by itself (form method=dialog, browser UI): the owner's state follows */
    onClose,
  };

  return { dialogProps, close };
}

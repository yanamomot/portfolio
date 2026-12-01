import type { ReactNode } from 'react';
import { CloseIcon } from './CloseIcon';
import styles from './Toast.module.css';

type Props = {
  tone: 'success' | 'error';
  children: ReactNode;
  /** Shows the white close button of the real toast. */
  onClose?: () => void;
  /**
   * How a screen reader hears it. The product's error toast is an assertive alert; a demo that shows toasts as a
   * picture (the page narrates it in its own polite line) passes "polite", so it never interrupts the page's reading.
   */
  live?: 'polite';
  /** A frame at rest: it is there from the first paint, with no entrance. */
  still?: boolean;
};

/** CustomToastInfo: one react-bootstrap toast, green or red header only. */
export function Toast({ tone, children, onClose, live, still }: Props) {
  const assertive = tone === 'error' && !live;
  return (
    <div
      className={`${styles.toast} ${styles[tone]}`}
      role={assertive ? 'alert' : 'status'}
      aria-live={assertive ? 'assertive' : 'polite'}
      aria-atomic="true"
      data-still={still || undefined}
    >
      <span className={styles.message}>{children}</span>
      {onClose && (
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <CloseIcon size={12} />
        </button>
      )}
    </div>
  );
}

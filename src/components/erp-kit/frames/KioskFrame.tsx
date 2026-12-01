import type { ReactNode } from 'react';
import type { ScanTone } from '@/erp/model/scan';
import styles from './KioskFrame.module.css';

interface KioskFrameProps {
  /** Paints the full-screen result curtain in the ScanColor of the answer. */
  tone?: ScanTone;
  children: ReactNode;
}

/**
 * The worker kiosk: BuilderCloserLayout's black full-screen ground, dark
 * theme. With a tone it becomes ScanResultFullWidth's curtain (red error,
 * green success, yellow warning); the answer text itself comes from children,
 * so colour is never the only signal.
 */
export function KioskFrame({ tone, children }: KioskFrameProps) {
  return (
    <div className={`erp-root ${styles.kiosk}`} data-erp-theme="dark" data-tone={tone}>
      {children}
    </div>
  );
}

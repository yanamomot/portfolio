import type { ReactNode } from 'react';
import styles from './OfficeWindow.module.css';

interface OfficeWindowProps {
  /** The real module name, shown as the active header link (no logo, no company name). */
  module: string;
  /** HeaderSubMenu tabs of the module. */
  tabs?: string[];
  /** The tab shown as current; the first tab by default. */
  activeTab?: string;
  /** Pinned at the right end of the header bar (a demo's toast): it never covers the page. */
  headerEnd?: ReactNode;
  children: ReactNode;
}

/**
 * The office screen of frontend ModulesLayout: the 50px Header with the module as
 * its active link, the HeaderSubMenu tab strip, then the page on white.
 * Presentational only: the tabs mark the current page, they do not navigate.
 */
export function OfficeWindow({ module, tabs, activeTab, headerEnd, children }: OfficeWindowProps) {
  const current = activeTab ?? tabs?.[0];
  return (
    <div className={`erp-root ${styles.window}`}>
      {/* The product's header nav, without a landmark: the case-study page holds many windows */}
      <div className={styles.header} data-header="">
        <span className={styles.link} aria-current="page">
          {module}
        </span>
        {headerEnd && <div className={styles.headerEnd}>{headerEnd}</div>}
      </div>
      {tabs && tabs.length > 0 && (
        <div className={styles.subMenu}>
          {tabs.map((tab) => (
            <span
              key={tab}
              className={styles.tab}
              aria-current={tab === current ? 'page' : undefined}
            >
              {tab}
            </span>
          ))}
        </div>
      )}
      <div className={styles.main}>{children}</div>
    </div>
  );
}

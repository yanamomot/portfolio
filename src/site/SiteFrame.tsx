import type { FC, ReactNode } from 'react';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import styles from './SiteFrame.module.css';

/** The site's shell: the byline as header, the page, one line of footer, on one 12-column grid. */
export const SiteFrame: FC<{ children: ReactNode }> = ({ children }) => (
  <div className={styles.frame}>
    <SiteHeader />
    {/* the skip link lands here */}
    <main id="top">{children}</main>
    <SiteFooter />
  </div>
);

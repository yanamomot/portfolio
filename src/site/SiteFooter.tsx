import type { FC } from 'react';
import { BRAND, ROLE } from '@/content/common';
import { DotList, EMAIL_PLAIN, PROFILE_LINKS } from '@/ui/Links';
import styles from './SiteFooter.module.css';

/** One line of small print: name, post, the three profiles and the email. */
export const SiteFooter: FC = () => (
  <footer className={styles.root}>
    <p className={styles.line}>
      <DotList items={[BRAND, ROLE, ...PROFILE_LINKS, EMAIL_PLAIN]} />
    </p>
  </footer>
);

import type { FC } from 'react';
import { CONTACT_FACTS, CONTACT_LINE } from '@/content/contact';
import { Closing } from './Closing';
import { Facts } from './Facts';
import styles from './Contact.module.css';

/** The Contact page: «Write to me» as the page's own H1 on a centred first screen, the plain facts under it. */
export const Contact: FC = () => (
  <>
    <Closing as="h1" line={CONTACT_LINE} second="book" profiles />
    <div className={styles.table}>
      <Facts rows={CONTACT_FACTS} />
    </div>
  </>
);

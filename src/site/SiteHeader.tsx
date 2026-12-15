'use client';

import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import type { FC } from 'react';
import { BRAND, MAIN_NAV_LABEL, NAV, ROLE, ROUTES } from '@/content/common';
import styles from './SiteHeader.module.css';

/** The byline as the header: name and post on the left, three pages on the right. Not sticky, no background. */
export const SiteHeader: FC = () => {
  /* the page's segments, not the address: the 404 page is served at any address, even one starting with /work, and marks nothing */
  const [section, ...rest] = useSelectedLayoutSegments();
  return (
    <header className={styles.root}>
      <Link className={styles.byline} href={ROUTES.home}>
        <strong>{BRAND}</strong>, {ROLE}
      </Link>
      <nav aria-label={MAIN_NAV_LABEL}>
        <ul className={styles.menu}>
          {NAV.map(({ label, href }) => {
            // the page itself is "page"; on a page under it (the case under Work) its section is "true"
            const current = `/${section}` === href ? (rest.length === 0 ? 'page' : 'true') : undefined;
            return (
              <li key={href}>
                <Link className={styles.item} href={href} aria-current={current}>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
};

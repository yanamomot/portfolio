import Link from 'next/link';
import type { FC } from 'react';
import { BRAND, CONTACTS, GITHUB_LABEL, LINKEDIN_LABEL, NAV, PAGES_LABEL, REACH_LABEL, ROLE } from '@/content/common';
import { CvLink, EmailLink, QuietLink } from '@/ui/Links';
import styles from './SiteFooter.module.css';

/** The menu panel laid out across the page's foot: name and post, then two named columns, the four pages and the
 *  four ways to reach her (Email me, Download CV, LinkedIn, GitHub). */
export const SiteFooter: FC = () => (
  <footer className={styles.root}>
    <p className={styles.byline}>
      <strong>{BRAND}</strong>, {ROLE}
    </p>
    <nav className={styles.group} aria-labelledby="footer-pages">
      <p id="footer-pages" className={styles.label}>
        {PAGES_LABEL}
      </p>
      <ul className={styles.list}>
        {NAV.map(({ label, href }) => (
          <li key={href}>
            <Link className={styles.page} href={href}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    <section className={styles.group} aria-labelledby="footer-reach">
      <p id="footer-reach" className={styles.label}>
        {REACH_LABEL}
      </p>
      <p className={styles.list}>
        <EmailLink />
        <CvLink />
        <QuietLink href={CONTACTS.linkedin}>{LINKEDIN_LABEL}</QuietLink>
        <QuietLink href={CONTACTS.github}>{GITHUB_LABEL}</QuietLink>
      </p>
    </section>
  </footer>
);

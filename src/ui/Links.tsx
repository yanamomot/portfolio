import Link from 'next/link';
import type { FC, ReactNode } from 'react';
import { CONTACTS, CV_LABEL, EMAIL_LABEL, NEW_TAB_LABEL, emailHref } from '@/content/common';
import styles from './Links.module.css';

/** Every <a> of the site: a link to another site opens in a new tab and says so; the site's own pages, the CV and email open in place. */
const Anchor: FC<{ className: string | undefined; href: string; children: ReactNode }> = ({ className, href, children }) =>
  /^https?:\/\//.test(href) ? (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> ({NEW_TAB_LABEL})</span>
    </a>
  ) : (
    <a className={className} href={href}>
      {children}
    </a>
  );

/** The main action: the one blue text on a page. The email carries the site's subject. */
export const EmailLink: FC = () => (
  <a className={`${styles.primary} ${styles.action}`} href={emailHref()}>
    {EMAIL_LABEL}
  </a>
);

/** The blue action inside the site: a link to a page. */
export const PrimaryLink: FC<{ href: string; children: ReactNode }> = ({ href, children }) => (
  <Link className={styles.primary} href={href}>
    {children}
  </Link>
);

/** The blue action that does something on this page, not a link. */
export const PrimaryButton: FC<{ onClick: () => void; children: ReactNode }> = ({ onClick, children }) => (
  <button type="button" className={styles.primary} onClick={onClick}>
    {children}
  </button>
);

/** A second action that leaves the page, underlined, no arrow. */
export const SecondaryLink: FC<{ href: string; children: ReactNode }> = ({ href, children }) => (
  <Anchor className={styles.secondary} href={href}>
    {children}
  </Anchor>
);

export const CvLink: FC = () => (
  <a className={`${styles.secondary} ${styles.action}`} href={CONTACTS.cv} download={CONTACTS.cvFileName}>
    {CV_LABEL}
  </a>
);

/** A second action with an arrow after it; only a path on this site (starting with /) goes through next/link. */
export const ArrowLink: FC<{ href: string; children: ReactNode }> = ({ href, children }) => {
  const content = (
    <>
      {children} <span aria-hidden="true">→</span>
    </>
  );
  return href.startsWith('/') ? (
    <Link className={styles.secondary} href={href}>
      {content}
    </Link>
  ) : (
    <Anchor className={styles.secondary} href={href}>
      {content}
    </Anchor>
  );
};

/** A link inside running text: the text's own colour, a thin underline. */
export const TextLink: FC<{ href: string; children: ReactNode }> = ({ href, children }) => (
  <Anchor className={styles.plain} href={href}>
    {children}
  </Anchor>
);

/** A link among navigation (LinkedIn and GitHub in the menu panel and the footer): print colour, no underline, blue under a pointer. */
export const QuietLink: FC<{ href: string; children: ReactNode }> = ({ href, children }) => (
  <Anchor className={styles.quiet} href={href}>
    {children}
  </Anchor>
);

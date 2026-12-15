import Link from 'next/link';
import { Fragment, type FC, type ReactNode } from 'react';
import { BOOKING_LABEL, CONTACTS, CV_LABEL, EMAIL_LABEL, PROFILE_LABELS, emailHref } from '@/content/common';
import styles from './Links.module.css';

/** The main action: the one blue text on a page. The email carries the site's subject. */
export const EmailLink: FC = () => (
  <a className={styles.primary} href={emailHref()}>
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
  <a className={styles.secondary} href={href}>
    {children}
  </a>
);

export const CvLink: FC = () => (
  <a className={styles.secondary} href={CONTACTS.cv}>
    {CV_LABEL}
  </a>
);

export const BookLink: FC = () => (
  <a className={styles.secondary} href={CONTACTS.booking}>
    {BOOKING_LABEL}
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
    <a className={styles.secondary} href={href}>
      {content}
    </a>
  );
};

/** Small links in one line, a middle dot between them. */
export const DotList: FC<{ items: readonly ReactNode[] }> = ({ items }) => (
  <>
    {items.map((item, index) => (
      <Fragment key={index}>
        {/* the dot is read as the pause it is: hidden, the items run together for a reader and a text extractor ("DeveloperWhen:") */}
        {index > 0 ? <span> · </span> : null}
        {item}
      </Fragment>
    ))}
  </>
);

const plain = (href: string, label: string) => (
  <a className={styles.plain} href={href}>
    {label}
  </a>
);

/** CV · LinkedIn · GitHub. */
export const PROFILE_LINKS = [
  plain(CONTACTS.cv, PROFILE_LABELS.cv),
  plain(CONTACTS.linkedin, PROFILE_LABELS.linkedin),
  plain(CONTACTS.github, PROFILE_LABELS.github),
] as const;

export const EMAIL_PLAIN = plain(`mailto:${CONTACTS.email}`, PROFILE_LABELS.email);

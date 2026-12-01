'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { BRAND, CTA_LABELS, NAV, ROLE, callHref } from '@/content/site/common';
import { MobileMenu } from './MobileMenu';
import styles from './SiteHeader.module.css';

/** `/work` and everything under it is Work; `/about` is About. The CV opens a file, never "current". */
function isCurrent(pathname: string, href: string, external?: boolean) {
  if (external) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  /* stable: the menu's media-query effect depends on it */
  const close = useCallback(() => setOpen(false), []);
  const current = (href: string) => isCurrent(pathname, href, NAV.find((n) => n.href === href)?.external);


  return (
    <header className={styles.head}>
      <div className={styles.in}>
        <div className={styles.id}>
          <span className={styles.mark} aria-hidden="true" />
          <Link href="/" className={styles.brand}>{BRAND}</Link>
          <span className={styles.roleMobile}>{ROLE}</span>
        </div>
        <span className={styles.role}>{ROLE}</span>
        <nav aria-label="Main" className={styles.nav}>
          {NAV.map((n) =>
            n.external ? (
              <a key={n.href} href={n.href} target="_blank" rel="noreferrer">{n.label} <span aria-hidden="true">{'↗'}</span></a>
            ) : (
              <Link key={n.href} href={n.href} aria-current={current(n.href) ? 'page' : undefined}>{n.label}</Link>
            ),
          )}
        </nav>
        <a href={callHref()} className={styles.call}>
          <span className={styles.callLong}>{CTA_LABELS.callShort}</span>
          <span className={styles.callTiny} aria-hidden="true">Call</span>
        </a>
        <button
          ref={burger}
          type="button"
          className={styles.burger}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(true)}
        >
          <i /><i /><i />
        </button>
      </div>
      <MobileMenu open={open} onClose={close} returnFocus={burger} isCurrent={current} />
    </header>
  );
}

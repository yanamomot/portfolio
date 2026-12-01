'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FOOTER } from '@/content/site/common';
import styles from './SiteFooter.module.css';

/* Only this list needs the pathname, so the rest of the footer stays a server component.
   Same rule as the header: `/work` and its sub-pages are Work. */
export function FooterNav() {
  const pathname = usePathname() ?? '/';
  return (
    <nav aria-label="Footer">
      <ul className={styles.col}>
        {FOOTER.pages.map((n) => (
          <li key={n.href}>
            <Link href={n.href} aria-current={pathname === n.href || pathname.startsWith(`${n.href}/`) ? 'page' : undefined}>{n.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

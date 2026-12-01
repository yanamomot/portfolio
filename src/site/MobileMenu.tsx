'use client';

import Link from 'next/link';
import { useEffect, type RefObject } from 'react';
import { Button } from '@/ui/Button';
import { useModalDialog } from '@/lib/useModalDialog';
import { CONTACTS, CTA_LABELS, NAV, callHref } from '@/content/site/common';
import styles from './MobileMenu.module.css';

type Props = { open: boolean; onClose: () => void; returnFocus: RefObject<HTMLButtonElement | null>; isCurrent: (href: string) => boolean };

/** Full-screen menu on a phone: a modal <dialog> (focus trap and Esc from the platform), page scroll locked while open. */
export function MobileMenu({ open, onClose, returnFocus, isCurrent }: Props) {
  const { dialogProps, close } = useModalDialog({ open, onClose, triggerRef: returnFocus });

  /* the menu is a phone and tablet control: widening to the desktop layout closes it */
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => mq.matches && onClose();
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [open, onClose]);

  return (
    <dialog
      {...dialogProps}
      id="site-menu"
      className={styles.menu}
      aria-label="Menu"
    >
      <button type="button" className={styles.close} aria-label="Close menu" onClick={close}>
        <i /><i />
      </button>
      <nav aria-label="Main">
        <ul className={styles.list}>
          {NAV.map((n) => (
            <li key={n.href}>
              {n.external ? (
                <a href={n.href} target="_blank" rel="noreferrer" onClick={onClose}>{n.label}</a>
              ) : (
                <Link href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined} onClick={onClose}>{n.label}</Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.foot}>
        <Button variant="action" href={callHref()} onClick={onClose}>{CTA_LABELS.call}</Button>
        <Button variant="dark" href={`mailto:${CONTACTS.email}`} onClick={onClose}>{CTA_LABELS.email}</Button>
      </div>
    </dialog>
  );
}

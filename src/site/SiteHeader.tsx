'use client';

import Link from 'next/link';
import { usePathname, useSelectedLayoutSegments } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FC } from 'react';
import { BRAND, CLOSE_LABEL, CONTACTS, GITHUB_LABEL, MAIN_NAV_LABEL, MENU_LABEL, NAV, LINKEDIN_LABEL, ROLE, ROUTES } from '@/content/common';
import { CvLink, EmailLink, QuietLink } from '@/ui/Links';
import styles from './SiteHeader.module.css';

/** Where the byline, the four pages and Download CV fit on one line; below it they move into the menu panel. The same
 *  width as the media queries in SiteHeader.module.css. */
const ROW_FITS = '(min-width: 54em)';

declare global {
  /** `focusVisible`, an HTML focus option, is not in TypeScript 5.9's DOM types yet. A browser without it ignores it and
   *  keeps its own rule for the ring. */
  interface FocusOptions {
    focusVisible?: boolean;
  }
}

type Current = 'page' | 'true' | undefined;

/** The page itself is "page"; on a page under it (the case under Work) its section is "true". The page's segments, not
 *  the address: the 404 page is served at any address, even one starting with /work, and marks nothing. Home's segment
 *  is its route group, app/(home). */
function useCurrent(): (href: string) => Current {
  const [section, ...rest] = useSelectedLayoutSegments();
  return (href) => {
    const inSection = href === ROUTES.home ? section === '(home)' : `/${section}` === href;
    return inSection ? (rest.length === 0 ? 'page' : 'true') : undefined;
  };
}

/** The menu's two marks, drawn in the text's colour with the header's stroke: three lines to open, a cross to close. */
const ICONS = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5L5 19',
} as const;

const Icon: FC<{ name: keyof typeof ICONS }> = ({ name }) => (
  <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={ICONS[name]} />
  </svg>
);

const Byline: FC<{ onClick?: () => void }> = ({ onClick }) => (
  <Link className={styles.byline} href={ROUTES.home} onClick={onClick}>
    <strong>{BRAND}</strong>, {ROLE}
  </Link>
);

/**
 * The byline as the header, sticky. Where the line fits: name and post on the left, the four pages and Download CV on the
 * right. Narrower (tablets, phones): name and post with a menu icon that opens a panel on the page's own paper, a
 * column on the right edge of a tablet and the whole screen of a phone. Under the pages, the ways to reach her: Email me,
 * Download CV, LinkedIn, GitHub.
 */
export const SiteHeader: FC = () => {
  const current = useCurrent();
  const pathname = usePathname();
  // the panel is open on the page it was opened on: any move to another page (a link, the browser's Back) closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  /** Whether the open menu was opened by a click or a tap (a press of Enter or Space on the button has detail 0). */
  const openedByPointer = useRef(false);
  const panelId = useId();
  const close = (): void => setOpenOn(null);

  // a modal dialog: the page behind it is inert, Esc closes it (onClose), focus goes back to the menu icon when it closes
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      // the dialog would focus its first link, the byline; the button that closes it is where the thumb already is.
      // A ring only after the keyboard: a scripted focus would otherwise get one after a tap in Safari (it does not
      // focus a tapped button) and in every browser after a keyboard step earlier on the page.
      closeButton.current?.focus({ focusVisible: !openedByPointer.current });
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  // a window widened past the point where the line fits shows the line: the panel has no place there
  useEffect(() => {
    if (!open) return;
    const fits = window.matchMedia(ROW_FITS);
    const onChange = (): void => {
      if (fits.matches) setOpenOn(null);
    };
    fits.addEventListener('change', onChange);
    return () => fits.removeEventListener('change', onChange);
  }, [open]);

  return (
    <header className={styles.root}>
      <Byline />
      <div className={styles.row}>
        <nav aria-label={MAIN_NAV_LABEL}>
          <ul className={styles.menu}>
            {NAV.map(({ label, href }) => {
              const here = current(href);
              return (
                <li key={href}>
                  <Link className={styles.item} href={href} aria-current={here}>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <CvLink />
      </div>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={MENU_LABEL}
        onClick={(event) => {
          openedByPointer.current = event.detail > 0;
          setOpenOn(pathname);
        }}
      >
        <Icon name="menu" />
      </button>
      <dialog
        ref={dialog}
        id={panelId}
        className={styles.panel}
        aria-label={MENU_LABEL}
        onClose={close}
        // the sheet fills the dialog, so a click on the dialog itself is a click on the page beside the panel
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {/* built only while open: the page's HTML carries the pages once (the header's row), not twice for a reader without CSS */}
        {open ? (
          <div className={styles.sheet}>
            <div className={styles.top}>
              <Byline onClick={close} />
              <button ref={closeButton} type="button" className={styles.toggle} aria-label={CLOSE_LABEL} onClick={close}>
                <Icon name="close" />
              </button>
            </div>
            <nav aria-label={MAIN_NAV_LABEL}>
              <ul className={styles.list}>
                {NAV.map(({ label, href }) => {
                  const here = current(href);
                  return (
                    <li key={href}>
                      <Link className={styles.entry} href={href} aria-current={here} onClick={close}>
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <p className={styles.actions}>
              <EmailLink />
              <CvLink />
              <QuietLink href={CONTACTS.linkedin}>{LINKEDIN_LABEL}</QuietLink>
              <QuietLink href={CONTACTS.github}>{GITHUB_LABEL}</QuietLink>
            </p>
          </div>
        ) : null}
      </dialog>
    </header>
  );
};

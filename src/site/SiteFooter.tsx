import { CONTACTS, FOOTER } from '@/content/site/common';
import { FooterNav } from './FooterNav';
import styles from './SiteFooter.module.css';

/** Quiet footer name and role, the pages, the elsewhere links, the line on figures. No second CTA. */
export function SiteFooter() {
  const elsewhere = [
    { label: 'LinkedIn', href: CONTACTS.linkedin },
    { label: 'GitHub', href: CONTACTS.github },
    { label: 'CV', href: CONTACTS.cv },
    ...(CONTACTS.telegram ? [{ label: 'Telegram', href: CONTACTS.telegram }] : []),
  ];
  return (
    <footer className={styles.foot}>
      <div className={styles.inner}>
        <div>
          <p className={styles.name}>{FOOTER.name}</p>
          <p className={styles.role}>{FOOTER.role}</p>
        </div>
        <FooterNav />
        <ul className={styles.col} aria-label="Elsewhere">
          {elsewhere.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
            </li>
          ))}
        </ul>
        <div className={styles.legal}>
          <span>{FOOTER.copy}</span>
          <span>{FOOTER.figures}</span>
        </div>
      </div>
    </footer>
  );
}

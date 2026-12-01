import { Button } from '@/ui/Button';
import { Eyebrow } from '@/ui/Eyebrow';
import { callHref, CONTACTS, CTA_LABELS } from '@/content/site/common';
import { CONTACT } from '@/content/site/contact';
import { CopyEmail } from '../CopyEmail';
import styles from './Contact.module.css';

/** The contact page: the pine hero under the header tab with the call, then every other way in. */
export function Contact() {
  const external = callHref().startsWith('http');
  return (
    <>
      <section className={styles.hero} aria-labelledby="contact-title">
        <Eyebrow onDark>{CONTACT.eyebrow}</Eyebrow>
        <h1 id="contact-title" className={styles.title}>{CONTACT.title}</h1>
        <p className={styles.lead}>{CONTACT.lead}</p>
        <div className={styles.actions}>
          <Button variant="action" href={callHref()} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className={styles.go}>
            {CTA_LABELS.call}
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Button>
        </div>
      </section>

      <section className={styles.options} aria-label="Other ways to reach me">
        <ul className={styles.card}>
          <li className={styles.row}>
            <span className={styles.key}>Email</span>
            <CopyEmail linkClassName={styles.value} buttonClassName={styles.copy} />
          </li>
          <li className={styles.row}>
            <span className={styles.key}>LinkedIn</span>
            <a className={styles.value} href={CONTACTS.linkedin} target="_blank" rel="noreferrer">{CONTACTS.linkedin.replace('https://www.', '')}</a>
          </li>
          <li className={styles.row}>
            <span className={styles.key}>GitHub</span>
            <a className={styles.value} href={CONTACTS.github} target="_blank" rel="noreferrer">{CONTACTS.github.replace('https://', '')}</a>
          </li>
          <li className={styles.row}>
            <span className={styles.key}>{CONTACT.cv.label}</span>
            <a className={styles.value} href={CONTACT.cv.href} target="_blank" rel="noreferrer">Download CV</a>
          </li>
        </ul>
        <p className={styles.situation}>{CONTACT.situation}</p>
      </section>
    </>
  );
}

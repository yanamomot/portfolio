import { Button } from '@/ui/Button';
import { callHref, CONTACTS, CTA, CTA_LABELS } from '@/content/site/common';
import { CopyEmail } from './CopyEmail';
import styles from './CtaBlock.module.css';

/** Closing block: the call and email actions, three quiet links, and the "Your question" note card. */
export function CtaBlock({ id = 'contact' }: { id?: string }) {
  const external = callHref().startsWith('http');
  return (
    <section id={id} className={styles.cta} aria-labelledby={`${id}-title`}>
      <div>
        <h2 id={`${id}-title`} className={styles.title}>{CTA.title}</h2>
        <div className={styles.actions}>
          <Button variant="action" href={callHref()} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className={styles.go}>
            {CTA_LABELS.call}
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Button>
          <Button variant="glass" href={`mailto:${CONTACTS.email}?subject=${encodeURIComponent(CTA.emailSubject)}`}>{CTA_LABELS.email}</Button>
        </div>
        <p className={styles.quiet}>
          <a href={CONTACTS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={CONTACTS.cv} target="_blank" rel="noreferrer">CV</a>
          <a href={CONTACTS.github} target="_blank" rel="noreferrer">GitHub</a>
        </p>
      </div>
      <div className={styles.note}>
        <p className={styles.k}>{CTA.note.label}</p>
        <p className={styles.text}>{CTA.note.text}</p>
        <p className={styles.mail}>
          <CopyEmail linkClassName={styles.address} buttonClassName={styles.copy} />
        </p>
      </div>
    </section>
  );
}

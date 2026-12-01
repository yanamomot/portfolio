import { CASE_FACTS, CASE_HEADER } from '@/content/site/case';
import { Eyebrow } from '@/ui/Eyebrow';
import styles from './CaseHeader.module.css';

/** The case header: eyebrow, H1, lead, the Role · Time · Share fact line and the NDA line. Static. */
export function CaseHeader() {
  return (
    <section className={styles.hero} aria-labelledby="case-title">
      <Eyebrow onDark>{CASE_HEADER.eyebrow}</Eyebrow>
      <h1 id="case-title" className={styles.title}>
        {CASE_HEADER.title}
      </h1>
      <p className={styles.lead}>{CASE_HEADER.lead}</p>
      <dl className={styles.facts}>
        {CASE_FACTS.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.nda}>{CASE_HEADER.nda}</p>
    </section>
  );
}

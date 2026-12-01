import { HOME } from '@/content/site/home';
import { Eyebrow } from '@/ui/Eyebrow';
import { Reveal } from '@/ui/Reveal';
import { HomeFaq } from './HomeFaq';
import styles from './Practical.module.css';

/** What a recruiter checks first: relocation, location, start, format, level, languages, stack, and the question about the numbers. */
export function Practical() {
  const p = HOME.practical;
  return (
    <section className={styles.section} aria-labelledby="practical-title">
      <div className={styles.grid}>
        <Reveal>
          <Eyebrow>{p.eyebrow}</Eyebrow>
          <h2 id="practical-title" className={styles.title}>
            {p.title}
          </h2>
          <p className={styles.lead}>{p.lead}</p>
        </Reveal>
        <Reveal i={1}>
          <dl className={styles.kv}>
            {p.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
          <HomeFaq items={p.faq} />
        </Reveal>
      </div>
    </section>
  );
}

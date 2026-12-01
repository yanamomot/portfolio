import { HOME } from '@/content/site/home';
import { Reveal } from '@/ui/Reveal';
import { HomeSection } from './HomeSection';
import styles from './References.module.css';

type Item = { text: string; name: string; role: string; initials: string };

/** The two recommendations on the tinted ground: short on Home, in full on About (`items`); each links to the original on LinkedIn. */
export function References({ items }: { items?: readonly Item[] } = {}) {
  const r = { ...HOME.refs, items: items ?? HOME.refs.items };
  return (
    <HomeSection labelId="refs-title" eyebrow={r.eyebrow} title={r.title} tinted>
      <div className={styles.recs}>
        {r.items.map((q, i) => (
          <Reveal as="figure" key={q.name} i={i} className={styles.rec}>
            <blockquote>
              <p>“{q.text}”</p>
            </blockquote>
            <figcaption className={styles.who}>
              <span className={styles.ava} aria-hidden="true">
                {q.initials}
              </span>
              <span>
                <b>{q.name}</b>
                <span>{q.role}</span>
              </span>
            </figcaption>
            <a className={styles.link} href={r.link.href} target="_blank" rel="noreferrer">
              {r.link.label} <span aria-hidden="true">↗</span>
            </a>
          </Reveal>
        ))}
      </div>
    </HomeSection>
  );
}

import type { WORK } from '@/content/site/work';
import styles from './CaseCard.module.css';

type Case = typeof WORK.case;

/** The ERP card: a framed real screen on a sage drafting panel, the role, the title and two figures; the whole card is the link. */
export function CaseCard({ href, role, title, shot, facts, cta }: Case) {
  return (
    <a className={styles.big} href={href}>
      <div className={styles.panel}>
        <div className={styles.peek}>
          {/* the largest image of /work (its LCP): fetched first, not lazily */}
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="eager" fetchPriority="high" decoding="async" />
        </div>
      </div>
      <div>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.chip}>{role}</span>
        <dl className={styles.facts}>
          {facts.map((f) => (
            <div key={f.value}>
              <dt>{f.value}</dt>
              <dd>{f.line}</dd>
            </div>
          ))}
        </dl>
        <span className={styles.more}>
          {cta}
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
        </span>
      </div>
    </a>
  );
}

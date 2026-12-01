import { HOME } from '@/content/site/home';
import { ArrowLink } from '@/ui/ArrowLink';
import { Reveal } from '@/ui/Reveal';
import { Picture } from '../Picture';
import { HomeSection } from './HomeSection';
import styles from './SelectedWork.module.css';

/** The ERP as one big card (a framed real screen and two figures, each with its source), then two smaller projects. The role sits under each title; only the lead role is dark. */
export function SelectedWork() {
  const w = HOME.work;
  const erp = w.erp;
  return (
    <HomeSection id={w.id} labelId="work-title" eyebrow={w.eyebrow} title={w.title}>
      <Reveal>
        <a className={styles.big} href={erp.href}>
          <div className={styles.panel}>
            <div className={styles.peek}>
              <img src={erp.shot.src} alt={erp.shot.alt} width={erp.shot.width} height={erp.shot.height} loading="lazy" decoding="async" />
            </div>
          </div>
          <div>
            <h3 className={styles.bigTitle}>{erp.title}</h3>
            <span className={`${styles.chip} ${styles.chipLead}`}>{erp.role}</span>
            <dl className={styles.facts}>
              {erp.facts.map((f) => (
                <div key={f.line}>
                  <dt>{f.value}</dt>
                  <dd>
                    {f.line}
                    {f.source && `, ${f.source}`}
                  </dd>
                </div>
              ))}
            </dl>
            <span className={styles.more}>
              {erp.cta}
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            </span>
          </div>
        </a>
      </Reveal>
      <ul className={styles.cards}>
        {w.cards.map((c, i) => (
          <li key={c.name}>
            <Reveal i={i} className={styles.cardWrap}>
              <a className={styles.card} href={c.href}>
                <div className={styles.cardPeek}>
                  <Picture base={c.cover} sizes="(max-width: 900px) 90vw, 620px" alt={`${c.name}, a real screen`} />
                </div>
                <div className={styles.meta}>
                  <h3>{c.name}</h3>
                  <span className={styles.chip}>{c.role}</span>
                  <p>{c.line}</p>
                </div>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
      <p className={styles.all}>
        <ArrowLink href={w.all.href}>{w.all.label}</ArrowLink>
      </p>
    </HomeSection>
  );
}

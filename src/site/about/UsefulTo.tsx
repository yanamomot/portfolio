import { USEFUL_TO } from '@/content/site/about';
import { HomeSection } from '@/site/home/HomeSection';
import { Reveal } from '@/ui/Reveal';
import styles from './UsefulTo.module.css';

/** Three kinds of team on the tinted ground, equal-height cards, each with a link to its proof; the fit line under them. */
export function UsefulTo() {
  return (
    <HomeSection id="useful" labelId="useful-title" eyebrow={USEFUL_TO.eyebrow} title={USEFUL_TO.title} tinted>
      <ul className={styles.list}>
        {USEFUL_TO.items.map((item, i) => (
          <Reveal as="li" key={item.title} i={i} className={styles.card}>
            <h3 className={styles.name}>{item.title}</h3>
            <p className={styles.line}>{item.line}</p>
            <a className={styles.proof} href={item.proof.href}>
              {item.proof.label} <span aria-hidden="true">→</span>
            </a>
          </Reveal>
        ))}
      </ul>
      <p className={styles.fit}>{USEFUL_TO.fit}</p>
    </HomeSection>
  );
}

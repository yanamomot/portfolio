import { CASE_OUTCOME } from '@/content/site/case';
import { Picture } from '../Picture';
import styles from './Outcome.module.css';

/** «What changed on the floor»: the one result card with the real weekly report, then three quieter results. */
export function Outcome() {
  const { card, rows } = CASE_OUTCOME;
  return (
    <>
      <div className={styles.card}>
        <h3 className={styles.title}>{card.title}</h3>
        <p className={styles.text}>{card.text}</p>
        <figure className={styles.shot}>
          <Picture base={card.shot.base} widths={card.shot.widths} sizes="(max-width: 900px) 90vw, 760px" alt={card.shot.alt} className={styles.img} />
          <figcaption>{card.shot.caption}</figcaption>
        </figure>
      </div>
      <ul className={styles.rows}>
        {rows.map((r) => (
          <li key={r.title}>
            <h3>{r.title}</h3>
            <p>{r.line}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

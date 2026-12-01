import { HOME } from '@/content/site/home';
import { HomeSection } from './HomeSection';
import styles from './Thesis.module.css';

const TILE = [styles.q, styles.s, styles.d];

/** The pause between the work and the method: question, sketch, done as three tiles over one large line (#why). */
export function Thesis() {
  const t = HOME.thesis;
  return (
    <HomeSection
      id={t.id}
      labelId="thesis-title"
      title={t.title}
      titleSize="thesis"
      lead={t.lead}
      align="center"
      flush
      above={
        <div className={styles.tiles} aria-hidden="true">
          {t.tiles.map((tile, i) => (
            <span key={tile} className={`${styles.tile} ${TILE[i]}`}>
              {tile}
            </span>
          ))}
        </div>
      }
    />
  );
}

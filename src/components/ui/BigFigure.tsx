import { FIGURES, type FigureId } from '@/content/case/figures';
import styles from './BigFigure.module.css';

type Props = {
  id: FigureId;
  showSource?: boolean;
  /** `dark`: the value is lit in the accent on a dark canvas; otherwise it is the state colour on a light surface. */
  ground?: 'light' | 'dark';
};

/** One proof figure: the value as the anchor, the label as the rest of the sentence, the source on request. */
export function BigFigure({ id, showSource = false, ground = 'light' }: Props) {
  const f = FIGURES[id];
  return (
    <p className={styles.figure} data-ground={ground}>
      <span className={styles.value} data-value="">{f.value}</span> <span className={styles.label}>{f.label}</span>
      {showSource ? (
        <span className={styles.source}>
          <span className="visually-hidden">. Source: </span>
          {f.source}
        </span>
      ) : null}
    </p>
  );
}

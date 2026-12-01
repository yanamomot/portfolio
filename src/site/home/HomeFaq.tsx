import styles from './HomeFaq.module.css';

/** The questions under the practical list, collapsed: white 20-radius rows with a + / – mark. */
export function HomeFaq({ items, open = false }: { items: readonly { q: string; a: string }[]; /** Every answer expanded (About). */ open?: boolean }) {
  return (
    <div className={styles.faq}>
      {items.map(({ q, a }) => (
        <details key={q} className={styles.row} open={open}>
          <summary className={styles.summary}>{q}</summary>
          <p className={styles.answer}>{a}</p>
        </details>
      ))}
    </div>
  );
}

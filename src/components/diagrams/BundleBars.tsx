import { nowrap } from "@/content/case/text";
import styles from "./BundleBars.module.css";

/* Build output before and after the split by audience (#63010), minified. */
const PAIRS = [
  {
    name: "Shared code every page loads",
    before: 5.2,
    after: 0.8,
    unit: "MB",
    beforeText: "5.2 MB",
    afterText: "0.8 MB",
  },
  {
    name: "Worker report",
    before: 1240,
    after: 60,
    unit: "KB",
    beforeText: "1.24 MB",
    afterText: "60 KB",
  },
] as const;

const W = 340;
const BAR_H = 16;

/** Two pairs of bars, each pair on its own scale (the before value is the full width), with a table for readers. */
export function BundleBars() {
  return (
    <figure className={styles.figure}>
      <svg viewBox={`0 0 ${W} 150`} className={styles.svg} aria-hidden="true">
        {PAIRS.map((p, i) => {
          const y = 18 + i * 72;
          const after = Math.max(3, (p.after / p.before) * (W - 110));
          return (
            <g key={p.name}>
              <text x={0} y={y - 4} className={styles.name}>
                {p.name}
              </text>
              <rect
                x={0}
                y={y + 2}
                width={W - 110}
                height={BAR_H}
                rx={3}
                className={styles.before}
              />
              <text x={W - 104} y={y + 14} className={styles.value}>
                {nowrap(p.beforeText)}
              </text>
              <rect
                x={0}
                y={y + 24}
                width={after}
                height={BAR_H}
                rx={3}
                className={styles.after}
              />
              <text x={after + 6} y={y + 36} className={styles.valueAfter}>
                {nowrap(p.afterText)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className={styles.caption}>
        Before and after the split, build output, minified.
      </figcaption>
      {/* a table ignores the 1px box of .visually-hidden and widens the page: the wrapper is clipped, the table stays readable */}
      <div className="visually-hidden">
        <table>
          <caption>Bundle sizes before and after the split</caption>
          <thead>
            <tr>
              <th scope="col">Bundle</th>
              <th scope="col">Before</th>
              <th scope="col">After</th>
            </tr>
          </thead>
          <tbody>
            {PAIRS.map((p) => (
              <tr key={p.name}>
                <th scope="row">{p.name}</th>
                <td>{p.beforeText}</td>
                <td>{p.afterText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

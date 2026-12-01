import type { ReactNode } from 'react';
import styles from './svg.module.css';

/* Shared parts of the page's hand-drawn diagrams. Colours come from the page tokens through CSS classes; strokes that
   carry no meaning use currentColor. */

type Tone = 'plain' | 'state' | 'muted';

type Box = { x: number; y: number; w: number; h: number };

/** A box with a centred one-line label (two lines when `sub` is given). */
export function Node({ x, y, w, h, label, sub, tone = 'plain' }: Box & { label: string; sub?: string; tone?: Tone }) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g className={styles.node} data-tone={tone}>
      <rect x={x} y={y} width={w} height={h} rx={8} />
      <text x={cx} y={sub ? cy - 3 : cy + 4} textAnchor="middle" className={styles.label}>
        {label}
      </text>
      {sub ? (
        <text x={cx} y={cy + 13} textAnchor="middle" className={styles.sub}>
          {sub}
        </text>
      ) : null}
    </g>
  );
}

/** A dashed frame around a group of nodes, its title on the top edge. */
export function Group({ x, y, w, h, title }: Box & { title: string }) {
  return (
    <g className={styles.group}>
      <rect x={x} y={y} width={w} height={h} rx={12} />
      <text x={x + 12} y={y - 6} className={styles.groupTitle}>
        {title}
      </text>
    </g>
  );
}

/** The arrowhead marker; one per SVG, referenced by `Arrow` through its id. */
export function ArrowHead({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
      </marker>
    </defs>
  );
}

/** A straight arrow with an optional label at its middle. `broken` draws it dashed with a cross: the link that fails. */
export function Arrow({
  from,
  to,
  label,
  marker,
  broken,
  labelOffset = [0, -6],
}: {
  from: [number, number];
  to: [number, number];
  label?: string;
  marker?: string;
  broken?: boolean;
  labelOffset?: [number, number];
}) {
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  return (
    <g className={styles.arrow} data-broken={broken || undefined}>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeDasharray={broken ? '5 5' : undefined} markerEnd={marker ? `url(#${marker})` : undefined} />
      {broken ? (
        <g className={styles.cross}>
          <line x1={mx - 6} y1={my - 6} x2={mx + 6} y2={my + 6} />
          <line x1={mx + 6} y1={my - 6} x2={mx - 6} y2={my + 6} />
        </g>
      ) : null}
      {label ? (
        <text x={mx + labelOffset[0]} y={my + labelOffset[1]} textAnchor="middle" className={styles.arrowLabel}>
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** A figure for one diagram: the picture (role img, named by `label`) and a visible caption. */
export function Diagram({ viewBox, label, caption, children, className }: { viewBox: string; label: string; caption?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={[styles.figure, className].filter(Boolean).join(' ')}>
      <svg viewBox={viewBox} role="img" aria-label={label} className={styles.svg}>
        {children}
      </svg>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}

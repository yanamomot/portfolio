'use client';

import { useRef, type KeyboardEvent } from 'react';
import { MAP_ORDER, mapTiles, type ModuleId } from '@/content/case/map';
import { useMediaQuery } from '@/lib/useMediaQuery';
import styles from './FactoryMap.module.css';

const COLS = 3;
const WINDOWS = 8;
const ONE_COLUMN = '(max-width: 719px)';

/** Row and column of the i-th module: the grid is filled in a snake, so the path runs without crossing. */
function gridPosition(i: number): [number, number] {
  const row = Math.floor(i / COLS);
  const col = row % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS);
  return [row, col];
}

const indexAt = (row: number, col: number) => MAP_ORDER.findIndex((_, i) => {
  const [r, c] = gridPosition(i);
  return r === row && c === col;
});

/** The path through the tile centres, in grid units (0..3). */
const SEAM = MAP_ORDER.map((_, i) => {
  const [r, c] = gridPosition(i);
  return `${c + 0.5},${r + 0.5}`;
}).join(' ');

/**
 * The factory as a 3×3 of cards: nine modules in the order a mattress meets them, joined by one dashed path. A card's
 * lit dots are my share of today's code in it. Each card opens the module's panel.
 */
export function FactoryMap({ onOpen, openId = null }: { onOpen: (id: ModuleId) => void; openId?: ModuleId | null }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const oneColumn = useMediaQuery(ONE_COLUMN);

  const move = (to: number) => {
    if (to < 0 || to >= MAP_ORDER.length) return;
    refs.current[to]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    /* modified keys belong to the browser (Alt+Left is Back) and the reader */
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const [row, col] = gridPosition(i);
    let to = -1;
    if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = MAP_ORDER.length - 1;
    else if (oneColumn) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') to = i + 1;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') to = i - 1;
    } else {
      if (e.key === 'ArrowRight') to = indexAt(row, col + 1);
      if (e.key === 'ArrowLeft') to = indexAt(row, col - 1);
      if (e.key === 'ArrowDown') to = indexAt(row + 1, col);
      if (e.key === 'ArrowUp') to = indexAt(row - 1, col);
    }
    const handled = ['Home', 'End', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key);
    if (!handled) return;
    /* at an edge the key does nothing, on every layout, and never scrolls the page */
    e.preventDefault();
    move(to);
  };

  return (
    <div className={styles.map}>
      <svg className={styles.route} viewBox="0 0 3 3" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={SEAM} />
      </svg>
      <ol role="list" className={styles.grid} aria-label="The nine modules, in the order a mattress meets them">
        {MAP_ORDER.map((id, i) => {
          const t = mapTiles[id];
          const [row, col] = gridPosition(i);
          const lit = Math.round((t.share / 100) * WINDOWS);
          return (
            <li key={id} className={styles.cell} style={{ gridRow: row + 1, gridColumn: col + 1 }}>
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                className={styles.tile}
                data-module={id}
                data-partly={t.partly || undefined}
                data-open={openId === id || undefined}
                tabIndex={0}
                aria-haspopup="dialog"
                onClick={() => onOpen(id)}
                onKeyDown={(e) => onKeyDown(e, i)}
              >
                <span className={styles.head}>
                  <span className={styles.step}>{i + 1}</span>{' '}
                  <span className="visually-hidden">of {MAP_ORDER.length}:</span>{' '}
                  <span className={styles.name}>{t.name}.</span>
                </span>{' '}
                {/* only the exception keeps its line on the tile; the others live in the module panel */}
                {t.partly ? <span className={styles.line}>{t.line}</span> : null}{' '}
                <span className={styles.foot}>
                  <span className={styles.windows} aria-hidden="true">
                    {Array.from({ length: WINDOWS }, (_, w) => (
                      <i key={w} data-lit={w < lit || undefined} />
                    ))}
                  </span>
                  <span className={styles.share}>
                    {t.share}% mine{' '}
                    <span className="visually-hidden">of today’s code</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

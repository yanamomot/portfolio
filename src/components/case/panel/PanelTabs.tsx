'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import styles from './PanelTabs.module.css';

type PanelTab = { id: string; label: string; render: () => ReactNode };

/** ARIA tabs: arrow keys, Home and End move and select; only the active panel is mounted. */
export function PanelTabs({ tabs, label }: { tabs: PanelTab[]; label: string }) {
  const [active, setActive] = useState(tabs[0].id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const index = Math.max(0, tabs.findIndex((t) => t.id === active));
  const panelRef = useRef<HTMLDivElement>(null);
  /* the panel is a Tab stop only when nothing inside it can take focus (WAI-ARIA tabs) */
  const [panelStop, setPanelStop] = useState(true);
  useEffect(() => {
    setPanelStop(!panelRef.current?.querySelector('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, iframe, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'));
  }, [active]);

  const select = (i: number) => {
    const next = (i + tabs.length) % tabs.length;
    setActive(tabs[next].id);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select(keys[e.key]);
  };

  return (
    <div className={styles.tabs}>
      <div role="tablist" aria-label={label} className={styles.list} onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={i === index}
            aria-controls={`${base}-panel`}
            tabIndex={i === index ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        ref={panelRef}
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${tabs[index].id}`}
        className={styles.panel}
        tabIndex={panelStop ? 0 : undefined}
      >
        {tabs[index].render()}
      </div>
    </div>
  );
}

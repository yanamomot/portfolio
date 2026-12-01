'use client';

import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import type { CaseSectionDef } from '@/content/site/case';
import { useActiveSection } from '@/lib/useActiveSection';
import { OnThisPage } from './OnThisPage';
import { SectionBar } from './SectionBar';
import styles from './ReadingLayout.module.css';

/**
 * The current section and the jump to one, shared by the rail and the phone bar. A jump is remembered until the page
 * arrives there or the reader scrolls on: the last sections never reach the scroll-spy line at the page end, and the
 * label must keep naming the section the reader chose.
 */
function useSectionNav(ids: readonly string[]) {
  const { active } = useActiveSection(ids);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    if (picked === null) return;
    if (active === picked) return setPicked(null);
    const release = () => setPicked(null);
    const events = ['wheel', 'touchmove', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, release, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, release));
  }, [picked, active]);

  const jump = useCallback((id: string, event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(id);
    if (!target) return; // the plain anchor still works
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${id}`);
    setPicked(id);
  }, []);

  /* above the first section nothing has passed the line yet: the first one is current, so exactly one item always is */
  return { current: picked ?? active ?? ids[0], jump };
}

/** The sticky "On this page" rail (220) on the left of the reading column (848); on a phone the rail becomes a sticky bar and a sheet. */
export function ReadingLayout({ sections, children }: { sections: CaseSectionDef[]; children: ReactNode }) {
  const { current, jump } = useSectionNav(sections.map((s) => s.id));
  return (
    <div>
      <SectionBar sections={sections} current={current} onJump={jump} />
      <div className={styles.grid}>
        <OnThisPage sections={sections} current={current} onJump={jump} />
        <article className={styles.read}>{children}</article>
      </div>
    </div>
  );
}

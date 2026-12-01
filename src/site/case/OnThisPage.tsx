import type { MouseEvent } from 'react';
import type { CaseSectionDef } from '@/content/site/case';
import { RAIL_CTA } from '@/content/site/case';
import { callHref } from '@/content/site/common';
import { Button } from '@/ui/Button';
import styles from './OnThisPage.module.css';

export type JumpHandler = (id: string, event: MouseEvent<HTMLAnchorElement>) => void;

/** The list of section links, shared by the rail and the phone sheet. Exactly one link is current. */
export function SectionLinks({ sections, current, onJump, listClass, linkClass }: { sections: CaseSectionDef[]; current: string | null; onJump: JumpHandler; listClass: string; linkClass: string }) {
  return (
    <ol className={listClass}>
      {sections.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className={linkClass} aria-current={s.id === current ? 'true' : undefined} onClick={(e) => onJump(s.id, e)}>
            {s.nav}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Desktop rail: sticky under the header on the left of the article, hidden under 1024 (the section bar takes over). */
export function OnThisPage({ sections, current, onJump }: { sections: CaseSectionDef[]; current: string | null; onJump: JumpHandler }) {
  return (
    <div className={styles.rail}>
      <nav aria-label="On this page">
        <p className={styles.t}>On this page</p>
        <SectionLinks sections={sections} current={current} onJump={onJump} listClass={styles.list} linkClass={styles.link} />
      </nav>
      <div className={styles.cta}>
        <b>{RAIL_CTA.title}</b>
        <Button variant="dark" className={styles.book} href={callHref()}>
          {RAIL_CTA.button}
        </Button>
        <a className={styles.cv} href={RAIL_CTA.cv.href} target="_blank" rel="noreferrer">
          {RAIL_CTA.cv.label}
        </a>
      </div>
    </div>
  );
}

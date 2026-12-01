'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaseSectionDef } from '@/content/site/case';
import { useModalDialog } from '@/lib/useModalDialog';
import { SectionLinks, type JumpHandler } from './OnThisPage';
import styles from './SectionBar.module.css';

type Props = { sections: CaseSectionDef[]; current: string | null; onJump: JumpHandler };

/** Phone and tablet: a sticky bar under the header naming the current section; a tap opens the list as a modal sheet. */
export function SectionBar({ sections, current, onJump }: Props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = (sections.find((s) => s.id === current) ?? sections[0]).nav;
  const closeSheet = useCallback(() => setOpen(false), []);
  const { dialogProps, close } = useModalDialog({ open, onClose: closeSheet, triggerRef: trigger });

  /* the bar is a phone and tablet control: widening to the desktop layout closes the sheet */
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => mq.matches && setOpen(false);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [open]);

  return (
    <>
      <button ref={trigger} type="button" className={styles.bar} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <small>On this page</small>
        <span>{name}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <dialog
        {...dialogProps}
        className={styles.sheet}
        aria-label="On this page"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <SectionLinks
          sections={sections}
          current={current}
          listClass={styles.list}
          linkClass={styles.link}
          onJump={(id, e) => {
            setOpen(false);
            onJump(id, e);
          }}
        />
      </dialog>
    </>
  );
}

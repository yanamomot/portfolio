'use client';

import { useEffect, useRef } from 'react';
import type { ModuleId } from '@/content/case/map';
import { ModulePanel } from '../panel/ModulePanel';
import { useHashPanel } from '../panel/useHashPanel';
import { FactoryMap } from './FactoryMap';

/** The map and the module panel it opens; the open module lives in the address (#map-<id>). */
export function MapSection() {
  const [openId, setOpenId] = useHashPanel();
  const last = useRef<ModuleId | null>(null);

  /* the panel has closed, any way (button, Esc, backdrop, Back): focus goes to the tile of the module it showed last */
  useEffect(() => {
    if (openId) {
      last.current = openId;
      return;
    }
    const id = last.current;
    last.current = null;
    if (id) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-module="${id}"]`)?.focus({ preventScroll: true }));
  }, [openId]);

  const close = () => setOpenId(null);

  return (
    <>
      <FactoryMap onOpen={(id: ModuleId) => setOpenId(id)} openId={openId} />
      <ModulePanel id={openId} onClose={close} onNavigate={setOpenId} />
    </>
  );
}

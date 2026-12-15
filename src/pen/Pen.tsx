'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { registerPen } from './writer';

/**
 * Makes `root` a pen root: its strokes are hidden and written once the reader reaches them (writer.ts). A root inside
 * another root is written by the outer one, as one gesture (the home hero: underline, arrow, note). The root's element
 * carries `data-pen-root` in the markup, so an inner root knows it is inside one before anything has run.
 */
export function usePen(root: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || element.parentElement?.closest('[data-pen-root]')) return;
    return registerPen(element);
  }, [root]);
}

type PenProps = {
  as?: 'span' | 'div' | 'figure';
  /** The drawing is on the first screen: written on load once any of it shows, not only past the 60 % line. */
  first?: boolean;
  /** The whole drawing is written in at most this many seconds (writer.ts); the shared limit when absent. */
  most?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * A pen root around drawings rendered on the server (HandNote, Plate, PortraitMark): the strokes and letters are built
 * there, so the browser gets finished paths and only this wrapper's few lines of script.
 */
export function Pen({ as: Tag = 'span', first = false, most, className, style, children }: PenProps) {
  const root = useRef<HTMLElement>(null);
  usePen(root);
  return (
    // a ref typed for HTMLElement fits all three tags; TypeScript cannot narrow a union of intrinsic elements here
    <Tag ref={root as RefObject<never>} className={className} style={style} data-pen-root="" data-pen-first={first ? '' : undefined} data-pen-most={most}>
      {children}
    </Tag>
  );
}

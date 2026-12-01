'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';
import styles from './SketchFrame.module.css';

/** A sketch line in % of the screen: `x` / `y` its start (0 when left out), `len` its length, `delay` in ms. */
type SketchLine = { x?: number; y?: number; len: number; dir: 'h' | 'v'; delay: number };
/** A name tag pinned at `x` / `y` % of the screen. */
type SketchTag = { x: number; y: number; label: string };

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  lines: readonly SketchLine[];
  tags: readonly SketchTag[];
  caption: ReactNode;
  /** The figure under the screen, with its source (the caption's second half). */
  figure?: ReactNode;
};

/** When the screen fades in and when the sketch lines leave, after the lines start (700 ms draw). */
const SCREEN_AT = 600;
const LINES_OUT_AT = 1800;

/**
 * A real screen with the sketch drawn first: the layout's own lines and names (s1), then the screen under them (s2, 600 ms, early for LCP),
 * then the lines fade (s3). The hidden start exists only under html.js with motion allowed (SketchFrame.module.css),
 * so without scripts and under reduced motion the screen shows at once and the sketch layer never does.
 */
export function SketchFrame({ src, alt, width, height, lines, tags, caption, figure }: Props) {
  const { ref, shown } = useReveal();
  /* s1 starts when the frame is in view; the timers move it on to s2 and s3 */
  const [later, setLater] = useState(1);
  const phase = shown ? later : 0;

  useEffect(() => {
    if (!shown) return;
    const toScreen = window.setTimeout(() => setLater(2), SCREEN_AT);
    const toDone = window.setTimeout(() => setLater(3), LINES_OUT_AT);
    return () => {
      window.clearTimeout(toScreen);
      window.clearTimeout(toDone);
    };
  }, [shown]);

  const cls = [styles.frame, phase >= 1 && styles.s1, phase >= 2 && styles.s2, phase >= 3 && styles.s3].filter(Boolean).join(' ');
  return (
    <figure className={styles.figure}>
      <div ref={ref} className={cls}>
        <div className={styles.skel} aria-hidden="true" />
        <img className={styles.shot} src={src} alt={alt} width={width} height={height} loading="eager" fetchPriority="high" decoding="async" />
        <div aria-hidden="true">
          {lines.map((l, i) => (
            <span
              key={i}
              className={`${styles.ln} ${l.dir === 'h' ? styles.h : styles.v}`}
              style={
                {
                  left: `${l.x ?? 0}%`,
                  top: `${l.y ?? 0}%`,
                  [l.dir === 'h' ? 'width' : 'height']: `${l.len}%`,
                  transitionDelay: `${l.delay}ms`,
                } as CSSProperties
              }
            />
          ))}
          {tags.map((t, i) => (
            <span key={i} className={styles.tag} style={{ left: `${t.x}%`, top: `${t.y}%` }}>
              {t.label}
            </span>
          ))}
        </div>
      </div>
      <figcaption className={styles.cap}>
        <span>{caption}</span>
        {figure && <span>{figure}</span>}
      </figcaption>
    </figure>
  );
}

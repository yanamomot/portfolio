'use client';

import dynamic from 'next/dynamic';
import { sandbox } from '@/content/case/sandbox';
import styles from './lazy.module.css';

/* The sandbox is its own chunk; until it arrives (or without JS) the frame keeps its final size and says what it is. */
export const LazySandbox = dynamic(() => import('./Sandbox').then((m) => m.Sandbox), {
  ssr: false,
  loading: () => (
    <div className={styles.slot}>
      <div className={styles.hold} aria-busy="true">
        <p>{sandbox.caption}</p>
      </div>
    </div>
  ),
});

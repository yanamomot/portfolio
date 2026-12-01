'use client';

import { useSyncExternalStore } from 'react';
import { isSoundOn, setSoundOn, subscribeSound } from './sounds';
import styles from './SoundToggle.module.css';

const serverSnapshot = () => false;

/** "Sound" switch: on = knob right on a navy track. Off by default. */
export function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, isSoundOn, serverSnapshot);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={styles.toggle}
      onClick={() => setSoundOn(!on)}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      Sound
    </button>
  );
}

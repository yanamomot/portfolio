'use client';

type SoundKind = 'success' | 'fail' | 'readOnly';

/* The real frontend scan sounds (src/assets/mp3), copied to public/. */
const SRC: Record<SoundKind, string> = {
  success: '/erp/sounds/success.mp3',
  fail: '/erp/sounds/fail.mp3',
  readOnly: '/erp/sounds/read-only.mp3',
};

// One page-wide switch, off by default; sounds never autoplay.
let on = false;
const listeners = new Set<() => void>();
const cache = new Map<SoundKind, HTMLAudioElement>();

export function isSoundOn(): boolean {
  return on;
}

export function setSoundOn(value: boolean): void {
  if (on === value) return;
  on = value;
  listeners.forEach((l) => l());
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Plays a scan sound; a no-op unless the "Sound" switch is on. */
export function playSound(kind: SoundKind): void {
  if (!on || typeof Audio === 'undefined') return;
  let audio = cache.get(kind);
  if (!audio) {
    audio = new Audio(SRC[kind]);
    audio.preload = 'auto';
    cache.set(kind, audio);
  }
  audio.currentTime = 0;
  // A browser may still refuse playback; a demo never fails because of sound.
  audio.play().catch(() => {});
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { CONTACTS } from '@/content/site/common';

const RESET_MS = 2000;

/** Copy the address and report "copied", or "failed" when the clipboard is missing or denied, for a moment. */
export function useCopyEmail() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const report = (next: 'copied' | 'failed') => {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), RESET_MS);
  };
  const copy = () => {
    // writeText is absent on insecure origins and can throw synchronously or reject when denied
    try {
      const done = navigator.clipboard?.writeText(CONTACTS.email);
      if (!done) return report('failed');
      done.then(
        () => report('copied'),
        () => report('failed'),
      );
    } catch {
      report('failed');
    }
  };
  return { copied: status === 'copied', failed: status === 'failed', copy };
}

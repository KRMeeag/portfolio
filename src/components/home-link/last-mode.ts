'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { Mode } from '@/components/mode-switch/mode-switch';

const key = 'last-mode';

function readMode(): Mode {
  try {
    return sessionStorage.getItem(key) === 'explore' ? 'explore' : 'skim';
  } catch {
    return 'skim';
  }
}

// It only changes on another page.
const subscribe = () => () => {};

/** The version of the site the visitor saw last. Skim, for someone who arrived from outside. */
export const useLastMode = () => useSyncExternalStore(subscribe, readMode, () => 'skim' as const);

/** Remembers the version of the site this page belongs to, for this visit only. */
export function RememberMode({ mode }: { mode: Mode }) {
  useEffect(() => {
    try {
      sessionStorage.setItem(key, mode);
    } catch {
      // Storage is off: the way back leads to Skim.
    }
  }, [mode]);
  return null;
}

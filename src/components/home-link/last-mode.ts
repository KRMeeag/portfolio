'use client';

import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { announceArrival } from '@/components/mode-change/mode-change';
import type { Mode } from '@/lib/routes';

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
  useLayoutEffect(() => announceArrival(mode), [mode]);
  useEffect(() => {
    try {
      sessionStorage.setItem(key, mode);
    } catch {
      // Storage is off: the way back leads to Skim.
    }
  }, [mode]);
  return null;
}

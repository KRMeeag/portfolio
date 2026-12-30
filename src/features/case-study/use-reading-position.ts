'use client';

import { useSyncExternalStore } from 'react';
import { lastPassed } from '@/lib/last-passed';
import type { Stop } from './blocks';

/** The part of the screen a block must reach to count as the one being read. */
const readingLine = { phone: 0.36, wide: 0.58 };
const wide = '(min-width: 56.25rem)';

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

/** The stop being read, or -1 while the cover is still on screen. */
export function useReadingPosition(stops: Stop[]) {
  const read = () => {
    const line = window.matchMedia(wide).matches ? readingLine.wide : readingLine.phone;
    const blocks = stops.map(({ id }) => document.getElementById(id));
    const current = lastPassed(blocks, window.innerHeight * line);
    return stops.findIndex(({ id }) => id === current?.id);
  };

  return useSyncExternalStore(subscribe, read, () => -1);
}

'use client';

import { useEffect } from 'react';
import type { Mode } from '@/components/mode-switch/mode-switch';
import { skipParcel } from './skip-parcel';
import { startKey } from './skip-parcel-script';

/**
 * Remembers which version of the site a visit began in. Someone who came for Skim and then has a
 * look at Explore gets no parcel: the hero is there at once, with a skeleton of the mini-me.
 */
export function VisitStart({ mode }: { mode: Mode }) {
  useEffect(() => {
    let start: string = mode;
    try {
      start = sessionStorage.getItem(startKey) ?? mode;
      sessionStorage.setItem(startKey, start);
    } catch {
      // Storage is off. Then this page counts as the start.
    }
    if (start === 'skim') skipParcel();
  }, [mode]);
  return null;
}

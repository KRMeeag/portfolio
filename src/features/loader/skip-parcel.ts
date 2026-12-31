'use client';

import { useSyncExternalStore } from 'react';
import { returningKey, skipKey } from './skip-parcel-script';

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const skipsParcel = () => skipKey in document.documentElement.dataset;

/** True when the hero opens without the loading screen, or when that is over. */
export const useSkipsParcel = () => useSyncExternalStore(subscribe, skipsParcel, () => false);

function skipParcel() {
  document.documentElement.dataset[skipKey] = '';
  listeners.forEach((listener) => listener());
}

/** Everything has arrived. From now on the browser has it. */
export function rememberVisit() {
  skipParcel();
  try {
    localStorage.setItem(returningKey, 'true');
  } catch {
    // Storage is off. The next visit shows the loading screen again, which is fine.
  }
}

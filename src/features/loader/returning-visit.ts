'use client';

import { useSyncExternalStore } from 'react';
import { returningKey } from './returning-visit-script';

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const isReturning = () => returningKey in document.documentElement.dataset;

/** True when the 3D files have been here before, so there is no need for the loading screen. */
export const useIsReturning = () => useSyncExternalStore(subscribe, isReturning, () => false);

/** Everything has arrived. From now on the browser has it. */
export function rememberVisit() {
  document.documentElement.dataset[returningKey] = '';
  try {
    localStorage.setItem(returningKey, 'true');
  } catch {
    // Storage is off. The next visit shows the loading screen again, which is fine.
  }
  listeners.forEach((listener) => listener());
}

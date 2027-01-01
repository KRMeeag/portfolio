'use client';

import { useSyncExternalStore } from 'react';
import { isSoundOn, setSound, subscribeToSwitch } from './sound';

/** Whether the visitor wants sound, and a way to change it. */
export function useSoundSwitch() {
  const isOn = useSyncExternalStore(subscribeToSwitch, isSoundOn, () => false);
  return { isOn, toggle: () => setSound(!isOn) };
}

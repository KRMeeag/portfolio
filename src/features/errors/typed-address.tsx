'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};

function readAddress() {
  const { pathname } = window.location;
  try {
    return decodeURI(pathname);
  } catch {
    return pathname;
  }
}

/** The address the visitor asked for. The page itself is the same file for every wrong address. */
export function TypedAddress() {
  return useSyncExternalStore(never, readAddress, () => '\u00a0');
}

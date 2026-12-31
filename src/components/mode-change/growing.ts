import { useSyncExternalStore } from 'react';

let isGrowing = false;
const watchers = new Set<() => void>();

export function setGrowing(value: boolean) {
  isGrowing = value;
  watchers.forEach((watcher) => watcher());
}

const watch = (watcher: () => void) => {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
};

/** Says whether Skim is on its way over Explore, from the press until Explore has left. */
export const useIsGrowing = () =>
  useSyncExternalStore(
    watch,
    () => isGrowing,
    () => false,
  );

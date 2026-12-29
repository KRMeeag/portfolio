'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
};
const readHash = () => window.location.hash;

/** Which project is in front. A link to one of them, such as `#sobre`, puts it there. */
export function usePicked(ids: string[]) {
  const [index, setIndex] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const hash = useSyncExternalStore(subscribe, readHash, () => '');
  const [lastHash, setLastHash] = useState('');

  const pick = (next: number) => {
    setIndex((next + ids.length) % ids.length);
    setHasMoved(true);
  };

  if (hash !== lastHash) {
    setLastHash(hash);
    const linked = ids.indexOf(hash.slice(1));
    if (linked >= 0) setIndex(linked);
  }

  // A second press on the same link doesn't change the address, but should still work.
  useEffect(() => {
    const follow = ({ target }: MouseEvent) => {
      const link = target instanceof Element && target.closest<HTMLAnchorElement>('a[href^="#"]');
      const linked = link ? ids.indexOf(link.hash.slice(1)) : -1;
      if (linked >= 0) setIndex(linked);
    };
    document.addEventListener('click', follow);
    return () => document.removeEventListener('click', follow);
  }, [ids]);

  return { index, pick, hasMoved };
}

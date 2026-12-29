'use client';

import { useCallback, type ReactNode } from 'react';
import type { ContactWay } from '@/lib/content/options';
import styles from './way.module.css';
import { useWays } from './ways';

/** Around a link: while the visitor points at it, the mini-me acts it out. */
export function Way({ way, children }: { way: ContactWay; children: ReactNode }) {
  const { playing, point, rest, register } = useWays();
  const keep = useCallback(
    (element: HTMLElement | null) => register(way, element),
    [register, way],
  );

  return (
    <span
      ref={keep}
      className={styles.way}
      data-playing={playing === way}
      onPointerEnter={() => point(way)}
      onPointerLeave={() => rest()}
      onFocus={() => point(way)}
      onBlur={() => rest()}
    >
      {children}
    </span>
  );
}

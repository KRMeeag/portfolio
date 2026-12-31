'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { useInView } from '@/lib/use-in-view';
import styles from './floating-controls.module.css';

/** The controls stand over the hero until only this much of it is left. */
const EDGE = '-44px 0px 0px';

/** Keeps the switch and the menu in the corner. Past the hero they get a background of their own. */
export function FloatingControls({ children }: { children: ReactNode }) {
  const hero = useRef<Element>(null);
  const findHero = useCallback((controls: Element | null) => {
    hero.current = controls?.closest('section') ?? null;
  }, []);
  const isOverHero = useInView(hero, { rootMargin: EDGE });

  return (
    <div ref={findHero} className={styles.controls} data-past={!isOverHero}>
      {children}
    </div>
  );
}

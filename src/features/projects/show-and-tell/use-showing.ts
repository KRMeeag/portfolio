'use client';

import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@/lib/use-media-query';
import type { GestureName } from '@/three/figure/gesture';

/** Milliseconds. The mini-me has to arrive, or change clothes, before it shows anything. */
const AFTER = { arriving: 1500, changing: 1700, talking: 30 };
const LASTS = 2600;

/** Where the hand points at each beat, on a screen wide enough for the arm. */
const ALONG: GestureName[] = ['showLevel', 'showLow', 'showHigh', 'showLevel'];

/** The mini-me shows the picture for a moment, each time there is something new to see. */
export function useShowing(beat: number) {
  const isPhone = useMediaQuery('(width < 61.25rem)');
  const isNarrow = useMediaQuery('(width < 75rem)');
  const [isShowing, setIsShowing] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const forget = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => forget, []);

  const along = isNarrow ? 'showLow' : (ALONG[beat] ?? 'showLevel');
  return {
    isPhone,
    gesture: isShowing ? (isPhone ? 'lookUp' : along) : null,
    show(when: keyof typeof AFTER) {
      forget();
      if (when !== 'talking') setIsShowing(false);
      timers.current = [
        setTimeout(() => setIsShowing(true), AFTER[when]),
        setTimeout(() => setIsShowing(false), AFTER[when] + LASTS),
      ];
    },
    stop() {
      forget();
      setIsShowing(false);
    },
  };
}

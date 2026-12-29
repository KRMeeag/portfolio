'use client';

import { useEffect, useRef } from 'react';
import { watchSounds } from '@/lib/sound/sound';
import styles from './sound.module.css';

const NUDGE = { translate: ['0', '2px', '0'] };
const NUDGE_LASTS = 320;

/** A speaker with waves when sound is on, and a cross when it is off. The waves move with sounds. */
export function Speaker({ isOn }: { isOn: boolean }) {
  const waves = useRef<SVGGElement>(null);

  useEffect(
    () =>
      watchSounds(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        waves.current?.animate(NUDGE, { duration: NUDGE_LASTS, easing: 'ease-out' });
      }),
    [],
  );

  return (
    <svg
      viewBox="0 0 24 24"
      width={22}
      height={22}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.speaker}
      data-on={isOn}
    >
      <path d="M3.5 9.6v4.8h3.3l4.7 3.9V5.7L6.8 9.6z" fill="currentColor" />
      <g ref={waves} className={styles.waves}>
        <path d="M15 9.3a4 4 0 0 1 0 5.4M17.9 6.6a7.8 7.8 0 0 1 0 10.8" />
      </g>
      <path className={styles.cross} d="M15.6 9.7l4.8 4.8M20.4 9.7l-4.8 4.8" />
    </svg>
  );
}

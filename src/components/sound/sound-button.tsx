'use client';

import type { Labels } from '@/lib/content/labels';
import { useSoundSwitch } from '@/lib/sound/use-sound-switch';
import { Speaker } from './speaker';
import styles from './sound.module.css';

type Props = { labels: Labels['sound']; className?: string };

/** Turns the sound on and off. */
export function SoundButton({ labels, className = '' }: Props) {
  const { isOn, toggle } = useSoundSwitch();

  return (
    <button
      type="button"
      aria-label={labels.label}
      aria-pressed={isOn}
      title={isOn ? labels.off : labels.on}
      onClick={toggle}
      className={`grid ${styles.button} ${className}`}
    >
      <Speaker isOn={isOn} />
    </button>
  );
}

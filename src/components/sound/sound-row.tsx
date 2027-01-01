'use client';

import { useSoundSwitch } from '@/lib/sound/use-sound-switch';
import { Speaker } from './speaker';
import styles from './sound.module.css';

/** The same switch as a line in the menu. */
export function SoundRow({ label }: { label: string }) {
  const { isOn, toggle } = useSoundSwitch();

  return (
    <button type="button" role="switch" aria-checked={isOn} onClick={toggle} className={styles.row}>
      <Speaker isOn={isOn} />
      <span>{label}</span>
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
}

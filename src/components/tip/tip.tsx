'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@/components/icon/icon';
import type { Picture } from '@/lib/pictures';
import { playSound } from '@/lib/sound/sound';
import { hasClosedTip, rememberClosedTip } from './closed-tips';
import styles from './tip.module.css';

const CLOSE_AFTER = 12_000;

export type TipProps = {
  /** The half of the switch that it points at. */
  about: 'skim' | 'explore';
  labels: { tip: string; dismiss: string };
  text: string;
  picture: Picture;
};

type Props = TipProps & {
  /** Milliseconds, counted from the moment it is ready. */
  delay: number;
  /** False while the page has something more important to show. */
  isReady?: boolean;
  /** Closes when the visitor has scrolled this many screens, because it would cover the page. */
  leavesAfter?: number;
};

const hasLeft = (screens: number) => window.scrollY > window.innerHeight * screens;

/** The mini-me points out the other version of the site, once in every visit. */
export function Tip({
  about,
  labels,
  text,
  picture,
  delay,
  isReady = true,
  leavesAfter = Infinity,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => {
    setIsOpen(false);
    rememberClosedTip(about);
  }, [about]);
  const dismiss = () => {
    playSound('close');
    close();
  };

  useEffect(() => {
    if (!isReady || hasClosedTip(about)) return;
    const timer = setTimeout(() => setIsOpen(!hasLeft(leavesAfter)), delay);
    return () => clearTimeout(timer);
  }, [about, delay, isReady, leavesAfter]);

  useEffect(() => {
    if (!isOpen) return;
    const leave = () => hasLeft(leavesAfter) && close();
    window.addEventListener('scroll', leave, { passive: true });
    return () => window.removeEventListener('scroll', leave);
  }, [close, isOpen, leavesAfter]);

  useEffect(() => {
    // Skim's tip covers nothing on a wide screen, so there it stays until someone closes it.
    if (!isOpen || (about === 'explore' && matchMedia('(width >= 56.25rem)').matches)) return;
    const timer = setTimeout(close, CLOSE_AFTER);
    return () => clearTimeout(timer);
  }, [about, close, isOpen]);

  return (
    <aside
      aria-label={labels.tip}
      className={styles.tip}
      data-about={about}
      data-open={isOpen}
      onKeyDown={(event) => event.key === 'Escape' && dismiss()}
    >
      <span className={styles.figure}>
        <Image {...picture} alt="" sizes="100px" />
      </span>
      <p>{text}</p>
      <button type="button" aria-label={labels.dismiss} onClick={dismiss}>
        <Icon name="close" size={18} />
      </button>
    </aside>
  );
}

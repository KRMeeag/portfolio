'use client';

import { useEffect } from 'react';
import type { ContactWay } from '@/lib/content/options';

/** Milliseconds: until the first one, how long each one plays, and the rest in between. */
const STARTS_AFTER = 5200;
const PLAYS = 3400;
const PAUSE = 2600;

type Options = {
  ways: ContactWay[];
  isOn: boolean;
  show: (way: ContactWay | null) => void;
};

/** Nobody can point at a link on a phone, so the mini-me goes through them by itself. */
export function useDemo({ ways, isOn, show }: Options) {
  useEffect(() => {
    if (!isOn) return;
    let timer: number;
    let turn = 0;
    const play = () => {
      show(ways[turn % ways.length] ?? null);
      turn += 1;
      timer = window.setTimeout(pause, PLAYS);
    };
    const pause = () => {
      show(null);
      timer = window.setTimeout(play, PAUSE);
    };
    timer = window.setTimeout(play, STARTS_AFTER);
    return () => clearTimeout(timer);
  }, [ways, isOn, show]);
}

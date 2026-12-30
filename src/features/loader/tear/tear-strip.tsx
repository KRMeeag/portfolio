'use client';

import { useEffect, useRef } from 'react';
import { drawStrip, MARGIN, type Mood } from './draw-strip';
import { tears } from './edges';
import styles from './tear.module.css';

const MAX_PIXEL_RATIO = 2.2;
const LONGEST_STEP = 0.05;
/** Seconds until the strip has nearly caught up with the download. */
const CATCH_UP = 0.085;
/** How far it is torn before anything has arrived. */
const START = { wide: 30, narrow: 18 };
/** The strip has left the screen. */
const GONE = 160;
/** Going back further than this is a new start, not a movement. */
const NEW_START = 30;

/** The tear follows the download, hangs on a snag in the middle for a moment, then catches up. */
const withSnag = (progress: number) => {
  if (progress < 0.52) return progress;
  if (progress < 0.6) return 0.52 + (progress - 0.52) * 0.3;
  if (progress < 0.68) return 0.544 + (progress - 0.6) * 1.7;
  return progress;
};

type Props = {
  /** From 0 to 1. */
  progress: number;
  state: 'tearing' | 'stuck' | 'off';
  still: boolean;
};

/** The paper strip across the lid. It tears off from left to right as the download goes on. */
export function TearStrip({ progress, state, still }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wanted = useRef({ progress, state, still });
  const wake = useRef(() => {});

  useEffect(() => {
    wanted.current = { progress, state, still };
    wake.current();
  }, [progress, state, still]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;

    let request = 0;
    let last = 0;
    let torn: number | null = null;
    let speed = 0;

    const draw = (time: number) => {
      request = 0;
      const { progress, state, still } = wanted.current;
      const size = matchMedia('(width < 56.25rem)').matches ? 'narrow' : 'wide';
      const tear = tears[size];
      const { clientWidth, clientHeight } = element;
      if (!clientHeight) return;
      const unit = clientHeight / (tear.slot + MARGIN[size] * 2);
      const scale = Math.min(MAX_PIXEL_RATIO, Math.max(1, devicePixelRatio * unit));
      const width = clientWidth / unit;
      const [columns, rows] = [
        Math.round(width * scale),
        Math.round((clientHeight / unit) * scale),
      ];
      if (element.width !== columns) element.width = columns;
      if (element.height !== rows) element.height = rows;

      const start = START[size];
      const goal = state === 'off' ? width + GONE : start + withSnag(progress) * (width - start);
      const step = Math.min(LONGEST_STEP, (time - (last || time)) / 1000);
      last = time;
      const before = torn === null || goal < torn - NEW_START ? goal : torn;
      torn = still ? goal : before + (goal - before) * (1 - Math.exp(-step / CATCH_UP));
      if (step) speed = speed * 0.8 + ((torn - before) / step) * 0.2;

      const mood: Mood = still ? 'still' : state === 'stuck' ? 'limp' : 'pulled';
      drawStrip(context, { tear, size, width, scale, torn, speed, time: time / 1000, mood });

      const hasSettled = Math.abs(goal - torn) < 0.2 && Math.abs(speed) < 0.5;
      if (!still && !(state !== 'tearing' && hasSettled)) request = requestAnimationFrame(draw);
    };

    wake.current = () => {
      request ||= requestAnimationFrame(draw);
    };
    wake.current();
    const sizes = new ResizeObserver(() => wake.current());
    sizes.observe(element);
    return () => {
      cancelAnimationFrame(request);
      sizes.disconnect();
      wake.current = () => {};
    };
  }, []);

  return (
    <canvas ref={canvas} className={styles.strip} data-off={state === 'off'} aria-hidden="true" />
  );
}

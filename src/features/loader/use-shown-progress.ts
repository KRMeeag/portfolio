'use client';

import { useEffect, useState } from 'react';

const TICK = 50;
/** A fast download still shows the strip tearing: a full tear takes at least 0.7 seconds. */
const LARGEST_STEP = 0.075;
const SLOW = { after: 4000, below: 0.8 };

/** The progress that the visitor sees. It follows the real one, but never jumps. */
export function useShownProgress(getProgress: () => number, isRunning: boolean) {
  const [shown, setShown] = useState(0);
  const [isSlow, setIsSlow] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const isComplete = shown >= 1;

  useEffect(() => {
    if (!isRunning || isComplete) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const progress = getProgress();
      setHasStarted(true);
      setShown((before) => Math.min(progress, before + LARGEST_STEP));
      setIsSlow(performance.now() - start > SLOW.after && progress < SLOW.below);
    }, TICK);
    return () => clearInterval(timer);
  }, [getProgress, isRunning, isComplete]);

  return { shown, isSlow, isComplete, hasStarted };
}

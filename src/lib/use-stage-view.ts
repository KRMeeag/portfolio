'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Stage, View } from '@/three/stage/stage';
import { useReducedMotion } from './use-reduced-motion';
import { watchVisibility } from './watch-visibility';

/** 3D loads when it is this close to the screen. */
const NEAR = '900px 0px';

let stage: Promise<Stage | null> | undefined;

/** The page's one stage. Its code loads the first time something needs it. */
function getStage() {
  stage ??= import('@/three/stage/stage').then(({ createStage }) => createStage());
  stage.catch(() => (stage = undefined));
  return stage;
}

/** `flat`: 3D doesn't work here, so the page shows a picture. */
type Status = 'waiting' | 'ready' | 'flat';

type Arriving = { arrive: () => void; leave?: () => void; setStill: (still: boolean) => void };

type Options<Made> = {
  /** Loads the view's own code and makes it. */
  create: (stage: Stage, still: boolean) => Promise<Made>;
  /** How much of the canvas must be on screen before the view makes its entrance. */
  visible: number;
  /** Makes the entrance again each time the canvas comes back, for a window that opens and closes. */
  again?: boolean;
};

/** Draws a 3D view in a canvas. Nothing loads until the visitor scrolls near it. */
export function useStageView<Made extends View & Arriving>(options: Options<Made>) {
  const { visible, again = false } = options;
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<Made>(null);
  const still = useReducedMotion();
  const [status, setStatus] = useState<Status>('waiting');
  const [isExpected, setIsExpected] = useState(true);
  const create = useEffectEvent((from: Stage) => options.create(from, still));

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let isGone = false;
    let remove: (() => void) | undefined;
    let stopWatching: (() => void) | undefined;

    const start = async () => {
      const from = await getStage();
      if (isGone) return;
      if (!from) {
        setStatus('flat');
        return;
      }
      const made = await create(from);
      await from.prepare(made);
      if (isGone) {
        made.dispose();
        return;
      }
      remove = from.add(element, made);
      view.current = made;
      setStatus('ready');
    };

    const startNearby = ({ isIntersecting }: IntersectionObserverEntry) => {
      if (!isIntersecting) return;
      stopWatching?.();
      start().catch(() => {
        if (!isGone) setStatus('flat');
      });
    };
    // The hero loads first. Whoever scrolls has seen it.
    const watch = () => {
      stopWatching = watchVisibility(element, startNearby, { rootMargin: NEAR });
    };
    if (window.scrollY > 0) watch();
    else window.addEventListener('scroll', watch, { once: true, passive: true });

    return () => {
      isGone = true;
      window.removeEventListener('scroll', watch);
      stopWatching?.();
      remove?.();
      view.current = null;
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (status !== 'ready' || !element) return;
    const stop = watchVisibility(
      element,
      ({ isIntersecting, intersectionRatio }) => {
        const isSeen = intersectionRatio >= visible;
        // What was ready before the visitor came pops in from nothing.
        if (isSeen || !isIntersecting) setIsExpected(false);
        if (isSeen) {
          view.current?.arrive();
          if (!again) stop();
        } else if (!isIntersecting) view.current?.leave?.();
      },
      { threshold: [0, visible] },
    );
    return stop;
  }, [status, visible, again]);

  useEffect(() => view.current?.setStill(still), [still, status]);

  /** The visitor would see an empty place, so the page shows a skeleton in it. */
  const isLoading = isExpected && status !== 'flat';
  return { canvas, view, status, isLoading };
}

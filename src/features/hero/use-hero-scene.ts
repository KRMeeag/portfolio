'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { whenStill } from '@/components/mode-change/mode-change';
import type { Hero } from '@/lib/content';
import { download, receivedBytes } from '@/lib/download';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import type { HeroScene } from '@/three/hero/hero-scene';
import { figureModel, outfitModels, propModels } from '@/three/models';

/** Progress stops here until the first picture can really be drawn. */
const ALMOST = 0.93;

/** `flat`: this browser can't draw 3D. */
type Status = 'loading' | 'ready' | 'flat' | 'failed';

type Options = Pick<Hero, 'traits' | 'screens'> & {
  /** The size of everything the first trait needs. */
  bytes: number;
};

/** Loads the 3D code and the first trait together, and gives the page simple actions. */
export function useHeroScene({ traits, screens, bytes }: Options) {
  const still = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene>(null);
  const wanted = useRef(0);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    let isGone = false;

    const start = async () => {
      // The models don't wait for the code. If one fails, `prepare` finds out.
      firstFiles(traits).forEach((file) => void download(file).catch(() => {}));
      const { createHeroScene } = await import('@/three/hero/hero-scene');
      await whenStill();
      if (isGone || !stage.current) return;
      const made = await createHeroScene(stage.current, {
        traits: traits.map((trait) => ({ ...trait, shadow: trait.theme.shadow })),
        screens,
        still: matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
      if (isGone) {
        made?.dispose();
        return;
      }
      if (!made) {
        setStatus('flat');
        return;
      }
      scene.current = made;
      await made.prepare(0);
      if (!isGone) setStatus('ready');
    };

    start().catch(() => {
      if (!isGone) setStatus('failed');
    });
    return () => {
      isGone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [traits, screens, attempt]);

  useEffect(() => scene.current?.setStill(still), [still, status]);

  const getProgress = useCallback(() => {
    if (status === 'ready' || status === 'flat') return 1;
    return ALMOST * Math.min(1, receivedBytes(firstFiles(traits)) / bytes);
  }, [status, traits, bytes]);

  /** Loads what a trait needs. When that fails, the page goes on without it. */
  const prepare = useCallback(async (index: number) => {
    await scene.current?.prepare(index).catch(() => {});
  }, []);

  /** Shows a trait as soon as its files are here, unless the visitor has moved on by then. */
  const show = useCallback(
    async (index: number) => {
      wanted.current = index;
      await prepare(index);
      if (wanted.current === index && scene.current?.isReady(index)) scene.current.show(index);
    },
    [prepare],
  );

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((count) => count + 1);
  }, []);

  return { stage, scene, status, still, getProgress, prepare, show, retry };
}

function firstFiles([first]: Hero['traits']) {
  if (!first) return [];
  return [figureModel, outfitModels[first.outfit], ...first.props.map((prop) => propModels[prop])];
}

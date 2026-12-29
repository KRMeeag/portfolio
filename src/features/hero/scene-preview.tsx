'use client';

import { useEffect, useRef, useState } from 'react';
import type { HeroScene } from '@/three/hero/hero-scene';
import type { Hero } from '@/lib/content';
import { viewPoint } from '@/lib/view-point';

type Props = Pick<Hero, 'traits' | 'screens'>;

/** Every outfit and prop, one button each. */
export function ScenePreview({ traits, screens }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene>(null);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState('Loading');

  useEffect(() => {
    let isGone = false;
    const start = async () => {
      if (!stage.current) return;
      const { createHeroScene } = await import('@/three/hero/hero-scene');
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
        setStatus('This browser has no 3D');
        return;
      }
      scene.current = made;
      await Promise.all(traits.map((_, index) => made.prepare(index)));
      if (isGone) return;
      made.arrive(0);
      setStatus('Ready');
    };
    start().catch((error: unknown) => setStatus(String(error)));
    return () => {
      isGone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [traits, screens]);

  return (
    <main
      className="relative h-dvh overflow-hidden"
      style={{ background: traits[current]?.theme.background }}
      onPointerMove={(event) => scene.current?.pointAt(...viewPoint(event.currentTarget, event))}
      onPointerLeave={() => scene.current?.pointAway()}
    >
      <div
        ref={stage}
        className="absolute inset-0 size-full"
        onPointerDown={(event) => scene.current?.press(...viewPoint(event.currentTarget, event))}
      />
      <div className="absolute inset-x-0 top-0 flex flex-wrap gap-2 p-4">
        {traits.map((trait, index) => (
          <button
            key={trait.label}
            type="button"
            aria-pressed={index === current}
            className="min-h-11 rounded-full bg-white px-4 aria-pressed:bg-ink aria-pressed:text-white"
            onClick={() => {
              setCurrent(index);
              scene.current?.show(index);
            }}
          >
            {trait.label}
          </button>
        ))}
        <output className="self-center">{status}</output>
      </div>
    </main>
  );
}

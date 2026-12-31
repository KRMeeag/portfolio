'use client';

import { useEffect } from 'react';
import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { Skeleton } from '@/components/skeleton/skeleton';
import { fill } from '@/lib/fill';
import { playSound } from '@/lib/sound/sound';
import { useStageView } from '@/lib/use-stage-view';
import { viewPoint } from '@/lib/view-point';
import type { BlockLook } from '@/three/career/block';
import styles from './career.module.css';

type Props = {
  /** From the bottom to the top. */
  blocks: BlockLook[];
  /** The block that comes out of the tower. The next role is one above the last. */
  raised: number | undefined;
  onRaise: (place: number | undefined) => void;
  label: string;
};

/** How much of the tower must be on screen before the blocks fall into place. */
const AUDIENCE = 0.28;
/** The blocks sound further apart than their neighbours in the scale. */
const NOTES_BETWEEN = 2;

/** A block for each role, and a crane that holds the next one. */
export function Tower({ blocks, raised, onRaise, label }: Props) {
  const { canvas, view, status, isLoading } = useStageView({
    create: async (stage, still) => {
      const { createTowerView } = await import('@/three/career/tower-view');
      return createTowerView(stage, { blocks, still });
    },
    visible: AUDIENCE,
  });

  useEffect(() => view.current?.raise(raised), [view, status, raised]);

  const names = blocks.map(({ name, year }) => `${name} ${year}`).join(', ');

  return (
    <div role="img" aria-label={fill(label, { blocks: names })} className="absolute inset-0">
      <SceneSkeleton isLoading={isLoading} className={styles.shapes}>
        <div className={styles.stack}>
          {blocks.map(({ name }) => (
            <Skeleton key={name} className="rounded-md md:rounded-lg" />
          ))}
        </div>
        <Skeleton className={styles.mast} />
        <Skeleton className={styles.jib} />
      </SceneSkeleton>
      <canvas
        ref={canvas}
        className={styles.canvas}
        data-pointed-at={raised !== undefined}
        onPointerMove={(event) =>
          onRaise(view.current?.blockAt(...viewPoint(event.currentTarget, event)))
        }
        onPointerLeave={() => onRaise(undefined)}
        onClick={(event) => {
          const place = view.current?.blockAt(...viewPoint(event.currentTarget, event));
          if (place === undefined) return;
          const isNext = place === blocks.length;
          playSound(isNext ? 'go' : 'step', { step: place * NOTES_BETWEEN });
          if (isNext) window.location.hash = 'contact';
        }}
      />
      {status === 'flat' && (
        <div className={styles.flat}>
          {blocks.map(({ name, year, color, ink }) => (
            <span key={name} style={{ backgroundColor: color, color: ink }}>
              {name}
              <span className="font-bold tabular-nums">{year}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

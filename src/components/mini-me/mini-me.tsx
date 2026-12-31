'use client';

import Image from 'next/image';
import { useEffect, useState, type MouseEvent } from 'react';
import { MiniMeSkeleton } from '@/components/skeleton/mini-me-skeleton';
import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { controlBehind } from '@/lib/control-behind';
import { isCovered } from '@/lib/dialogs';
import type { Picture } from '@/lib/pictures';
import { useFollowPointer } from '@/lib/use-follow-pointer';
import { useStageView } from '@/lib/use-stage-view';
import { viewPoint } from '@/lib/view-point';
import type { GestureName } from '@/three/figure/gesture';
import type { Frame } from '@/three/figure/frame';
import type { Look } from '@/three/figure/load-figure';
import type { FigureViewOptions } from '@/three/stage/figure-view';
import styles from './mini-me.module.css';

type Props = Pick<FigureViewOptions, 'shadow' | 'idle'> & {
  look: Look;
  frame: Frame;
  /** What it looks like, for people who can't see it. */
  label: string;
  /** Shown when the browser can't draw 3D. */
  picture: Picture;
  /** The width of that picture on the page. */
  sizes: string;
  pictureClassName?: string;
  /** Looks at the pointer, wherever it is on the page. */
  follows?: boolean;
  gesture?: GestureName | null;
  /** Pops in each time its window opens. */
  again?: boolean;
};

/** How much of it must be on screen before it pops in. */
const AUDIENCE = 0.5;

/**
 * The 3D mini-me, anywhere below the hero. It pops in, looks around and reacts to a press. It fills
 * the element around it, which has to have a position.
 */
export function MiniMe(props: Props) {
  const { look, frame, label, picture, sizes, pictureClassName = '' } = props;
  const { shadow, idle, follows = false, gesture = null, again } = props;
  const { outfit, eyewear } = look;
  const { top, bottom, x } = frame;
  const [isPointedAt, setIsPointedAt] = useState(false);

  const { canvas, view, status, isLoading } = useStageView({
    create: async (stage, still) => {
      const { createFigureView } = await import('@/three/stage/figure-view');
      return createFigureView(stage, { look, frame, shadow, idle, still });
    },
    visible: AUDIENCE,
    again,
  });

  useEffect(() => {
    if (!canvas.current || !view.current) return;
    // If the clothes can't load, it keeps the ones it has.
    view.current.wear({ outfit, eyewear }, isCovered(canvas.current)).catch(() => {});
  }, [canvas, view, status, outfit, eyewear]);
  useEffect(() => view.current?.setFrame({ top, bottom, x }), [view, status, top, bottom, x]);
  useEffect(() => view.current?.present(gesture), [view, status, gesture]);

  useFollowPointer({ canvas, view, isOn: follows && status === 'ready' });

  const point = (event: MouseEvent) => {
    const { currentTarget } = event;
    const isOnFigure = view.current?.isOnFigure(...viewPoint(currentTarget, event));
    setIsPointedAt(Boolean(isOnFigure || controlBehind(currentTarget, event)));
  };
  /** A button that the mini-me stands in front of still works. */
  const press = (event: MouseEvent) => {
    const { currentTarget } = event;
    const control = controlBehind(currentTarget, event);
    if (control) control.click();
    else view.current?.press(...viewPoint(currentTarget, event));
  };

  return (
    <div
      role="img"
      aria-label={label}
      className={`absolute inset-0 ${styles.miniMe}`}
      data-pointed-at={isPointedAt}
      onPointerMove={point}
      onClick={press}
    >
      <SceneSkeleton isLoading={isLoading}>
        <MiniMeSkeleton frame={frame} />
      </SceneSkeleton>
      <canvas ref={canvas} className={styles.canvas} />
      {status === 'flat' && (
        <Image {...picture} alt="" sizes={sizes} className={`absolute ${pictureClassName}`} />
      )}
    </div>
  );
}

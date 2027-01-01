'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { Skeleton } from '@/components/skeleton/skeleton';
import { isCovered } from '@/lib/dialogs';
import type { Picture } from '@/lib/pictures';
import { playSound } from '@/lib/sound/sound';
import { useStageView } from '@/lib/use-stage-view';
import { viewPoint } from '@/lib/view-point';
import type { BoxLook } from '@/three/shelf/shelf-box';
import styles from './shelf.module.css';

/** What the box looks like in 3D, and a picture of it for browsers without. */
export type ShelfBox = BoxLook & { picture: Picture };

type Props = {
  boxes: ShelfBox[];
  index: number;
  onPick: (index: number) => void;
  /** The visitor pressed the open box in front. */
  onOpen: () => void;
};

/** How much of the shelf must be on screen before the boxes pop in. */
const AUDIENCE = 0.28;
/** A pointer that moves less than this, in pixels, is a press. */
const PRESS = 6;

/** The boxes in 3D. Everything here can also be done with the buttons under it. */
export function Shelf({ boxes, index, onPick, onOpen }: Props) {
  const grip = useRef<{ x: number; isDragging: boolean }>(null);
  const [touched, setTouched] = useState<'box' | 'shelf'>();
  const { canvas, view, status, isLoading } = useStageView({
    create: async (stage, still) => {
      const { createShelfView } = await import('@/three/shelf/shelf-view');
      return createShelfView(stage, { boxes, index, still });
    },
    visible: AUDIENCE,
  });

  useEffect(() => {
    if (canvas.current) view.current?.show(index, isCovered(canvas.current));
  }, [canvas, view, status, index]);

  const boxAt = (event: PointerEvent) =>
    view.current?.boxAt(...viewPoint(event.currentTarget, event));

  const take = (event: PointerEvent) => {
    if (event.button === 0) grip.current = { x: event.clientX, isDragging: false };
  };
  const move = (event: PointerEvent) => {
    const { currentTarget, pointerId, clientX } = event;
    const held = grip.current;
    if (!held) {
      const box = boxAt(event);
      view.current?.hover(box);
      setTouched(box === undefined ? undefined : 'box');
      return;
    }
    const distance = clientX - held.x;
    if (!held.isDragging) {
      if (Math.abs(distance) < PRESS) return;
      held.isDragging = true;
      currentTarget.setPointerCapture(pointerId);
      view.current?.hold();
      view.current?.hover(undefined);
      setTouched('shelf');
    }
    view.current?.pull(distance / currentTarget.clientWidth);
  };
  const letGo = (event: PointerEvent) => {
    const held = grip.current;
    grip.current = null;
    if (!held || !view.current) return;
    if (held.isDragging) {
      setTouched(undefined);
      onPick(view.current.release());
      return;
    }
    if (event.type !== 'pointerup') return;
    const box = boxAt(event);
    if (box === undefined) return;
    if (box !== index) onPick(box);
    else if (boxes[box]?.object) onOpen();
    else {
      playSound('hmm');
      view.current.toss(box);
    }
  };
  const leave = () => {
    view.current?.hover(undefined);
    if (!grip.current) setTouched(undefined);
  };

  /** The box in front, with a neighbour on each side. */
  const pictures = [-1, 0, 1].map((side) => {
    const { picture, object } = boxes[(index + side + boxes.length) % boxes.length]!;
    return { side, picture, size: side ? 'side' : object ? 'front' : 'unfinished' };
  });

  return (
    <div aria-hidden="true" className={styles.shelf}>
      <SceneSkeleton isLoading={isLoading} className={styles.shapes}>
        {pictures.map(({ side }) => (
          <Skeleton key={side} className="rounded-2xl" />
        ))}
      </SceneSkeleton>
      <canvas
        ref={canvas}
        className={styles.canvas}
        data-touched={touched}
        onPointerDown={take}
        onPointerMove={move}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onPointerLeave={leave}
      />
      {status === 'flat' && (
        <div className={styles.flat}>
          {pictures.map(({ picture, size }) => (
            <Image key={picture.src} {...picture} alt="" sizes="360px" data-size={size} />
          ))}
        </div>
      )}
    </div>
  );
}

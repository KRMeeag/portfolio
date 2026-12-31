'use client';

import Image from 'next/image';
import type { PointerEvent } from 'react';
import { AwardSkeleton } from './award-skeleton';
import type { Award } from './trophy-shelf';
import styles from './story-window.module.css';
import { useAwardView } from './use-award-view';

type Props = { model: Award['model']; label: string };

/** The award, large. The visitor can turn it. */
export function StoryModel({ model, label }: Props) {
  const { canvas, view, status, isLoading } = useAwardView({ award: model, inStory: true });

  const take = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    view.current?.hold(event.clientX);
  };
  const letGo = () => view.current?.release();

  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      <AwardSkeleton isLoading={isLoading} />
      <canvas
        ref={canvas}
        className={styles.canvas}
        onPointerDown={take}
        onPointerMove={(event) => view.current?.drag(event.clientX)}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      />
      {status === 'flat' && (
        <Image {...model.picture} alt="" sizes="360px" className={styles.flat} />
      )}
    </div>
  );
}

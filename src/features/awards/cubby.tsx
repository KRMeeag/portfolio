'use client';

import Image from 'next/image';
import { Icon } from '@/components/icon/icon';
import { AwardSkeleton } from './award-skeleton';
import styles from './awards.module.css';
import type { Award } from './trophy-shelf';
import { useAwardView } from './use-award-view';

type Props = {
  award: Award;
  index: number;
  /** The colour of the shelf, which the pedestals share. */
  background: string;
  open: string;
  onOpen: () => void;
};

/** One place on the shelf. All of it can be pressed. */
export function Cubby({ award, index, background, open, onOpen }: Props) {
  const { title, event, when, model } = award;
  const { canvas, view, status, isLoading } = useAwardView({
    award: model,
    pedestal: background,
    phase: index * 0.9,
  });

  return (
    <li className={styles.cubby} onPointerEnter={() => view.current?.spin()}>
      <div className={styles.model}>
        <AwardSkeleton isLoading={isLoading} />
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
        {status === 'flat' && (
          <Image {...model.picture} alt="" sizes="180px" className={styles.flat} />
        )}
      </div>
      <div className="flex flex-1 flex-col px-3.5 pb-4 md:px-5.5 md:pb-6">
        <h3 className="text-[1.1875rem] display leading-[1.05] md:text-[1.5625rem]">{title}</h3>
        <p className="mt-1.5 text-sm leading-[1.4] font-medium text-soft md:text-base">{event}</p>
        <p className="mt-1.5 text-sm font-bold tabular-nums md:text-base">{when}</p>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpen}
          className={`mt-auto pt-1 text-sm md:text-base ${styles.open}`}
        >
          {open}
          <span className="sr-only">
            : {title}, {event}
          </span>
          <Icon name="arrow" size={15} />
        </button>
      </div>
    </li>
  );
}

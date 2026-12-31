'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState, type MouseEvent, type PointerEvent } from 'react';
import { MiniMeSkeleton } from '@/components/skeleton/mini-me-skeleton';
import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { Skeleton } from '@/components/skeleton/skeleton';
import type { Picture } from '@/lib/pictures';
import { useFollowPointer } from '@/lib/use-follow-pointer';
import { useInView } from '@/lib/use-in-view';
import { useMediaQuery } from '@/lib/use-media-query';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { useStageView } from '@/lib/use-stage-view';
import { viewPoint } from '@/lib/view-point';
import { contactLayout } from '@/three/contact/layout';
import type { ContactLink } from '@/three/contact/links';
import type { Look } from '@/three/figure/load-figure';
import styles from './contact.module.css';
import { useDemo } from './use-demo';
import { useWays } from './ways';

type Props = {
  look: Look;
  says: string;
  links: ContactLink[];
  /** What it looks like, for people who can't see it. */
  label: string;
  /** Shown when the browser can't draw 3D. */
  picture: Picture;
};

/** How much of it must be on screen before the mini-me pops in. */
const AUDIENCE = 0.5;
/** When the mini-me stands beside the text, and not above it. The same as in the CSS. */
const BESIDE = '(width >= 56.25rem) and (aspect-ratio >= 6/5)';
const WIDE = '(width >= 75rem)';

/** The mini-me, with an object for each link around it. */
export function ContactScene({ look, says, links, label, picture }: Props) {
  const { playing, isUntouched, point, show, rest, choose } = useWays();
  const [pointedAt, setPointedAt] = useState<'link' | 'figure' | null>(null);
  const isBeside = useMediaQuery(BESIDE);
  const { canvas, view, status, isLoading } = useStageView({
    create: async (stage, still) => {
      const { createContactView } = await import('@/three/contact/contact-view');
      return createContactView(stage, { look, says, links, isBeside, still });
    },
    visible: AUDIENCE,
  });
  const isReady = status === 'ready';
  const expected = contactLayout(isBeside, useMediaQuery(WIDE));

  useEffect(() => view.current?.play(playing), [view, status, playing]);
  useEffect(() => view.current?.setBeside(isBeside), [view, status, isBeside]);
  useFollowPointer({ canvas, view, isOn: isReady });

  const ways = useMemo(() => links.map(({ way }) => way), [links]);
  const cannotPoint = useMediaQuery('(hover: none)');
  const still = useReducedMotion();
  const isInView = useInView(canvas);
  const plays = isReady && isInView && isUntouched && cannotPoint && !still;
  useDemo({ ways, isOn: plays, show });

  const at = (event: MouseEvent) => viewPoint(event.currentTarget, event);
  const leave = () => {
    if (pointedAt === 'link') rest();
    setPointedAt(null);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const way = view.current?.wayAt(...at(event));
    if (way) {
      if (way !== playing || pointedAt !== 'link') point(way);
      setPointedAt('link');
      return;
    }
    leave();
    if (view.current?.isOnFigure(...at(event))) setPointedAt('figure');
  };
  const press = (event: MouseEvent) => {
    const way = view.current?.wayAt(...at(event));
    if (way) {
      choose(way);
      return;
    }
    view.current?.press(...at(event));
    if (cannotPoint) rest();
  };

  return (
    <div role="img" aria-label={label} className={styles.scene}>
      <SceneSkeleton isLoading={isLoading}>
        <MiniMeSkeleton frame={expected.frame} />
        {Object.entries(expected.links.slots).map(([way, [x, y]]) => (
          <Skeleton
            key={way}
            className={`rounded-2xl ${styles.link}`}
            style={{ left: `${50 * (1 + x)}%`, top: `${50 * (1 - y)}%` }}
          />
        ))}
      </SceneSkeleton>
      <canvas
        ref={canvas}
        className={styles.canvas}
        data-pointed-at={pointedAt !== null}
        onPointerMove={move}
        onPointerLeave={leave}
        onClick={press}
      />
      {status === 'flat' && (
        <Image
          {...picture}
          alt=""
          sizes="(width < 56.25rem) 240px, 560px"
          className={styles.flat}
        />
      )}
    </div>
  );
}

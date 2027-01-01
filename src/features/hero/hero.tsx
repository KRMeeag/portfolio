'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { MiniMeSkeleton } from '@/components/skeleton/mini-me-skeleton';
import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { ParcelLoader, type LoaderContent } from '@/features/loader/parcel-loader';
import { rememberVisit, useSkipsParcel } from '@/features/loader/skip-parcel';
import type { Hero as HeroContent } from '@/lib/content';
import type { Picture } from '@/lib/pictures';
import { playSound } from '@/lib/sound/sound';
import { useInView } from '@/lib/use-in-view';
import { viewPoint } from '@/lib/view-point';
import { HeroLinks } from './hero-links';
import styles from './hero.module.css';
import { TraitControls } from './trait-controls';
import { TraitLines } from './trait-lines';
import { useHeroScene } from './use-hero-scene';
import { useTraits } from './use-traits';

/** Milliseconds after the parcel starts to open. */
const ARRIVE_AFTER = { moving: 820, still: 200 };
const OPEN_AFTER = { moving: 1450, still: 450 };
/** Without the parcel, there is nothing to wait for. */
const RETURN_AFTER = 300;
/** The other outfits load once the entrance is over. */
const LOAD_REST_AFTER = 1500;
/** With less of the hero on screen, the lines wait. */
const AUDIENCE = 0.1;

type Props = {
  words: Omit<HeroContent, 'picture' | 'links'>;
  /** The mini-me for browsers without 3D. */
  picture: Picture;
  links: ComponentProps<typeof HeroLinks>;
  loader: LoaderContent;
  /** The size of the first trait's models. */
  bytes: number;
  children: ReactNode;
};

/** The first screen of Explore: the mini-me says who it is, one line at a time. */
export function Hero({ words, picture, links, loader, bytes, children }: Props) {
  const { greeting, heading, traits, screens, controls } = words;
  const section = useRef<HTMLElement>(null);
  const isInView = useInView(section, { share: AUDIENCE });
  const three = useHeroScene({ traits, screens, bytes });
  const { stage, scene, status, still, prepare } = three;
  const { current, previous, go } = useTraits({ count: traits.length, onChange: three.show });

  const skipsParcel = useSkipsParcel();
  const [isOpening, setIsOpening] = useState(false);
  const [canArrive, setCanArrive] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);
  const [isPausedByVisitor, setIsPausedByVisitor] = useState<boolean>();
  const isPaused = isPausedByVisitor ?? still;
  const [isOnFigure, setIsOnFigure] = useState(false);
  const { background, ink, soft } = (traits[current] ?? traits[0]!).theme;

  const pace = still ? 'still' : 'moving';
  useEffect(() => {
    if (!isOpening) return;
    const arrive = setTimeout(() => setCanArrive(true), ARRIVE_AFTER[pace]);
    const open = setTimeout(rememberVisit, OPEN_AFTER[pace]);
    return () => {
      clearTimeout(arrive);
      clearTimeout(open);
    };
  }, [isOpening, pace]);

  const isWaiting = status === 'loading' || hasArrived || !(canArrive || skipsParcel);
  const first = useRef(current);
  useEffect(() => {
    first.current = current;
  }, [current]);
  useEffect(() => {
    if (isWaiting) return;
    const timer = setTimeout(
      () => {
        scene.current?.arrive(scene.current.isReady(first.current) ? first.current : 0);
        setHasArrived(true);
      },
      canArrive ? 0 : RETURN_AFTER,
    );
    return () => clearTimeout(timer);
  }, [isWaiting, canArrive, scene]);

  useEffect(() => {
    if (!hasArrived) return;
    let isGone = false;
    const loadRest = async () => {
      for (let index = 1; index < traits.length && !isGone; index += 1) await prepare(index);
    };
    const timer = setTimeout(() => void loadRest(), LOAD_REST_AFTER);
    return () => {
      isGone = true;
      clearTimeout(timer);
    };
  }, [hasArrived, prepare, traits]);

  const showNext = async () => {
    const next = (current + 1) % traits.length;
    await prepare(next);
    go(next);
  };

  const pick = (index: number) => {
    playSound('step', { step: index });
    go(index);
  };

  const follow = (event: PointerEvent) => {
    if (!hasArrived || !scene.current) return;
    const point = viewPoint(event.currentTarget, event);
    scene.current.pointAt(...point);
    setIsOnFigure(scene.current.isOnFigure(...point));
  };
  const press = (event: MouseEvent) => {
    const isControl = event.target instanceof Element && event.target.closest('a, button');
    if (hasArrived && !isControl) scene.current?.press(...viewPoint(event.currentTarget, event));
  };
  const open = useCallback(() => setIsOpening(true), []);

  return (
    <section
      ref={section}
      id="top"
      className={styles.hero}
      data-phase={skipsParcel ? 'open' : isOpening ? 'opening' : 'loading'}
      data-on-figure={isOnFigure}
      style={
        { '--page-paper': background, '--page-ink': ink, '--page-soft': soft } as CSSProperties
      }
      onPointerMove={follow}
      onPointerLeave={() => scene.current?.pointAway()}
      onClick={press}
    >
      <meta name="theme-color" content={background} />
      <h1 className="sr-only">{heading}</h1>
      {children}
      <div className={styles.words}>
        <div className={styles.introduction}>
          <TraitLines
            greeting={greeting}
            lines={traits.map(({ line }) => line)}
            current={current}
            previous={previous}
          />
          <TraitControls
            words={controls}
            traits={traits}
            current={current}
            isFirst={previous === undefined}
            hasStarted={hasArrived}
            isPaused={isPaused}
            isInView={isInView}
            still={still}
            onPause={setIsPausedByVisitor}
            onShow={pick}
            onEnd={() => void showNext()}
          />
        </div>
        <HeroLinks {...links} />
      </div>
      <SceneSkeleton isLoading={!hasArrived} className={styles.outline}>
        <MiniMeSkeleton className={styles.miniMe} />
      </SceneSkeleton>
      <div ref={stage} className={styles.stage} aria-hidden="true" />
      {hasArrived && status !== 'ready' && (
        <Image
          {...picture}
          alt=""
          sizes="(width < 56.25rem) 94vw, 66vw"
          loading="eager"
          className={styles.flat}
        />
      )}
      {!skipsParcel && (
        <ParcelLoader
          {...loader}
          hasFailed={status === 'failed'}
          getProgress={three.getProgress}
          onOpen={open}
          onRetry={three.retry}
          still={still}
        />
      )}
    </section>
  );
}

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
import { ParcelLoader, type LoaderContent } from '@/features/loader/parcel-loader';
import { rememberVisit, useIsReturning } from '@/features/loader/returning-visit';
import type { Hero as HeroContent } from '@/lib/content';
import type { Picture } from '@/lib/pictures';
import { HeroLinks } from './hero-links';
import styles from './hero.module.css';
import { TraitControls } from './trait-controls';
import { TraitLines } from './trait-lines';
import { useHeroScene } from './use-hero-scene';
import { useTraits } from './use-traits';

/** Milliseconds after the parcel starts to open. */
const ARRIVE_AFTER = { moving: 820, still: 200 };
const OPEN_AFTER = { moving: 1450, still: 450 };
/** For a returning visitor, there is no parcel to wait for. */
const RETURN_AFTER = 300;
/** The other outfits load once the entrance is over. */
const LOAD_REST_AFTER = 1500;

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

/** A point on the element, from -1 to 1, with (0, 0) in the middle. */
const toView = ({ currentTarget, clientX, clientY }: MouseEvent) => {
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  return [((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2] as const;
};

/** The first screen of Explore: the mini-me says who it is, one line at a time. */
export function Hero({ words, picture, links, loader, bytes, children }: Props) {
  const { greeting, heading, traits, screens, controls } = words;
  const three = useHeroScene({ traits, screens, bytes });
  const { stage, scene, status, still, prepare } = three;
  const { current, previous, go } = useTraits({ count: traits.length, onChange: three.show });

  const isReturning = useIsReturning();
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

  const isWaiting = status === 'loading' || hasArrived || !(canArrive || isReturning);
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

  const follow = (event: PointerEvent) => {
    if (!hasArrived || !scene.current) return;
    const point = toView(event);
    scene.current.pointAt(...point);
    setIsOnFigure(scene.current.isOnFigure(...point));
  };
  const press = (event: MouseEvent) => {
    const isControl = event.target instanceof Element && event.target.closest('a, button');
    if (hasArrived && !isControl) scene.current?.press(...toView(event));
  };
  const open = useCallback(() => setIsOpening(true), []);

  return (
    <section
      id="top"
      className={styles.hero}
      data-phase={isReturning ? 'open' : isOpening ? 'opening' : 'loading'}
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
            still={still}
            onPause={setIsPausedByVisitor}
            onShow={go}
            onEnd={() => void showNext()}
          />
        </div>
        <HeroLinks {...links} />
      </div>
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
      {!isReturning && (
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

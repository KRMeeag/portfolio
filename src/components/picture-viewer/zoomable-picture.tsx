'use client';

import Image from 'next/image';
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { Icon } from '@/components/icon/icon';
import { LoadingPicture } from '@/components/skeleton/loading-picture';
import type { Focus } from '@/lib/content/schemas/shared';
import type { Picture } from '@/lib/pictures';
import { showInFront } from '@/lib/dialogs';
import { playSound } from '@/lib/sound/sound';
import { fit, overThumbnail, type Box } from './geometry';
import styles from './zoomable-picture.module.css';

type Props = {
  picture: Picture;
  alt: string;
  background: string;
  /** Draws a thin edge, for a picture as light as the page. */
  edge?: boolean;
  sizes: string;
  /** The part to show, when the frame is smaller than the picture. */
  focus?: Focus;
  /** Loads before everything else, for the picture that a visitor sees first. */
  isFirst?: boolean;
  labels: { open: string; close: string };
  className?: string;
};

const opening = { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' };
const closing: KeyframeAnimationOptions = {
  duration: 380,
  easing: 'cubic-bezier(.5,0,.15,1)',
  fill: 'forwards',
};
const arrowStep = 120;

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A picture that grows out of its place on the page when it is pressed, and goes back into it. */
export function ZoomablePicture({
  picture,
  alt,
  background,
  edge,
  sizes,
  focus,
  isFirst,
  labels,
  className = '',
}: Props) {
  const thumbnail = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState<Box & { standIn: string }>();
  const [leaving, setLeaving] = useState(false);

  useLayoutEffect(() => {
    const viewer = dialog.current;
    const [from, to, view] = [thumbnail.current, large.current, scroller.current];
    if (!size || !viewer || !from || !to || !view || viewer.open) return;
    showInFront(viewer);
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    if (!isStill())
      to.animate(
        [overThumbnail(from, to), { transform: 'none', clipPath: 'inset(0% round 14px)' }],
        opening,
      );
  }, [size]);

  const open = () => {
    playSound('picture');
    setSize({
      ...fit(picture, { width: window.innerWidth, height: window.innerHeight }),
      standIn: thumbnail.current?.querySelector('img')?.currentSrc ?? '',
    });
  };

  const close = () => {
    const [from, to] = [thumbnail.current, large.current];
    if (leaving || !from || !to) return;
    playSound('close');
    if (isStill()) return dialog.current?.close();
    setLeaving(true);
    const back = [{ transform: 'none', clipPath: 'inset(0% round 14px)' }, overThumbnail(from, to)];
    to.animate(back, closing).onfinish = () => dialog.current?.close();
  };
  const closed = () => {
    setSize(undefined);
    setLeaving(false);
  };
  const closeBeside = (event: MouseEvent) => {
    if (!(event.target as Element).closest('img, button')) close();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    // Escape belongs to the picture here, not to whatever is open behind it.
    event.stopPropagation();
    const step = { ArrowLeft: -arrowStep, ArrowRight: arrowStep }[event.key];
    if (step) scroller.current?.scrollBy({ left: step });
  };

  return (
    <>
      <button
        ref={thumbnail}
        type="button"
        aria-haspopup="dialog"
        className={`${styles.thumbnail} ${className}`}
        style={
          {
            background,
            '--ratio': picture.width / picture.height,
            '--x': focus?.x,
            '--y': focus?.y,
            '--zoom': focus?.zoom,
          } as CSSProperties
        }
        data-edge={edge}
        data-framed={Boolean(focus)}
        data-open={Boolean(size)}
        onClick={open}
      >
        <LoadingPicture
          {...picture}
          alt={alt}
          sizes={sizes}
          loading={isFirst ? 'eager' : 'lazy'}
          fetchPriority={isFirst ? 'high' : 'auto'}
        />
        <span className="sr-only">. {labels.open}</span>
        <span className={styles.hint}>
          <Icon name="expand" size={18} />
        </span>
      </button>
      {size && (
        <dialog
          ref={dialog}
          aria-label={alt}
          className={styles.viewer}
          data-leaving={leaving}
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
          onClose={closed}
          onClick={closeBeside}
          onKeyDown={onKeyDown}
        >
          <button
            type="button"
            data-close
            className={styles.close}
            aria-label={labels.close}
            onClick={close}
          >
            <Icon name="close" size={18} />
          </button>
          <div ref={scroller} className={styles.scroller}>
            {/* The small picture is already here, so it stands in until the large one has loaded. */}
            <Image
              {...picture}
              ref={large}
              alt={alt}
              sizes={`${size.width}px`}
              loading="eager"
              draggable={false}
              style={{
                width: size.width,
                height: size.height,
                background: `${background} url("${size.standIn}") center / 100% 100%`,
              }}
            />
          </div>
        </dialog>
      )}
    </>
  );
}

'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import styles from './scrollbar.module.css';

const edge = 6;
const shortestThumb = 44;
const restsAfter = 900;

/** Where the thumb goes, for a page of this height at this position. */
function measure() {
  const { clientHeight: view, scrollHeight: page, scrollTop } = document.documentElement;
  const track = view - edge * 2;
  const length = Math.max(shortestThumb, (track * view) / page);
  const hidden = page - view;
  return {
    hidden,
    length,
    room: track - length,
    top: hidden && (scrollTop / hidden) * (track - length),
  };
}

/**
 * A see-through scrollbar over the page, so the colours of the sections reach the edge.
 * Only for a mouse: phones already have one. Until it runs, the browser's own one is there.
 */
export function Scrollbar() {
  const bar = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const grip = useRef(0);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let rest = 0;

    const place = () => {
      if (!bar.current || !thumb.current) return;
      const { hidden, length, top } = measure();
      bar.current.dataset.off = String(hidden <= 4);
      thumb.current.style.height = `${length}px`;
      thumb.current.style.transform = `translateY(${edge + top}px)`;
    };
    const show = () => {
      place();
      if (bar.current) bar.current.dataset.moving = 'true';
      clearTimeout(rest);
      rest = window.setTimeout(() => {
        if (bar.current) bar.current.dataset.moving = 'false';
      }, restsAfter);
    };

    document.documentElement.dataset.scrollbar = 'ours';
    place();
    const size = new ResizeObserver(place);
    size.observe(document.body);
    window.addEventListener('scroll', show, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      clearTimeout(rest);
      size.disconnect();
      window.removeEventListener('scroll', show);
      window.removeEventListener('resize', place);
      delete document.documentElement.dataset.scrollbar;
    };
  }, []);

  const drag = (event: PointerEvent) => {
    const { hidden, room } = measure();
    const top = ((event.clientY - grip.current - edge) / room) * hidden;
    window.scrollTo({ top, behavior: 'instant' });
  };
  const grab = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const { length, top } = measure();
    const from = event.clientY - edge - top;
    grip.current = from >= 0 && from <= length ? from : length / 2;
    drag(event);
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event);
  };

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className={styles.bar}
      data-off="true"
      onPointerDown={grab}
      onPointerMove={follow}
    >
      <div ref={thumb} className={styles.thumb} />
    </div>
  );
}

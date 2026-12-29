'use client';

import { useEffect, type RefObject } from 'react';
import { viewPoint } from './view-point';

type Options = {
  canvas: RefObject<Element | null>;
  view: RefObject<{ pointAt: (x: number, y: number) => void } | null>;
  isOn: boolean;
};

/** Lets a 3D view know where the pointer is, anywhere on the page. */
export function useFollowPointer({ canvas, view, isOn }: Options) {
  useEffect(() => {
    if (!isOn) return;
    const follow = (event: PointerEvent) => {
      if (canvas.current) view.current?.pointAt(...viewPoint(canvas.current, event));
    };
    window.addEventListener('pointermove', follow, { passive: true });
    return () => window.removeEventListener('pointermove', follow);
  }, [canvas, view, isOn]);
}

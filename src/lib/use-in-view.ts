'use client';

import { useEffect, useState, type RefObject } from 'react';
import { watchVisibility } from './watch-visibility';

type Options = Pick<IntersectionObserverInit, 'rootMargin'> & {
  /** How much of the element must be on screen, from 0 to 1. */
  share?: number;
};

/** Whether an element is on screen. It counts as on screen until the browser says it isn't. */
export function useInView(
  element: RefObject<Element | null>,
  { share = 0, rootMargin }: Options = {},
) {
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    if (!element.current) return;
    return watchVisibility(
      element.current,
      (now) => setIsInView(now.isIntersecting && now.intersectionRatio >= share),
      { threshold: [0, share], rootMargin },
    );
  }, [element, share, rootMargin]);

  return isInView;
}

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ContactWay } from '@/lib/content/options';

/** Going from one link to the next shouldn't put the phone away in between. */
const REST_AFTER = 420;

type Ways = {
  /** The one the mini-me acts out. */
  playing: ContactWay | null;
  /** Whether the visitor has pointed at any of them yet. */
  isUntouched: boolean;
  /** The visitor points at one. */
  point: (way: ContactWay) => void;
  /** Shows one without the visitor. */
  show: (way: ContactWay | null) => void;
  /** Ends it, after a moment. */
  rest: (after?: number) => void;
  /** A click on the object that stands for a link. */
  choose: (way: ContactWay) => void;
  register: (way: ContactWay, element: HTMLElement | null) => void;
};

const WaysContext = createContext<Ways | null>(null);

export function useWays() {
  const ways = useContext(WaysContext);
  if (!ways) throw new Error('This only works inside <Ways>');
  return ways;
}

/** Keeps the links, the objects around the mini-me and what it does together. */
export function Ways({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState<ContactWay | null>(null);
  const [isUntouched, setIsUntouched] = useState(true);
  const links = useRef(new Map<ContactWay, HTMLElement>());
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = useCallback((way: ContactWay | null) => {
    clearTimeout(timer.current);
    setPlaying(way);
  }, []);
  const point = useCallback(
    (way: ContactWay) => {
      setIsUntouched(false);
      show(way);
    },
    [show],
  );
  const rest = useCallback((after = REST_AFTER) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPlaying(null), after);
  }, []);
  const register = useCallback((way: ContactWay, element: HTMLElement | null) => {
    if (element) links.current.set(way, element);
    else links.current.delete(way);
  }, []);

  const value = useMemo(
    () => ({
      playing,
      isUntouched,
      point,
      show,
      rest,
      register,
      choose(way: ContactWay) {
        // Nothing to point with on a phone: the first tap shows what it is, the second opens it.
        const isKnown = matchMedia('(hover: hover)').matches || (!isUntouched && playing === way);
        point(way);
        if (isKnown) links.current.get(way)?.querySelector('a')?.click();
      },
    }),
    [playing, isUntouched, point, show, rest, register],
  );

  return <WaysContext value={value}>{children}</WaysContext>;
}

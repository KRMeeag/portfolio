import { afterEach, expect, it, vi } from 'vitest';
import { watchVisibility } from '@/lib/watch-visibility';

type Entry = Pick<IntersectionObserverEntry, 'isIntersecting'>;

afterEach(() => vi.unstubAllGlobals());

it('believes the last of several reports that arrive together', () => {
  let report: (entries: Entry[]) => void = () => {};
  const observe = vi.fn();
  const disconnect = vi.fn();
  class FakeObserver {
    observe = observe;
    disconnect = disconnect;
    constructor(callback: typeof report) {
      report = callback;
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  const element = {} as Element;
  const seen: boolean[] = [];

  const stop = watchVisibility(element, ({ isIntersecting }) => seen.push(isIntersecting));
  report([{ isIntersecting: false }, { isIntersecting: true }]);
  report([]);
  stop();

  expect(observe).toHaveBeenCalledWith(element);
  expect(seen).toEqual([true]);
  expect(disconnect).toHaveBeenCalledOnce();
});

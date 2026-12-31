import { getShapes, GLIDE, isSwitch, SPRING } from './shapes';

/** Milliseconds, and sizes compared to 1. The switch gets ready, then Skim grows out of it. */
const WAITS = 150;
const GROWS = 660;
const SMALL = 0.94;
const PRESSED = 1.08;
const SPRINGS_BACK = 420;
const MARK_SLIDES = 320;
const WORDS_CHANGE = 250;
/** With reduced motion, Skim only fades in. */
const FADES = 180;

const all = WAITS + GROWS;
/** First the wait, then the growing. */
const steps = { offset: [0, WAITS / all, 1], easing: ['ease-out', GLIDE] };

/** The same value in every step. */
const always = (value: string) => [value, value, value];

/** The mark comes from the half of Explore, and the words under it change colour. */
function slideMark(bar: Element) {
  const here = bar.querySelector('[aria-current]');
  const there = bar.querySelector('a:not([aria-current])');
  if (!here || !there) return;
  const to = here.getBoundingClientRect();
  const from = there.getBoundingClientRect();
  here.animate(
    { inset: [`0 ${to.right - from.right}px 0 ${from.left - to.left}px`, '0'] },
    { duration: MARK_SLIDES, easing: SPRING, pseudoElement: '::before' },
  );
  const color = [there, here].map((half) => getComputedStyle(half).color);
  here.animate({ color }, WORDS_CHANGE);
  there.animate({ color: color.toReversed() }, WORDS_CHANGE);
}

/** The switch gives way under the finger and springs back. */
const press = (bar: Element) =>
  bar.animate(
    {
      transform: ['scale(1)', `scale(${PRESSED})`, 'scale(1)'],
      offset: [0, WAITS / (WAITS + SPRINGS_BACK), 1],
      easing: ['ease-out', SPRING],
    },
    WAITS + SPRINGS_BACK,
  );

/**
 * Lets Skim grow over the page, out of the door. `cover` holds one screen of Skim.
 *
 * Skim starts as large as the switch, so its own switch lies on the one of Explore. Everything in
 * Skim gets larger on the way, except its switch and menu button: they stay where they are.
 */
export function growSkim(cover: HTMLElement, door: Element | undefined) {
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!door || isCalm) return cover.animate({ opacity: [0, 1] }, FADES).finished;

  const { offsetWidth: width, offsetHeight: height } = cover;
  const shapes = getShapes(door.getBoundingClientRect(), { width, height });
  const { x, y } = shapes.middle;

  if (isSwitch(door)) {
    for (const part of cover.querySelectorAll('[data-mode-switch], [data-menu-button]')) {
      const { left, top } = part.getBoundingClientRect();
      const transformOrigin = always(`${x - left}px ${y - top}px`);
      part.animate({ ...steps, scale: [1 / SMALL, 1 / SMALL, 1], transformOrigin }, all);
    }
    const bar = cover.querySelector('[data-mode-switch]');
    if (bar) {
      press(bar);
      slideMark(bar);
    }
  }

  return cover.animate(
    {
      ...steps,
      clipPath: [shapes.door(1 / SMALL), shapes.door(PRESSED / SMALL), shapes.screen],
      scale: [SMALL, SMALL, 1],
      transformOrigin: always(`${x}px ${y}px`),
    },
    all,
  ).finished;
}

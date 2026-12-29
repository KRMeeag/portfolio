import { routes, type Mode } from '@/lib/routes';
import { playSound } from '@/lib/sound/sound';

const GLIDE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const RUSH = 'cubic-bezier(0.7, 0, 0.84, 0)';
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/** Milliseconds, and sizes compared to 1. The switch gets ready, then Skim grows out of it. */
const GROW = { waits: 150, lasts: 660, from: 0.94, press: 1.08 };
/** Skim is pulled into the switch, which swells and springs back. */
const SHRINK = { lasts: 540, to: 0.9, swell: 1.16, swells: 130 };
const SPRINGS_BACK = 420;
/** Past the edges of the screen, so that no corner of the round shape is left. */
const BEYOND = 0.15;
/** The browser shows a still picture while it waits for the next page. Never for longer than this. */
const LONGEST_WAIT = 1500;

const switchSelector = '[data-mode-switch]';
const doorSelector = '[data-skim-door]';

let change: Promise<unknown> = Promise.resolve();
let onArrival: ((mode: Mode) => void) | undefined;

/** Resolves when the pages stand still. Heavy work waits for it, so the movement stays smooth. */
export const whenStill = () => change;

/** Each version of the site says when it is on the page. */
export const announceArrival = (mode: Mode) => onArrival?.(mode);

/** Says whether the page came in time. */
const waitForArrival = (mode: Mode) =>
  new Promise<boolean>((resolve) => {
    const finish = (hasArrived: boolean) => {
      clearTimeout(timer);
      onArrival = undefined;
      resolve(hasArrived);
    };
    const timer = setTimeout(() => finish(false), LONGEST_WAIT);
    onArrival = (arrived) => arrived === mode && finish(true);
  });

/** Where Skim comes from and goes back to: the button of the loading screen, or the switch. */
function findDoor() {
  const doors = document.querySelectorAll(`${doorSelector}, ${switchSelector}`);
  const isVisible = (door: Element) => door.checkVisibility({ visibilityProperty: true });
  return [...doors].reverse().find(isVisible)?.getBoundingClientRect();
}

/** The same value at the start and at the end of an animation. */
const always = (value: string) => [value, value];

/** The shapes of Skim, as large as the door and larger than the screen. */
function getShapes({ top, left, width, height }: DOMRect) {
  const { innerWidth, innerHeight } = window;
  const right = innerWidth - left - width;
  const bottom = innerHeight - top - height;
  const radius = Math.min(innerWidth, innerHeight) / 2;
  return {
    door: `inset(${top}px ${right}px ${bottom}px ${left}px round ${height / 2}px)`,
    screen: `inset(${-radius * 2 * BEYOND}px round ${radius}px)`,
    transformOrigin: always(`${left + width / 2}px ${top + height / 2}px`),
  };
}

const animate = (part: string, keyframes: PropertyIndexedKeyframes, options: object) =>
  document.documentElement.animate(keyframes, {
    fill: 'both',
    ...options,
    pseudoElement: `::view-transition-${part}`,
  });

/** The switch and its mark are two pictures, so both change size around the middle of the switch. */
function bounce(size: number, delay: number, duration: number) {
  const whole = document.querySelector(switchSelector);
  const mark = whole?.querySelector('[aria-current]');
  if (!whole || !mark) return;
  const { left, top, width, height } = whole.getBoundingClientRect();
  const inside = mark.getBoundingClientRect();
  const x = left + width / 2 - inside.left;
  const y = top + height / 2 - inside.top;
  for (const [name, origin] of [
    ['mode-switch', 'center'],
    ['mode-mark', `${x}px ${y}px`],
  ] as const) {
    const transformOrigin = always(origin);
    const part = `image-pair(${name})`;
    const options = { delay, duration, easing: 'ease-out' };
    animate(part, { scale: ['1', `${size}`], transformOrigin }, options);
    animate(
      part,
      { scale: [`${size}`, '1'], transformOrigin },
      { delay: delay + duration, duration: SPRINGS_BACK, easing: SPRING, fill: 'forwards' },
    );
  }
}

function growSkim(door: DOMRect) {
  const { door: small, screen, transformOrigin } = getShapes(door);
  bounce(GROW.press, 0, GROW.waits);
  return animate(
    'new(root)',
    { clipPath: [small, screen], scale: [`${GROW.from}`, '1'], transformOrigin },
    { delay: GROW.waits, duration: GROW.lasts, easing: GLIDE },
  ).finished;
}

function shrinkSkim(door: DOMRect) {
  const { door: small, screen, transformOrigin } = getShapes(door);
  bounce(SHRINK.swell, SHRINK.lasts, SHRINK.swells);
  animate('old(root)', { opacity: ['1', '0'] }, { delay: SHRINK.lasts, duration: 1 });
  return animate(
    'old(root)',
    { clipPath: [screen, small], scale: ['1', `${SHRINK.to}`], transformOrigin },
    { duration: SHRINK.lasts, easing: RUSH },
  ).finished;
}

/**
 * Goes to the other version of the site. Skim grows out of the switch, and is pulled back into it.
 *
 * It uses the browser's own view transitions and not React's component, because React takes a
 * picture of the whole page, and Explore is many screens tall. This way it is one screen.
 */
export function changeMode(to: Mode, push: (href: string) => void) {
  const root = document.documentElement;
  if (root.dataset.changing) return;
  playSound(to, { always: true });
  if (!document.startViewTransition) {
    push(routes[to]);
    return;
  }

  const door = findDoor();
  root.dataset.changing = to;
  const transition = document.startViewTransition(async () => {
    const arrival = waitForArrival(to);
    push(routes[to]);
    // Without the next page there is nothing to show. It comes in later, without the movement.
    if (!(await arrival)) transition.skipTransition();
  });

  const move = async () => {
    await transition.ready;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next = to === 'skim' ? door : findDoor();
    if (next) await (to === 'skim' ? growSkim(next) : shrinkSkim(next));
  };
  // The browser skips the animation when the page is hidden. The visitor still gets there.
  change = move().catch(() => {});
  const finish = () => delete root.dataset.changing;
  transition.finished.then(finish, finish);
}

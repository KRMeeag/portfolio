import { routes, type Mode } from '@/lib/routes';
import { playSound } from '@/lib/sound/sound';
import { growSkim } from './grow-skim';
import { setGrowing } from './growing';
import { findDoor } from './shapes';
import { shrinkSkim } from './shrink-skim';

/**
 * Milliseconds. If the other version takes longer, it comes in without the movement. On the way to
 * Explore the browser shows a still picture while it waits, so that can't be long.
 */
const LONGEST_WAIT = { skim: 5000, explore: 1500 };

let change: Promise<unknown> = Promise.resolve();
let onArrival: ((mode: Mode) => void) | undefined;
let onDeparture: (() => void) | undefined;

/** Resolves when the pages stand still. Heavy work waits for it, so the movement stays smooth. */
export const whenStill = () => change;

/** Each version of the site says when it is on the page. */
export const announceArrival = (mode: Mode) => onArrival?.(mode);

/** Explore is gone. */
export const announceDeparture = () => onDeparture?.();

/** Says whether that version came in time. */
const waitForArrival = (mode: Mode) =>
  new Promise<boolean>((resolve) => {
    const finish = (hasArrived: boolean) => {
      clearTimeout(timer);
      onArrival = undefined;
      resolve(hasArrived);
    };
    const timer = setTimeout(() => finish(false), LONGEST_WAIT[mode]);
    onArrival = (arrived) => arrived === mode && finish(true);
  });

/** Two frames: the first one draws what has just changed. */
const nextPicture = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/**
 * Skim is a layer that grows over Explore, and the address changes when it covers the screen. It
 * needs no picture of Explore: a browser can fail to take one of a page full of 3D, and then shows
 * nothing.
 */
async function goToSkim(push: () => void) {
  const door = findDoor();
  const arrival = waitForArrival('skim');
  let hasLeft = false;
  const departure = new Promise<void>((resolve) => {
    onDeparture = () => {
      hasLeft = true;
      resolve();
    };
  });
  setGrowing(true);
  const cover = (await arrival) && document.querySelector<HTMLElement>('[data-cover]');
  if (cover) await growSkim(cover, door);
  // The back button may have taken Explore away in the meantime. Then that is what counts.
  if (!hasLeft) push();
  await departure;
  // Skim stays a layer until Explore is off the screen too. Safari would show it for a moment.
  await nextPicture();
}

/**
 * On the way back the browser takes a picture of Skim and pulls it into the switch, over the Explore
 * that is there already. This uses the browser's own view transitions and not React's component,
 * because React takes a picture of the whole page, and Explore is many screens tall.
 */
function goToExplore(push: () => void) {
  const transition = document.startViewTransition(async () => {
    const arrival = waitForArrival('explore');
    push();
    // Without the next page there is nothing to show. It comes in later, without the movement.
    if (!(await arrival)) transition.skipTransition();
  });
  const move = async () => {
    await transition.ready;
    const door = findDoor();
    const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (door && !isCalm) await shrinkSkim(door);
  };
  return { moved: move(), finished: transition.finished };
}

/** Goes to the other version of the site. Skim grows out of the switch, and is pulled back into it. */
export function changeMode(to: Mode, push: (href: string) => void) {
  const root = document.documentElement;
  if (root.dataset.changing) return;
  playSound(to, { always: true });
  const go = () => push(routes[to]);
  if (to === 'explore' && !document.startViewTransition) {
    go();
    return;
  }

  root.dataset.changing = to;
  const finish = () => {
    setGrowing(false);
    delete root.dataset.changing;
  };
  if (to === 'skim') {
    change = goToSkim(go).then(finish, finish);
    return;
  }
  const { moved, finished } = goToExplore(go);
  // The browser skips the animation when the page is hidden. The visitor still gets there.
  change = moved.catch(() => {});
  finished.then(finish, finish);
}

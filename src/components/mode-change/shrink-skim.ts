import { getShapes, isSwitch, RUSH, SPRING } from './shapes';

/** Milliseconds, and sizes compared to 1. Skim is pulled into the switch, which swells. */
const SHRINKS = 540;
const SMALL = 0.9;
const SWOLLEN = 1.16;
const SWELLS = 130;
const SPRINGS_BACK = 420;

/** The same value at the start and at the end of an animation. */
const always = (value: string) => [value, value];

/** Moves a picture that the browser shows during its view transition. */
const animate = (part: string, keyframes: PropertyIndexedKeyframes, options: object) =>
  document.documentElement.animate(keyframes, {
    fill: 'both',
    ...options,
    pseudoElement: `::view-transition-${part}`,
  });

/** The switch and its mark are two pictures, so both change size around the middle of the switch. */
function swell(bar: Element) {
  const mark = bar.querySelector('[aria-current]');
  if (!mark) return;
  const { left, top, width, height } = bar.getBoundingClientRect();
  const inside = mark.getBoundingClientRect();
  const x = left + width / 2 - inside.left;
  const y = top + height / 2 - inside.top;
  for (const [name, origin] of [
    ['mode-switch', 'center'],
    ['mode-mark', `${x}px ${y}px`],
  ] as const) {
    const transformOrigin = always(origin);
    const part = `image-pair(${name})`;
    animate(
      part,
      { scale: ['1', `${SWOLLEN}`], transformOrigin },
      { delay: SHRINKS, duration: SWELLS, easing: 'ease-out' },
    );
    animate(
      part,
      { scale: [`${SWOLLEN}`, '1'], transformOrigin },
      { delay: SHRINKS + SWELLS, duration: SPRINGS_BACK, easing: SPRING, fill: 'forwards' },
    );
  }
}

/** Pulls the picture of Skim into the door. Explore is under it already, and moves. */
export function shrinkSkim(door: Element) {
  const { innerWidth: width, innerHeight: height } = window;
  const shapes = getShapes(door.getBoundingClientRect(), { width, height });
  const { x, y } = shapes.middle;
  if (isSwitch(door)) swell(door);
  animate('old(root)', { opacity: ['1', '0'] }, { delay: SHRINKS, duration: 1 });
  return animate(
    'old(root)',
    {
      clipPath: [shapes.screen, shapes.door()],
      scale: ['1', `${SMALL}`],
      transformOrigin: always(`${x}px ${y}px`),
    },
    { duration: SHRINKS, easing: RUSH },
  ).finished;
}

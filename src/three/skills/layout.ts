import { clamp } from '../lib/math';
import { HALF_VIEW } from '../lib/view';
import type { FloatingLayout, Slot } from '../props/floating-props';

export const CAMERA_Z = 10;
export const COIN_Z = 1.2;
/** Half of the picture's height. */
const HALF = HALF_VIEW * CAMERA_Z;

/** Below this shape, the scene stands beside the words. Above it, it lies between them. */
const TALL_BELOW = 1.05;
type Shape = {
  slots: Slot[];
  /** Sizes as a share of half the picture's height. */
  prop: number;
  coin: number;
};
const tall: Shape = {
  slots: [
    [-0.6, 0.55, 0.5],
    [0.58, 0.6, 0.2],
    [0.62, -0.55, 0.9],
  ],
  prop: 0.3,
  coin: 0.382,
};
const wide: Shape = {
  slots: [
    [-0.68, 0.5, 0.6],
    [0.66, 0.54, 0.2],
    [0.66, -0.52, 0.9],
  ],
  prop: 0.26,
  coin: 0.72,
};
const PROP = { widest: 1.4, smallest: 0.7, largest: 1.25 };
/** How far the largest thing reaches from its middle, while it moves. */
const PROP_REACH = 1.3;

/** How much larger something looks because it is closer than the middle of the scene. */
const closer = (z: number) => CAMERA_Z / (CAMERA_Z - z);

/** Where everything goes in a picture of this shape. The coin never touches what is around it. */
export function layOut(aspect: number): FloatingLayout & { coinScale: number } {
  const { slots, prop, coin } = aspect < TALL_BELOW ? tall : wide;
  const propScale = clamp(HALF * Math.min(aspect, PROP.widest) * prop, PROP.smallest, PROP.largest);
  const room = slots.map(
    ([x, y, z]) => HALF * Math.hypot(x * aspect, y) - PROP_REACH * propScale * closer(z),
  );
  return { slots, propScale, coinScale: Math.min(HALF * coin, ...room) / closer(COIN_Z) };
}

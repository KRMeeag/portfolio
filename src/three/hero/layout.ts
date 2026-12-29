import type { BubblePlace } from '../figure/speech-bubble';
import { HALF_VIEW } from '../lib/view';

type Slot = readonly [x: number, y: number, z: number];

export type HeroLayout = {
  cameraZ: number;
  /** Height of the head's middle in the picture, from -1 to 1. */
  headY: number;
  figureScale: number;
  propScale: number;
  bubble: BubblePlace;
  /** The four places around the mini-me. */
  slots: readonly Slot[];
  /** How far the prop next to the head makes room for the speech bubble. */
  makeRoom: { x: number; y: number };
};

const PHONE_BELOW = 0.85;
/** On a phone the camera steps back until this much fits across the picture. */
const PHONE_WIDTH = 4.7;

const desktop: HeroLayout = {
  cameraZ: 12,
  headY: -0.05,
  figureScale: 1.26,
  propScale: 0.84,
  bubble: { x: 0.74, y: 0.5, width: 1.3 },
  slots: [
    [-0.48, 0.04, 1.2],
    [0.49, 0.08, 1],
    [-0.6, -0.56, 1.8],
    [0.6, -0.52, 1.6],
  ],
  makeRoom: { x: 0.9, y: -0.32 },
};

const phone: Omit<HeroLayout, 'cameraZ'> = {
  headY: -0.1,
  figureScale: 1.42,
  propScale: 0.52,
  bubble: { x: 0.6, y: 0.6, width: 0.92 },
  slots: [
    [-0.72, 0.02, 1.2],
    [0.72, 0.06, 1],
    [-0.74, -0.62, 1.9],
    [0.74, -0.58, 1.7],
  ],
  makeRoom: { x: 0.12, y: -0.55 },
};

/** `aspect` is the width of the picture divided by its height. */
export function heroLayout(aspect: number): HeroLayout {
  if (aspect >= PHONE_BELOW) return desktop;
  return { ...phone, cameraZ: PHONE_WIDTH / aspect / (2 * HALF_VIEW) };
}

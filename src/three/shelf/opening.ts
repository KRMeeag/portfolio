import type { boxObjects } from '@/lib/content/options';
import { clamp, easeOutBack, progress, smooth } from '../lib/math';

const LID_ANGLE = -1.92;
/** How open the box is when the object starts to rise. */
export const RISES_AT = 0.3;
/** Where the object waits in the box, and where it floats above it. */
const OBJECT = { inside: -0.32, above: 0.93, z: 0.02 };
/** How much further forward it floats. The arms of the glasses would go through the open lid. */
const FORWARD: Partial<Record<BoxObject, number>> = { glasses: 0.38 };
/** How open the box is while the object grows. Earlier, it would touch the rim of the box. */
const GROWS = [0.51, 0.74] as const;
const SCALE = { inside: 0.2, outside: 0.78, past: 0.28 };
const FACES = 0.38;
/** How far it moves by itself: up and down, and around. */
const SWAY = { lift: 0.045, turn: 0.45 };

type BoxObject = (typeof boxObjects)[number];

/** Both from -1 to 1. */
type Sway = { lift: number; turn: number };

/** The lid's angle, for a box that is `open` from 0 to 1. */
export const lidAngle = (open: number) =>
  LID_ANGLE * clamp(easeOutBack(progress(open, 0, 0.42)), 0, 1.08);

/** Where the object is: it leaves the box, grows and turns to the visitor. */
export function objectPose(open: number, sway: Sway, object?: BoxObject) {
  const rise = easeOutBack(progress(open, RISES_AT, 1));
  const out = smooth(progress(open, ...GROWS));
  const past = Math.max(0, rise - 1);
  const forward = (object && FORWARD[object]) ?? 0;
  return {
    y:
      OBJECT.inside +
      (OBJECT.above - OBJECT.inside) * (Math.min(rise, 1) + past * 0.4) +
      sway.lift * SWAY.lift * rise,
    z: OBJECT.z + forward * out,
    scale: SCALE.inside + (SCALE.outside - SCALE.inside) * out + SCALE.past * past,
    turn: sway.turn * SWAY.turn * rise * out + FACES * rise,
  };
}

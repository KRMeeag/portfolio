import { clamp, easeOutBack, progress, smooth } from '../lib/math';

const LID_ANGLE = -1.92;
/** How open the box is when the object starts to rise. */
export const RISES_AT = 0.3;
/** Where the object waits in the box, and where it floats above it. */
const OBJECT = { inside: -0.32, above: 0.93, z: 0.02 };
/** The part of the way up on which it grows. */
const GROWS = [0.38, 0.95] as const;
const SCALE = { inside: 0.2, outside: 0.78, past: 0.28 };
const FACES = 0.38;
/** How far it moves by itself: up and down, and around. */
const SWAY = { lift: 0.045, turn: 0.45 };

/** Both from -1 to 1. */
type Sway = { lift: number; turn: number };

/** The lid's angle, for a box that is `open` from 0 to 1. */
export const lidAngle = (open: number) =>
  LID_ANGLE * clamp(easeOutBack(progress(open, 0, 0.42)), 0, 1.08);

/** Where the object is: it leaves the box, grows and turns to the visitor. */
export function objectPose(open: number, sway: Sway) {
  const rise = easeOutBack(progress(open, RISES_AT, 1));
  const out = smooth(progress(rise, ...GROWS));
  const past = Math.max(0, rise - 1);
  return {
    y:
      OBJECT.inside +
      (OBJECT.above - OBJECT.inside) * (Math.min(rise, 1) + past * 0.4) +
      sway.lift * SWAY.lift * rise,
    z: OBJECT.z,
    scale: SCALE.inside + (SCALE.outside - SCALE.inside) * out + SCALE.past * past,
    turn: sway.turn * SWAY.turn * rise * out + FACES * rise,
  };
}

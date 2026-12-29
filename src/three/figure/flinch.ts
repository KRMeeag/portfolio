import type { Vector3 } from 'three';
import { clamp, progress, smooth } from '../lib/math';
import { createSpring } from '../lib/spring';
import { NECK_Y } from './measures';

const HALF_WIDTH = 1.1;
const SMALLEST_TURN = 0.45;

/** The eyes shut, then open a little too wide, then settle. */
function squeeze(age: number) {
  if (age < 0.05) return { open: 1 - 0.9 * smooth(progress(age, 0, 0.05)), size: 1 };
  if (age < 0.2) return { open: 0.1, size: 1 };
  if (age < 0.32) {
    const share = smooth(progress(age, 0.2, 0.32));
    return { open: 0.1 + 1.05 * share, size: 1 + 0.1 * share };
  }
  const share = smooth(progress(age, 0.32, 0.7));
  return { open: 1.15 - 0.15 * share, size: 1.1 - 0.1 * share };
}

/** How the mini-me reacts to a click: it leans away from it and squeezes its eyes shut. */
export function createFlinch() {
  const springs = {
    lean: createSpring({ stiffness: 220, damping: 9, limit: 0.25 }),
    back: createSpring({ stiffness: 220, damping: 9, limit: 0.2 }),
    nod: createSpring({ stiffness: 260, damping: 11, limit: 0.4 }),
    turn: createSpring({ stiffness: 260, damping: 11, limit: 0.5 }),
    arm: createSpring({ stiffness: 200, damping: 28, limit: 0.9 }),
  };
  let squeezedAt: number | null = null;
  let winces = true;

  return {
    springs,
    eyes: { open: 1, size: 1, wince: 0 },
    /** `point` is where the click landed, in the mini-me's own space. */
    start(point: Vector3 | null, now: number, still: boolean) {
      squeezedAt = now;
      winces = true;
      if (still) return;
      const across = point ? clamp(point.x / HALF_WIDTH, -1, 1) : 0;
      // A click in the middle still needs a side to turn away from.
      const side = Math.abs(across) > 0.08 ? Math.sign(across) : Math.random() < 0.5 ? -1 : 1;
      const turn = side * Math.max(Math.abs(across), SMALLEST_TURN);
      if (!point || point.y > NECK_Y) {
        springs.nod.push(-1.5);
        springs.turn.push(-1.5 * turn);
        springs.back.push(-0.25);
      } else {
        springs.lean.push(0.7 * turn);
        springs.back.push(-0.7);
        springs.nod.push(0.7);
      }
    },
    /** The arrival: the free arm flies out and the eyes pop open. */
    startArrival(now: number) {
      squeezedAt = now + 0.02;
      winces = false;
      springs.arm.push(17);
      springs.nod.push(2.2);
      springs.lean.push(1.5);
    },
    update(now: number, dt: number, still: boolean) {
      for (const spring of Object.values(springs)) spring.update(dt);
      springs.arm.value = Math.max(0, springs.arm.value);
      const age = squeezedAt === null ? Infinity : Math.max(0, now - squeezedAt);
      if (age > (still ? 0.25 : 0.7)) {
        squeezedAt = null;
        this.eyes = { open: 1, size: 1, wince: 0 };
      } else if (still) {
        this.eyes = { open: 0.12, size: 1, wince: 0 };
      } else {
        const wince =
          age < 0.05 ? smooth(progress(age, 0, 0.05)) : 1 - smooth(progress(age, 0.2, 0.36));
        this.eyes = { ...squeeze(age), wince: winces ? wince : 0 };
      }
    },
  };
}

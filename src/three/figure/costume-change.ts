import { easeInOut, easeOutCubic, progress, smooth, TAU } from '../lib/math';

const JUMP = 0.42;
const SWAPS_AT = 0.33;
const LENGTH = 0.8;

/** What a movement does to the body: how high it is, how it stretches and how far it has spun. */
export type BodyShape = { lift: number; width: number; height: number; spin: number };

const REST: BodyShape = { lift: 0, width: 1, height: 1, spin: 0 };

/** A crouch, a jump, a stretch on the way down and a soft landing. */
function shapeAt(age: number, jump: number): Omit<BodyShape, 'spin'> {
  if (age < 0.1) {
    const share = smooth(progress(age, 0, 0.1));
    return { lift: 0, width: 1 + 0.04 * share, height: 1 - 0.07 * share };
  }
  if (age < 0.4) {
    const share = progress(age, 0.1, 0.4);
    return {
      lift: jump * easeOutCubic(share),
      width: 1 - 0.03 * share,
      height: 0.93 + 0.12 * Math.sin((share * Math.PI) / 2),
    };
  }
  if (age < 0.58) {
    const share = progress(age, 0.4, 0.58);
    return { lift: jump * (1 - share * share), width: 1, height: 1.04 - 0.04 * share };
  }
  const bounce = Math.sin(progress(age, 0.58, 0.76) * Math.PI);
  return { lift: 0, width: 1 + 0.03 * bounce, height: 1 - 0.05 * bounce };
}

/** The jump with a full turn that hides the change of clothes. */
export function createCostumeChange(hop: number) {
  let change: { startedAt: number; swap: () => void; swapped: boolean } | null = null;
  let direction = 1;
  return {
    get isChanging() {
      return change !== null;
    },
    /** `swap` runs in the middle of the turn, when nobody can see the clothes change. */
    start(now: number, swap: () => void) {
      change = { startedAt: now, swap, swapped: false };
    },
    cancel() {
      change = null;
    },
    update(now: number, still: boolean): BodyShape {
      if (!change) return REST;
      const age = now - change.startedAt;
      if (!change.swapped && (still || age >= SWAPS_AT)) {
        change.swapped = true;
        change.swap();
      }
      if (age > LENGTH) {
        change = null;
        direction *= -1;
        return REST;
      }
      if (still) return REST;
      const spin = direction * TAU * easeInOut(progress(age, 0.1, 0.58));
      return { ...shapeAt(age, JUMP * hop), spin };
    },
  };
}

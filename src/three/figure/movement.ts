import { approach } from '../lib/math';

/** How the head turns: up and down, to the sides, and its tilt. */
export type HeadTurn = { x: number; y: number; tilt: number };

/** Something that takes over the arms and the head for a while: it shows or uses a thing. */
export type Movement = {
  readonly isActive: boolean;
  /** How open the hand is, 0 to 1. */
  open: number;
  head: HeadPull;
  update: (dt: number, still: boolean) => void;
  /** Moves the arms from wherever the other movements left them. */
  pose: () => void;
};

/** `weight` is how much of the head's own movement is taken over. */
type HeadPull = HeadTurn & { weight: number };

const HEAD_RATE = 6;

/** A head that turns to something, and lets go of it again. */
export function createHeadPull() {
  const pull: HeadPull = { x: 0, y: 0, tilt: 0, weight: 0 };
  return {
    pull,
    update(goal: HeadTurn | undefined, dt: number, still: boolean) {
      const share = still ? 1 : approach(HEAD_RATE, dt);
      pull.weight += ((goal ? 1 : 0) - pull.weight) * share;
      if (!goal) return;
      for (const axis of ['x', 'y', 'tilt'] as const) {
        pull[axis] += (goal[axis] - pull[axis]) * share;
      }
    },
  };
}

/** Nothing takes over. */
export const createCalm = (): Movement => ({
  isActive: false,
  open: 0,
  head: createHeadPull().pull,
  update: () => {},
  pose: () => {},
});

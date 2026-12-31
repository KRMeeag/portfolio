import { easeOutBack, progress } from '../lib/math';

const STIFFNESS = 90;
const DAMPING = 16;
const SETTLED = { distance: 0.06, speed: 0.5 };
/** How much of the shelf's width turns it by one box. */
const DRAG_WIDTH = 0.32;

/** Which box is in front, and how the ring gets there. Positions count boxes: 1.5 is between two. */
export function createRing(count: number, start = 0) {
  let position = start;
  let target = start;
  let speed = 0;
  let heldAt: number | null = null;

  /** The short way round from one place to another, from -count / 2 to count / 2. */
  const wrap = (distance: number) => {
    const turns = ((distance % count) + count + count / 2) % count;
    return turns - count / 2;
  };
  const front = () => ((Math.round(position) % count) + count) % count;

  return {
    get front() {
      return front();
    },
    get isSettled() {
      const distance = Math.abs(position - Math.round(position));
      return heldAt === null && distance < SETTLED.distance && Math.abs(speed) < SETTLED.speed;
    },
    /** How far a box is from the front, and on which side. */
    offset: (index: number) => wrap(index - position),
    turnTo(index: number) {
      target = position + wrap(index - position);
    },
    jumpTo(index: number) {
      this.turnTo(index);
      position = target;
      speed = 0;
    },
    hold() {
      heldAt = position;
    },
    /** `share` is how far the pointer has moved, as a part of the shelf's width. */
    pull(share: number) {
      if (heldAt === null) return;
      position = heldAt - share / DRAG_WIDTH;
      target = position;
      speed = 0;
    },
    /** Lets go. The box that is closest to the front goes there. */
    release() {
      heldAt = null;
      this.turnTo(front());
      return front();
    },
    update(dt: number, still: boolean) {
      if (heldAt !== null) return;
      if (still) {
        position = target;
        speed = 0;
        return;
      }
      speed += (STIFFNESS * (target - position) - DAMPING * speed) * dt;
      position += speed * dt;
    },
  };
}

const NOTHING = 0.0001;
const POP = 0.55;

/** The size of something that pops in, `age` seconds after its entrance starts. */
export const popIn = (age: number) =>
  Math.max(NOTHING, age <= 0 ? 0 : easeOutBack(progress(age, 0, POP)));

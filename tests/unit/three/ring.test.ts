import { describe, expect, it } from 'vitest';
import { createRing, popIn } from '@/three/shelf/ring';

const FRAME = 1 / 60;

/** Plays a few seconds of the ring. */
const wait = (ring: ReturnType<typeof createRing>, seconds = 3) => {
  for (let time = 0; time < seconds; time += FRAME) ring.update(FRAME, false);
};

describe('createRing', () => {
  it('turns a box to the front, the short way round', () => {
    const ring = createRing(4);
    ring.turnTo(3);
    ring.update(FRAME, false);
    expect(ring.isSettled).toBe(false);
    expect(ring.offset(0)).toBeGreaterThan(0);

    wait(ring);

    expect(ring.front).toBe(3);
    expect(ring.isSettled).toBe(true);
    expect(ring.offset(0)).toBeCloseTo(1);
    expect(ring.offset(2)).toBeCloseTo(-1);
  });

  it('goes there at once when nothing may move, or when nobody can see it', () => {
    const still = createRing(4);
    still.turnTo(2);
    still.update(FRAME, true);
    expect(still.front).toBe(2);

    const covered = createRing(4);
    covered.jumpTo(1);
    expect(covered.front).toBe(1);
    expect(covered.isSettled).toBe(true);
  });

  it('follows the pointer, and lets the closest box go to the front', () => {
    const ring = createRing(4);
    ring.hold();
    ring.pull(-0.25);
    expect(ring.isSettled).toBe(false);
    expect(ring.offset(0)).toBeLessThan(-0.5);

    expect(ring.release()).toBe(1);
    wait(ring);
    expect(ring.offset(1)).toBeCloseTo(0);
  });
});

describe('popIn', () => {
  it('starts at nothing, goes past its size and settles on it', () => {
    expect(popIn(-1)).toBeLessThan(0.001);
    expect(popIn(0.4)).toBeGreaterThan(1);
    expect(popIn(5)).toBeCloseTo(1);
  });
});

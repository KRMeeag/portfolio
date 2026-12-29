import { describe, expect, it } from 'vitest';
import {
  approach,
  easeInBack,
  easeOutBack,
  fall,
  LANDS_AFTER,
  passes,
  popIn,
  progress,
} from '@/three/lib/math';
import { createSpring } from '@/three/lib/spring';

describe('progress', () => {
  it('goes from 0 to 1 between two moments and stays there', () => {
    expect([0, 1, 1.5, 2, 9].map((now) => progress(now, 1, 2))).toEqual([0, 0, 0.5, 1, 1]);
  });
});

describe('eases', () => {
  it.each([easeOutBack, easeInBack])('%o starts at 0 and ends at 1', (ease) => {
    expect(ease(0)).toBeCloseTo(0);
    expect(ease(1)).toBeCloseTo(1);
  });
});

describe('approach', () => {
  it('covers the same way in one long step as in two short ones', () => {
    const left = (1 - approach(7, 0.01)) ** 2;
    expect(1 - approach(7, 0.02)).toBeCloseTo(left);
  });
});

describe('createSpring', () => {
  it('swings after a push, never past its limit, and comes to rest', () => {
    const spring = createSpring({ stiffness: 220, damping: 9, limit: 0.25 });
    spring.push(20);
    const values = Array.from({ length: 240 }, () => {
      spring.update(1 / 60);
      return spring.value;
    });
    expect(Math.max(...values)).toBeGreaterThan(0.1);
    expect(Math.max(...values.map(Math.abs))).toBeLessThanOrEqual(0.25);
    expect(spring.value).toBeCloseTo(0, 3);
  });
});

describe('popIn', () => {
  it('starts at nothing, goes past its size and settles on it', () => {
    expect(popIn(-1)).toBeLessThan(0.001);
    expect(popIn(0.4)).toBeGreaterThan(1);
    expect(popIn(5)).toBeCloseTo(1);
  });
});

describe('fall', () => {
  it('falls, bounces a little once, and lies still', () => {
    expect(fall(-1)).toBe(1);
    const heights = Array.from({ length: 60 }, (_, frame) => fall(frame / 100));
    const landing = heights.findIndex((height) => height < 0.02);
    const bounce = Math.max(...heights.slice(landing));
    expect(bounce).toBeGreaterThan(0.05);
    expect(bounce).toBeLessThan(0.2);
    expect(fall(5)).toBeCloseTo(0);
  });

  it('touches the ground at the moment that the sound waits for', () => {
    expect(fall(LANDS_AFTER)).toBeCloseTo(0);
    expect(fall(LANDS_AFTER - 0.05)).toBeGreaterThan(0.1);
  });
});

describe('passes', () => {
  it('is true in one frame only', () => {
    const ages = [0.28, 0.3, 0.32];
    expect(ages.map((age) => passes(age, 0.3, 0.02))).toEqual([false, true, false]);
  });

  it('is never true when the entrance is skipped', () => {
    expect(passes(Infinity, 0.3, 0.02)).toBe(false);
  });
});

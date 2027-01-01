export const TAU = Math.PI * 2;

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/** How far `value` is on the way from `start` to `end`: 0 before, 1 after. */
export const progress = (value: number, start: number, end: number) =>
  clamp((value - start) / (end - start), 0, 1);

export const smooth = (t: number) => t * t * (3 - 2 * t);

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const OVERSHOOT = 1.5;

/** Goes a little past the end, then settles. */
export const easeOutBack = (t: number) =>
  1 + (OVERSHOOT + 1) * (t - 1) ** 3 + OVERSHOOT * (t - 1) ** 2;

const NOTHING = 0.0001;
const POP = 0.55;

/** The size of something that pops in, `age` seconds after its entrance starts. Never quite 0. */
export const popIn = (age: number) => Math.max(NOTHING, easeOutBack(progress(age, 0, POP)));

const LANDING = 0.62;
const BOUNCE = 0.1;
/** Seconds until something that falls touches the ground for the first time. */
export const LANDS_AFTER = POP * LANDING;

/** How high something still is while it falls: 1 at the start, then a small bounce, then 0. */
export function fall(age: number, duration = POP) {
  const share = progress(age, 0, duration);
  if (share < LANDING) return 1 - (share / LANDING) ** 2;
  return BOUNCE * Math.sin(Math.PI * progress(share, LANDING, 1));
}

/** Whether an age passed a moment in the last `dt` seconds. */
export const passes = (age: number, moment: number, dt: number) =>
  age >= moment && age - dt < moment;

/** Pulls back a little, then goes. */
export const easeInBack = (t: number) => (OVERSHOOT + 1) * t ** 3 - OVERSHOOT * t ** 2;

/** The share of the way to a target to move in `dt` seconds, the same at any frame rate. */
export const approach = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

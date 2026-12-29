import type { ContactWay } from '@/lib/content/options';
import type { Direction, Side } from '../figure/arm';
import type { HeadTurn } from '../figure/movement';
import { progress } from '../lib/math';

type ArmGoal = {
  /** Where the wrist goes. For a hand that holds the phone: where the phone goes. */
  at: Direction;
  holdsPhone?: boolean;
  fingers: Direction;
  palm: Direction;
  elbow: Direction;
};

/** A small movement of a busy hand: how far it moves, and how far it rolls. */
type Fidget = { x?: number; y: number; roll: number };

type Act = {
  device: 'phone' | 'laptop';
  arms: { right: ArmGoal; left?: ArmGoal };
  head: HeadTurn;
  /** The hand rolls around this. */
  rollAxis: Direction;
  fidget: (now: number, side: Side) => Fidget;
};

const hump = (t: number) => Math.sin(Math.PI * t);

/** What the mini-me does for each way to get in touch. */
export const acts: Record<ContactWay, Act> = {
  /** Writes on a phone with both thumbs. */
  email: {
    device: 'phone',
    arms: {
      right: {
        at: [0, 0.525, 0.172],
        holdsPhone: true,
        fingers: [0.42, 0.88, 0.2],
        palm: [0.12, 0.3, -0.94],
        elbow: [-0.75, -0.6, -0.2],
      },
      left: {
        at: [0.074, 0.452, 0.15],
        fingers: [-0.5, 0.8, 0.22],
        palm: [-0.12, 0.3, -0.94],
        elbow: [0.75, -0.6, -0.2],
      },
    },
    head: { x: 0.3, y: 0, tilt: 0.03 },
    rollAxis: [0, 1, 0],
    fidget(now, side) {
      const press = Math.max(0, Math.sin(now * 13 + (side === 'right' ? 0 : Math.PI)));
      return { y: 0.004 * press, roll: 0.09 * press * (side === 'right' ? 1 : -1) };
    },
  },
  /** Scrolls on a phone with one hand. */
  linkedin: {
    device: 'phone',
    arms: {
      right: {
        at: [-0.06, 0.535, 0.18],
        holdsPhone: true,
        fingers: [0.2, 0.96, 0.18],
        palm: [0.2, 0.28, -0.94],
        elbow: [-0.8, -0.55, -0.2],
      },
    },
    head: { x: 0.26, y: 0.1, tilt: 0.06 },
    rollAxis: [0, 1, 0],
    fidget(now) {
      const beat = (now * 0.85) % 1;
      return {
        y: 0.009 * hump(progress(beat, 0, 0.22)) - 0.004 * hump(progress(beat, 0.22, 0.5)),
        roll: 0.13 * hump(progress(beat, 0, 0.3)),
      };
    },
  },
  /** Types on a laptop. */
  github: {
    device: 'laptop',
    arms: {
      right: {
        at: [-0.076, 0.54, 0.118],
        fingers: [0.22, -0.18, 0.96],
        palm: [0.1, -0.98, -0.16],
        elbow: [-0.85, -0.45, -0.3],
      },
      left: {
        at: [0.076, 0.54, 0.118],
        fingers: [-0.22, -0.18, 0.96],
        palm: [-0.1, -0.98, -0.16],
        elbow: [0.85, -0.45, -0.3],
      },
    },
    head: { x: 0.24, y: 0, tilt: 0 },
    rollAxis: [1, 0, 0],
    fidget(now, side) {
      const [delay, sway] = side === 'right' ? [0, 1] : [2.2, -1];
      const press = Math.sin(now * 12.5 + delay) * Math.sin(now * 3.1 + sway);
      return {
        x: 0.012 * Math.sin(now * 2.3 + sway * 1.4),
        y: 0.006 * Math.max(0, press),
        roll: 0.12 * press,
      };
    },
  },
};

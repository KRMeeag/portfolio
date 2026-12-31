import { Quaternion, Vector3 } from 'three';
import { approach, smooth } from '../lib/math';
import { createJoints, solveArm, turnHand, type Direction, type Joints } from './arm';
import type { FigureRig } from './load-figure';
import { createHeadPull, type HeadTurn, type Movement } from './movement';

/** Where each part points. */
type GesturePose = { upperArm: Direction; forearm: Direction; fingers: Direction; palm: Direction };

type Gesture = { arm?: GesturePose; head: HeadTurn };

/**
 * Showing something on the viewer's left. The upper arm leaves the shoulder down and out, the arm
 * bends just under the sleeve, and from there it is one straight line to the fingertips.
 */
export const gestures = {
  showHigh: {
    arm: {
      upperArm: [-0.66, -0.72, 0.2],
      forearm: [-0.91, 0.27, 0.32],
      fingers: [-0.94, 0.2, 0.28],
      palm: [0.12, 0.8, 0.59],
    },
    head: { x: -0.1, y: -0.42, tilt: 0.05 },
  },
  showLevel: {
    arm: {
      upperArm: [-0.57, -0.8, 0.18],
      forearm: [-0.94, 0.04, 0.33],
      fingers: [-0.96, 0, 0.28],
      palm: [0.03, 0.8, 0.6],
    },
    head: { x: 0, y: -0.42, tilt: 0.04 },
  },
  showLow: {
    arm: {
      upperArm: [-0.55, -0.81, 0.18],
      forearm: [-0.92, -0.2, 0.33],
      fingers: [-0.95, -0.16, 0.27],
      palm: [-0.05, 0.8, 0.6],
    },
    head: { x: 0.14, y: -0.42, tilt: 0.03 },
  },
  /** Only the head: on a phone, where the buttons would cover the arm. */
  lookUp: { head: { x: -0.34, y: -0.2, tilt: 0.06 } },
} satisfies Record<string, Gesture>;

export type GestureName = keyof typeof gestures;

const RATES = { start: 8.5, end: 7.5, turn: 14, open: 9 };
const REST = new Quaternion();

const unit = (direction: Direction) => new Vector3(...direction).normalize();

/** How each joint turns for a gesture. `upper` and `lower` are the two halves of the arm at rest. */
export function solveGesture(pose: GesturePose, upper: Vector3, lower: Vector3) {
  const { upperArm, forearm, fingers, palm } = pose;
  const hand = turnHand(fingers, palm);
  return solveArm({ upperArm: unit(upperArm), forearm: unit(forearm), hand }, upper, lower);
}

/** Shows something with the arm and the head for as long as the page asks. */
export function createGesture(rig: FigureRig) {
  const { armRight, sleeveRight, elbowRight, wristRight } = rig;
  const upper = sleeveRight.position.clone();
  const lower = elbowRight.position.clone().add(wristRight.position);
  const solved = new Map<Gesture, Joints>();
  const jointsOf = (gesture: Gesture) => {
    if (!gesture.arm) return undefined;
    const joints = solved.get(gesture) ?? solveGesture(gesture.arm, upper, lower);
    solved.set(gesture, joints);
    return joints;
  };

  let current: Gesture | null = null;
  let goal: Joints | undefined;
  let weight = 0;
  const arm = createJoints();
  const head = createHeadPull();

  const movement: Movement = {
    open: 0,
    head: head.pull,
    get isActive() {
      return current !== null || head.pull.weight > 0.05;
    },
    update(dt, still) {
      const share = (rate: number) => (still ? 1 : approach(rate, dt));
      const isNew = weight < 0.02;
      weight += ((goal ? 1 : 0) - weight) * share(goal ? RATES.start : RATES.end);
      if (goal) {
        const turn = isNew ? 1 : share(RATES.turn);
        for (const joint of ['shoulder', 'bend', 'wrist'] as const) {
          arm[joint].slerp(goal[joint], turn);
        }
      }
      movement.open += ((goal ? 1 : 0) - movement.open) * share(RATES.open);
      head.update(current?.head, dt, still);
    },
    pose() {
      const share = smooth(weight);
      armRight.quaternion.slerp(arm.shoulder, share);
      sleeveRight.quaternion.copy(REST).slerp(arm.bend, share);
      elbowRight.quaternion.slerp(REST, share);
      wristRight.quaternion.slerp(arm.wrist, share);
    },
  };

  return {
    movement,
    set(name: GestureName | null) {
      current = name && gestures[name];
      goal = current ? jointsOf(current) : undefined;
    },
  };
}

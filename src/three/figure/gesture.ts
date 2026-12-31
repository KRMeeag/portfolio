import { Matrix4, Quaternion, Vector3 } from 'three';
import { approach, smooth } from '../lib/math';
import type { FigureRig } from './load-figure';

type Direction = readonly [x: number, y: number, z: number];

/** Where each part points, in the model's own space: x to the viewer's right, y up, z forward. */
type ArmPose = { upperArm: Direction; forearm: Direction; fingers: Direction; palm: Direction };

type Gesture = {
  arm?: ArmPose;
  /** How the head turns: up and down, to the sides, and its tilt. */
  head: { x: number; y: number; tilt: number };
};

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

const RATES = { start: 8.5, end: 7.5, turn: 14, head: 6, open: 9 };
/** How much of the hand's roll the forearm takes, so the cuff follows the hand. */
const FOREARM_ROLL = 0.45;
const REST = new Quaternion();

const unit = (direction: Direction) => new Vector3(...direction).normalize();

const turnBetween = (from: Vector3, to: Vector3) =>
  new Quaternion().setFromUnitVectors(from.clone().normalize(), to);

/** From a hand that hangs, fingers down and palm to the thigh, to one that points somewhere. */
function turnHand(fingers: Direction, palm: Direction) {
  const basis = (along: Vector3, facing: Vector3) =>
    new Matrix4().makeBasis(along, facing, along.clone().cross(facing));
  const hanging = basis(new Vector3(0, -1, 0), new Vector3(1, 0, 0));
  const along = unit(fingers);
  const facing = new Vector3(...palm).projectOnPlane(along).normalize();
  return new Quaternion().setFromRotationMatrix(basis(along, facing).multiply(hanging.transpose()));
}

/** The part of a turn that goes around an axis. */
function rollAround(axis: Vector3, turn: Quaternion) {
  const share = axis.dot(new Vector3(turn.x, turn.y, turn.z));
  return new Quaternion(axis.x * share, axis.y * share, axis.z * share, turn.w).normalize();
}

/** How each joint turns to put the arm in a pose. `upper` and `lower` are the arm at rest. */
export function solveArm(pose: ArmPose, upper: Vector3, lower: Vector3) {
  const shoulder = turnBetween(upper, unit(pose.upperArm));
  const straight = lower.clone().normalize();
  const forearm = turnBetween(straight.clone().applyQuaternion(shoulder), unit(pose.forearm));
  forearm.multiply(shoulder);
  const hand = turnHand(pose.fingers, pose.palm);
  const roll = rollAround(straight, forearm.clone().invert().multiply(hand));
  forearm.multiply(REST.clone().slerp(roll, FOREARM_ROLL));
  return {
    shoulder,
    bend: shoulder.clone().invert().multiply(forearm),
    wrist: forearm.clone().invert().multiply(hand),
  };
}

type Joints = ReturnType<typeof solveArm>;

/** Shows something with the arm and the head for as long as the page asks. */
export function createGesture(rig: FigureRig) {
  const { armRight, sleeveRight, elbowRight, wristRight } = rig;
  const upper = sleeveRight.position.clone();
  const lower = elbowRight.position.clone().add(wristRight.position);
  const solved = new Map<Gesture, Joints>();
  const jointsOf = (gesture: Gesture) => {
    if (!gesture.arm) return undefined;
    const joints = solved.get(gesture) ?? solveArm(gesture.arm, upper, lower);
    solved.set(gesture, joints);
    return joints;
  };

  let current: Gesture | null = null;
  let goal: Joints | undefined;
  let weight = 0;
  const arm: Joints = {
    shoulder: new Quaternion(),
    bend: new Quaternion(),
    wrist: new Quaternion(),
  };

  return {
    /** How open the hand is, 0 to 1. */
    open: 0,
    /** How the head turns, and how much of its movement the gesture has taken over. */
    head: { x: 0, y: 0, tilt: 0, weight: 0 },
    get isActive() {
      return current !== null || this.head.weight > 0.05;
    },
    set(name: GestureName | null) {
      current = name && gestures[name];
      goal = current ? jointsOf(current) : undefined;
    },
    update(dt: number, still: boolean) {
      const share = (rate: number) => (still ? 1 : approach(rate, dt));
      const isNew = weight < 0.02;
      weight += ((goal ? 1 : 0) - weight) * share(goal ? RATES.start : RATES.end);
      if (goal) {
        const turn = isNew ? 1 : share(RATES.turn);
        for (const joint of ['shoulder', 'bend', 'wrist'] as const) {
          arm[joint].slerp(goal[joint], turn);
        }
      }
      this.open += ((goal ? 1 : 0) - this.open) * share(RATES.open);
      const { head } = this;
      head.weight += ((current ? 1 : 0) - head.weight) * share(RATES.head);
      if (!current) return;
      for (const axis of ['x', 'y', 'tilt'] as const) {
        head[axis] += (current.head[axis] - head[axis]) * share(RATES.head);
      }
    },
    /** Moves the arm from wherever the other movements left it. */
    pose() {
      const share = smooth(weight);
      armRight.quaternion.slerp(arm.shoulder, share);
      sleeveRight.quaternion.copy(REST).slerp(arm.bend, share);
      elbowRight.quaternion.slerp(REST, share);
      wristRight.quaternion.slerp(arm.wrist, share);
    },
  };
}

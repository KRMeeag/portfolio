import { Vector3, type Quaternion } from 'three';
import { solveArm, type Direction, type Joints } from '../figure/arm';
import { clamp } from '../lib/math';

/** An arm that is nearly straight already stretches a little, like a toy's. */
const STRAIGHT = 0.985;
const LONGEST = 1.28;
const NEVER_QUITE = { folded: 0.001, straight: 0.999 };

type Arm = { shoulder: Vector3; upper: Vector3; lower: Vector3 };

type Goal = {
  wrist: Vector3;
  hand: Quaternion;
  /** Which way the elbow points. */
  elbow: Direction;
};

export type Reach = Joints & { stretch: number };

/** Bends an arm so that its wrist is at a point. */
export function reachFor({ wrist, hand, elbow }: Goal, { shoulder, upper, lower }: Arm): Reach {
  const way = wrist.clone().sub(shoulder);
  const distance = way.length();
  way.normalize();
  const stretch = clamp(distance / ((upper.length() + lower.length()) * STRAIGHT), 1, LONGEST);
  const first = upper.length() * stretch;
  const second = lower.length() * stretch;
  const span = clamp(
    distance,
    Math.abs(first - second) + NEVER_QUITE.folded,
    (first + second) * NEVER_QUITE.straight,
  );

  // Both halves and the way to the wrist make a triangle, with the elbow in its third corner.
  const along = (first ** 2 - second ** 2 + span ** 2) / (2 * span);
  const aside = Math.sqrt(Math.max(0, first ** 2 - along ** 2));
  const outwards = new Vector3(...elbow).projectOnPlane(way).normalize();
  const upperArm = way.clone().multiplyScalar(along).addScaledVector(outwards, aside);
  const forearm = way.clone().multiplyScalar(span).sub(upperArm).normalize();
  return { ...solveArm({ upperArm: upperArm.normalize(), forearm, hand }, upper, lower), stretch };
}

import { Matrix4, Quaternion, Vector3 } from 'three';

/** In the model's own space: x to the viewer's right, y up, z towards the viewer. */
export type Direction = readonly [x: number, y: number, z: number];

/** Which arm, from the mini-me's point of view: its right is the viewer's left. */
export type Side = 'right' | 'left';

/** How each joint turns to put the arm in a pose. */
export type Joints = Record<'shoulder' | 'bend' | 'wrist', Quaternion>;

/** Where both halves of the arm point, and how the hand is turned. */
type ArmPose = { upperArm: Vector3; forearm: Vector3; hand: Quaternion };

/** How much of the hand's roll the forearm takes, so the cuff follows the hand. */
const FOREARM_ROLL = 0.45;
const REST = new Quaternion();
const FINGERS_AT_REST = new Vector3(0, -1, 0);

export const createJoints = (): Joints => ({
  shoulder: new Quaternion(),
  bend: new Quaternion(),
  wrist: new Quaternion(),
});

const turnBetween = (from: Vector3, to: Vector3) =>
  new Quaternion().setFromUnitVectors(from.clone().normalize(), to);

/** From a hand that hangs, fingers down and palm to the thigh, to one that points somewhere. */
export function turnHand(fingers: Direction, palm: Direction, side: Side = 'right') {
  const basis = (along: Vector3, facing: Vector3) =>
    new Matrix4().makeBasis(along, facing, along.clone().cross(facing));
  const hanging = basis(FINGERS_AT_REST, new Vector3(side === 'right' ? 1 : -1, 0, 0));
  const along = new Vector3(...fingers).normalize();
  const facing = new Vector3(...palm).projectOnPlane(along).normalize();
  return new Quaternion().setFromRotationMatrix(basis(along, facing).multiply(hanging.transpose()));
}

/** The part of a turn that goes around an axis. */
function rollAround(axis: Vector3, turn: Quaternion) {
  const share = axis.dot(new Vector3(turn.x, turn.y, turn.z));
  return new Quaternion(axis.x * share, axis.y * share, axis.z * share, turn.w).normalize();
}

/** `upper` and `lower` are the two halves of the arm at rest. */
export function solveArm(pose: ArmPose, upper: Vector3, lower: Vector3): Joints {
  const shoulder = turnBetween(upper, pose.upperArm);
  const straight = lower.clone().normalize();
  const forearm = turnBetween(straight.clone().applyQuaternion(shoulder), pose.forearm);
  forearm.multiply(shoulder);
  const roll = rollAround(straight, forearm.clone().invert().multiply(pose.hand));
  forearm.multiply(REST.clone().slerp(roll, FOREARM_ROLL));
  return {
    shoulder,
    bend: shoulder.clone().invert().multiply(forearm),
    wrist: forearm.clone().invert().multiply(pose.hand),
  };
}

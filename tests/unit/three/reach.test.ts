import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { acts } from '@/three/contact/acts';
import { reachFor } from '@/three/contact/reach';
import { turnHand, type Side } from '@/three/figure/arm';

/** The right arm of the model at rest: its shoulder, then to the elbow, then to the wrist. */
const right = {
  shoulder: new Vector3(-0.165, 0.565, -0.025),
  upper: new Vector3(-0.023, -0.11, -0.003),
  lower: new Vector3(-0.017, -0.085, 0.018),
};
const mirrored = ({ x, y, z }: Vector3) => new Vector3(-x, y, z);
const arms = {
  right,
  left: {
    shoulder: mirrored(right.shoulder),
    upper: mirrored(right.upper),
    lower: mirrored(right.lower),
  },
};

const goals = Object.entries(acts).flatMap(([way, act]) =>
  Object.entries(act.arms).map(([side, goal]) => ({ way, side: side as Side, goal })),
);

describe('reachFor', () => {
  it.each(goals)('$way, $side arm: the wrist gets to its place', ({ side, goal }) => {
    const { shoulder, upper, lower } = arms[side];
    const hand = turnHand(goal.fingers, goal.palm, side);
    const wrist = new Vector3(...goal.at);
    const reach = reachFor({ wrist, hand, elbow: goal.elbow }, arms[side]);

    const forearm = reach.shoulder.clone().multiply(reach.bend);
    const end = shoulder
      .clone()
      .addScaledVector(upper.clone().applyQuaternion(reach.shoulder), reach.stretch)
      .addScaledVector(lower.clone().applyQuaternion(forearm), reach.stretch);
    expect(end.distanceTo(wrist)).toBeLessThan(0.02);
    expect(forearm.multiply(reach.wrist).angleTo(hand)).toBeLessThan(0.001);
  });

  it('stretches no further than a toy can', () => {
    const far = new Vector3(0, 0.5, 3);
    const goal = { wrist: far, hand: new Quaternion(), elbow: [-1, 0, 0] as const };
    expect(reachFor(goal, right).stretch).toBeCloseTo(1.28);
  });
});

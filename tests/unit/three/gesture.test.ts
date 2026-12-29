import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { gestures, solveGesture } from '@/three/figure/gesture';

/** The arm of the model at rest: from the shoulder to the bend, and from there to the wrist. */
const upper = new Vector3(-0.015, -0.08, -0.002);
const lower = new Vector3(-0.025, -0.115, 0.016);

const arms = Object.entries(gestures).flatMap(([name, gesture]) =>
  'arm' in gesture ? [{ name, arm: gesture.arm }] : [],
);

describe('solveGesture', () => {
  it.each(arms)('$name: every part of the arm points where it should', ({ arm }) => {
    const { shoulder, bend, wrist } = solveGesture(arm, upper, lower);
    const forearm = shoulder.clone().multiply(bend);
    const hand = forearm.clone().multiply(wrist);

    const upperArm = upper.clone().normalize().applyQuaternion(shoulder);
    expect(upperArm.angleTo(new Vector3(...arm.upperArm))).toBeLessThan(0.001);
    const along = lower.clone().normalize().applyQuaternion(forearm);
    expect(along.angleTo(new Vector3(...arm.forearm))).toBeLessThan(0.001);
    const fingers = new Vector3(0, -1, 0).applyQuaternion(hand);
    expect(fingers.angleTo(new Vector3(...arm.fingers))).toBeLessThan(0.001);
  });

  it.each(arms)('$name: the forearm and the hand are nearly one line', ({ arm }) => {
    const bent = new Vector3(...arm.forearm).angleTo(new Vector3(...arm.fingers));
    expect(bent).toBeLessThan(0.15);
  });
});

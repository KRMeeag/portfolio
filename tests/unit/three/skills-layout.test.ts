import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import skills from '@/content/skills.json';
import { HALF_VIEW } from '@/three/lib/view';
import { coinModel, propModels, type PropName } from '@/three/models';
import { poses } from '@/three/props/poses';
import { CAMERA_Z, COIN_Z, layOut } from '@/three/skills/layout';
import { readShapes } from './model-file';

const phone = [320, 360, 390, 430, 520, 700, 899].map((width) => [width, 300] as const);
const besideTheWords = [334, 380, 454, 560].map((width) => [width, 540] as const);
const HALF = HALF_VIEW * CAMERA_Z;
/** The furthest that floating things lean and drift, as in `floating-props.ts`. */
const ends = [-1, 1];
const moves = ends.flatMap((across) =>
  ends.flatMap((up) => ends.map((wave) => ({ across, up, wave }))),
);
/** The shapes have far more points than this test needs. */
const SOME = 5;

const coinRadius = async () =>
  Math.max(...(await readShapes(coinModel)).points.map(({ x, y }) => Math.hypot(x, y)));

/** The closest that a thing comes to the coin, in a picture `aspect` wide. */
function gapTo(points: Vector3[], name: PropName, slot: number, aspect: number, radius: number) {
  const { slots, propScale, coinScale } = layOut(aspect);
  const [x, y, z] = slots[slot]!;
  const { turn, size } = poses[name];
  const half = HALF_VIEW * (CAMERA_Z - z);
  const coin = (coinScale * radius * CAMERA_Z) / (CAMERA_Z - COIN_Z);
  const depth = 0.35 + z * 0.12;
  return Math.min(
    ...moves.map(({ across, up, wave }) => {
      const place = new Matrix4().compose(
        new Vector3(
          x * half * aspect + across * depth * 0.45,
          y * half + up * depth * 0.22 + wave * 0.08,
          z,
        ),
        new Quaternion().setFromEuler(
          new Euler(
            turn[0] - up * 0.32 + wave * 0.06,
            turn[1] + across * 0.45 + wave * 0.12,
            turn[2] + wave * 0.04,
          ),
        ),
        new Vector3().setScalar(propScale * size),
      );
      const distances = points.map((point) => {
        const seen = point.clone().applyMatrix4(place);
        const scale = CAMERA_Z / (CAMERA_Z - seen.z);
        return Math.hypot(seen.x * scale - across * 0.12, seen.y * scale);
      });
      return Math.min(...distances) - coin;
    }),
  );
}

describe('layOut', () => {
  it.each(skills.groups)('keeps the coin clear of the things of "$name"', async ({ props }) => {
    const radius = await coinRadius();
    for (const [slot, name] of (props as PropName[]).entries()) {
      const { points } = await readShapes(propModels[name]);
      const some = points.filter((_, index) => index % SOME === 0);
      for (const [width, height] of [...phone, ...besideTheWords]) {
        const gap = gapTo(some, name, slot, width / height, radius);
        expect(gap, `${name} on ${width} by ${height}`).toBeGreaterThan(0);
      }
    }
  });

  it('makes the coin the largest thing on a phone, and larger where there is room', () => {
    const sizes = phone.map(
      ([width, height]) => (layOut(width / height).coinScale / HALF) * height,
    );
    expect(sizes).toEqual(sizes.toSorted((a, b) => a - b));
    expect(sizes[0]).toBeGreaterThan(125);
  });
});

import { Object3D, PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { createGaze } from '@/three/figure/gaze';

const STEP = 1 / 60;

function watch({ still }: { still: boolean }) {
  const camera = new PerspectiveCamera(30, 1.6, 0.1, 100);
  camera.position.set(0, 0, 10);
  camera.updateMatrixWorld();
  const gaze = createGaze(new Object3D());
  let now = 0;
  const wait = (seconds: number) => {
    for (const end = now + seconds; now < end; now += STEP) {
      gaze.update(now, STEP, camera, 0, 0, still);
    }
    return { yaw: gaze.yaw, pitch: gaze.pitch };
  };
  return { wait, lookAt: (x: number, y: number) => gaze.lookAt(x, y, now), away: gaze.lookAway };
}

describe('createGaze', () => {
  it('looks around when the pointer rests', () => {
    const { wait, lookAt } = watch({ still: false });
    lookAt(0.6, 0.2);
    const { yaw } = wait(3);
    expect(Math.abs(wait(8).yaw - yaw)).toBeGreaterThan(0.1);
  });

  it('with less movement, follows the pointer and then stays there', () => {
    const { wait, lookAt, away } = watch({ still: true });
    const { yaw: ahead } = wait(5);
    expect(ahead).toBeCloseTo(0);

    lookAt(0.6, 0.2);
    const there = wait(3);
    expect(there.yaw).toBeGreaterThan(0.2);
    const rested = wait(20);
    expect(rested.yaw).toBeCloseTo(there.yaw);
    expect(rested.pitch).toBeCloseTo(there.pitch);

    away();
    expect(wait(20).yaw).toBeCloseTo(there.yaw);
  });
});

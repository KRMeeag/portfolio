import { Vector3, type Object3D, type PerspectiveCamera } from 'three';
import { approach, clamp } from '../lib/math';
import { pointInView } from '../lib/view';

const FORGET_AFTER = 4;
const FOCUS_Z = 4.2;
const FOLLOW_RATE = 7;
const WANDER_RATE = 2.2;

/**
 * Where the mini-me looks: at the pointer, or slowly around when the pointer rests. With `still`, it
 * keeps looking where the pointer was.
 */
export function createGaze(headCentre: Object3D) {
  const head = new Vector3();
  const goal = { yaw: 0, pitch: 0.04 };
  let pointer: { x: number; y: number; at: number } | null = null;
  return {
    yaw: 0,
    pitch: 0,
    lookAt(x: number, y: number, now: number) {
      pointer = { x: clamp(x, -1, 1), y: clamp(y, -1, 1), at: now };
    },
    lookAway() {
      pointer = null;
    },
    /** `held` is how much a gesture already decides where the head turns, 0 to 1. */
    update(
      now: number,
      dt: number,
      camera: PerspectiveCamera,
      baseYaw: number,
      held: number,
      still: boolean,
    ) {
      const follows = pointer !== null && now - pointer.at <= FORGET_AFTER;
      if (follows && pointer) {
        const target = pointInView(camera, pointer.x, pointer.y, FOCUS_Z);
        headCentre.getWorldPosition(head);
        target.sub(head);
        goal.yaw = Math.atan2(target.x, target.z) - baseYaw;
        goal.pitch = Math.atan2(target.y, Math.hypot(target.x, target.z));
      } else if (!still) {
        goal.yaw = Math.sin(now * 0.37) * 0.32 + Math.sin(now * 0.11) * 0.12;
        goal.pitch = Math.sin(now * 0.23) * 0.1 + 0.04;
      }
      const share = approach(follows ? FOLLOW_RATE : WANDER_RATE, dt);
      this.yaw += (clamp(goal.yaw, -0.8, 0.8) * (1 - 0.85 * held) - this.yaw) * share;
      this.pitch += (clamp(goal.pitch, -0.45, 0.5) * (1 - 0.95 * held) - this.pitch) * share;
    },
  };
}

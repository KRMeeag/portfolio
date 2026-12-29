import { Quaternion, Vector3, type Group, type Object3D } from 'three';
import type { ContactWay } from '@/lib/content/options';
import { createJoints, turnHand, type Side } from '../figure/arm';
import type { FigureRig } from '../figure/load-figure';
import { createHeadPull, type Movement } from '../figure/movement';
import { approach, smooth } from '../lib/math';
import { acts } from './acts';
import { loadDevices, PHONE_IN_HAND } from './devices';
import { reachFor, type Reach } from './reach';

const RATES = { start: 8.5, end: 7.5, turn: 14, speak: 13, hush: 16 };
/** Seconds after an act starts. */
const LAPTOP_AFTER = 0.08;
const SPEAKS_AFTER = 0.18;
const BUSY_AFTER = 0.55;

const NOTHING = new Vector3();
const REST = new Quaternion();

type Bones = { shoulder: Object3D; bend: Object3D; wrist: Object3D };

/** `gap` is from the shoulder's joint to the one that the elbow hangs from. */
function createArm({ shoulder, bend, wrist }: Bones, gap: Vector3) {
  const elbowAt = bend.position.clone();
  const lower = wrist.position.clone();
  const reach: Reach = { ...createJoints(), stretch: 1 };
  let weight = 0;

  return {
    shape: { shoulder: shoulder.position.clone(), upper: elbowAt.clone().add(gap), lower },
    update(goal: Reach | undefined, dt: number, still: boolean) {
      const share = (rate: number) => (still ? 1 : approach(rate, dt));
      const isNew = weight < 0.02;
      weight += ((goal ? 1 : 0) - weight) * share(goal ? RATES.start : RATES.end);
      if (!goal) return;
      const turn = isNew ? 1 : share(RATES.turn);
      for (const joint of ['shoulder', 'bend', 'wrist'] as const) {
        reach[joint].slerp(goal[joint], turn);
      }
      reach.stretch += (goal.stretch - reach.stretch) * turn;
    },
    pose() {
      const share = smooth(weight);
      const longer = (reach.stretch - 1) * share;
      shoulder.quaternion.slerp(reach.shoulder, share);
      bend.quaternion.slerp(reach.bend, share);
      wrist.quaternion.slerp(reach.wrist, share);
      bend.position.copy(elbowAt).multiplyScalar(1 + longer);
      bend.position.addScaledVector(gap, longer);
      wrist.position.copy(lower).multiplyScalar(1 + longer);
    },
  };
}

/** Acts out a way to get in touch: writes a message, scrolls, or works on a laptop. */
export async function createActor(rig: FigureRig, onLoad: (device: Group) => void) {
  const devices = await loadDevices(rig, onLoad);
  const left = { shoulder: rig.armLeft, bend: rig.elbowLeft, wrist: rig.wristLeft };
  const arms = {
    right: createArm(
      { shoulder: rig.armRight, bend: rig.elbowRight, wrist: rig.wristRight },
      rig.sleeveRight.position,
    ),
    left: createArm(left, NOTHING),
  };
  const head = createHeadPull();
  let act: (typeof acts)[ContactWay] | null = null;
  let device = acts.email.device;
  let now = 0;
  let startedAt = 0;
  let speech = 0;

  const reach = (side: Side, isBusy: boolean) => {
    const goal = act?.arms[side];
    if (!act || !goal) return undefined;
    const hand = turnHand(goal.fingers, goal.palm, side);
    const wrist = new Vector3(...goal.at);
    const { x = 0, y, roll } = isBusy ? act.fidget(now, side) : { y: 0, roll: 0 };
    hand.multiply(new Quaternion().setFromAxisAngle(new Vector3(...act.rollAxis), roll));
    if (goal.holdsPhone) wrist.sub(PHONE_IN_HAND.clone().applyQuaternion(hand));
    wrist.x += x;
    wrist.y += y;
    return reachFor({ wrist, hand, elbow: goal.elbow }, arms[side].shape);
  };

  const movement: Movement = {
    open: 0,
    head: head.pull,
    get isActive() {
      return act !== null || head.pull.weight > 0.05;
    },
    update(dt, still) {
      now += dt;
      const age = now - startedAt;
      const isBusy = !still && age > BUSY_AFTER;
      arms.right.update(reach('right', isBusy), dt, still);
      arms.left.update(reach('left', isBusy), dt, still);
      head.update(act?.head, dt, still);

      const isInUse = act?.device === 'phone' || age > LAPTOP_AFTER;
      devices.update(isInUse ? act?.device : undefined, dt, still);
      const speaks = act !== null && age > SPEAKS_AFTER;
      const rate = act ? RATES.speak : RATES.hush;
      speech += ((speaks ? 1 : 0) - speech) * (still ? 1 : approach(rate, dt));
    },
    pose() {
      // The hello sets the right arm in every frame. Nothing else moves the left one.
      for (const bone of Object.values(left)) bone.quaternion.copy(REST);
      arms.right.pose();
      arms.left.pose();
    },
  };

  return {
    movement,
    /** How big the speech bubble is, 0 to 1. */
    get speech() {
      return speech;
    },
    tip: () => devices.tipOf(device),
    play(way: ContactWay | null) {
      const next = way && acts[way];
      if (next === act) return;
      act = next;
      if (!act) return;
      device = act.device;
      startedAt = now;
    },
  };
}

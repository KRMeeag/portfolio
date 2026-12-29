import { Matrix4, Mesh, Quaternion, Vector3, type Group } from 'three';
import type { FigureRig } from '../figure/load-figure';
import { loadModel } from '../lib/load-model';
import { approach, progress, smooth } from '../lib/math';
import { reflectSoftbox } from '../lib/softbox';
import { contactModels } from '../models';

/** The phone's back lies against the palm of a hanging hand. */
export const PHONE_IN_HAND = new Vector3(0.027, -0.082, 0.006);
const phoneTurn = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(new Vector3(0, 0, 1), new Vector3(0, -1, 0), new Vector3(1, 0, 0)),
);

const LAPTOP = { y: 0.502, z: 0.2, turn: [0.05, 0.16, 0] as const, rise: 0.22 };
const LAPTOP_SIZE = { smallest: 0.34, largest: 0.86 };
const LID = { closed: -1.45, open: 0.3 };
const RATES = { phone: { in: 15, out: 10 }, laptop: { in: 9, out: 11 } };
const HIDDEN = 0.02;

/** Where the tail of the speech bubble points, on each device. */
const tips = { phone: new Vector3(0, 0.07, -0.01), laptop: new Vector3(-0.13, 0.2, 0.13) };

export type DeviceName = keyof typeof tips;

/** The phone in the mini-me's hand and the laptop in front of it. Both are hidden until it uses them. */
export async function loadDevices(rig: FigureRig, onLoad: (device: Group) => void) {
  const [phone, laptop] = await Promise.all([
    loadModel(contactModels.phone),
    loadModel(contactModels.laptop),
  ]);
  const lid = laptop.getObjectByName('lid');
  for (const device of [phone, laptop]) {
    device.visible = false;
    // A press goes through to the mini-me.
    device.traverse((part) => {
      if (part instanceof Mesh) part.raycast = () => {};
    });
    reflectSoftbox(device);
    onLoad(device);
  }
  phone.position.copy(PHONE_IN_HAND);
  phone.quaternion.copy(phoneTurn);
  rig.wristRight.add(phone);
  laptop.rotation.set(...LAPTOP.turn);
  rig.model.add(laptop);

  const shown = { phone: 0, laptop: 0 };
  return {
    update(inUse: DeviceName | undefined, dt: number, still: boolean) {
      for (const name of ['phone', 'laptop'] as const) {
        const goal = name === inUse ? 1 : 0;
        const rate = RATES[name][goal ? 'in' : 'out'];
        shown[name] += (goal - shown[name]) * (still ? 1 : approach(rate, dt));
      }
      const swell = still ? 1 : 1 + 0.25 * Math.sin(Math.PI * shown.phone);
      phone.visible = shown.phone > HIDDEN;
      if (phone.visible) phone.scale.setScalar(shown.phone * swell);

      const up = shown.laptop;
      laptop.visible = up > HIDDEN;
      if (!laptop.visible) return;
      laptop.position.set(0, LAPTOP.y - LAPTOP.rise * (1 - up), LAPTOP.z);
      laptop.scale.setScalar(
        LAPTOP_SIZE.smallest + (LAPTOP_SIZE.largest - LAPTOP_SIZE.smallest) * up,
      );
      const opened = smooth(progress(up, 0.35, 0.95));
      if (lid) lid.rotation.x = LID.closed + (LID.open - LID.closed) * opened;
    },
    /** Where the speech bubble points, in the scene. */
    tipOf(name: DeviceName) {
      const device = name === 'phone' ? phone : laptop;
      device.updateWorldMatrix(true, false);
      return tips[name].clone().applyMatrix4(device.matrixWorld);
    },
  };
}

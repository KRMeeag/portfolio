import type { MeshStandardMaterial } from 'three';
import { Group, Mesh } from 'three';
import { loadModel } from '../lib/load-model';
import { clamp, smooth } from '../lib/math';
import { reflectSoftbox } from '../lib/softbox';
import { shelfModels } from '../models';

const BARRIER_Z = -0.95;
const CONES = [
  { x: -1, z: 0.42, size: 0.82, turn: 0.3 },
  { x: 1.06, z: 0.3, size: 0.7, turn: -0.2 },
];
const SPRING = { stiffness: 120, damping: 14 };
const LAMPS = ['lamp-left', 'lamp-right'];

/** The barrier with its two lamps, and the cones, around the box that is still being built. */
export async function loadBuildingSite() {
  const [barrier, ...cones] = await Promise.all([
    loadModel(shelfModels.barrier),
    ...CONES.map(() => loadModel(shelfModels.cone)),
  ]);
  barrier.position.z = BARRIER_Z;
  const parts = [{ model: barrier, size: 1 }];
  cones.forEach((model, index) => {
    const cone = CONES[index]!;
    model.position.set(cone.x, 0, cone.z);
    model.rotation.y = cone.turn;
    parts.push({ model, size: cone.size });
  });
  const group = new Group();
  group.add(...parts.map(({ model }) => model));

  const lamps: MeshStandardMaterial[] = [];
  for (const name of LAMPS) {
    barrier.getObjectByName(name)?.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      const lamp = (part.material as MeshStandardMaterial).clone();
      part.material = lamp;
      lamps.push(lamp);
    });
  }
  reflectSoftbox(group);

  let size = 0;
  let speed = 0;
  return {
    group,
    /** `isShown` is true while the box is in front. The parts pop up one after another. */
    update(now: number, dt: number, isShown: boolean, still: boolean) {
      const goal = isShown ? 1 : 0;
      if (still) {
        size = goal;
      } else {
        speed += (SPRING.stiffness * (goal - size) - SPRING.damping * speed) * dt;
        size += speed * dt;
      }
      group.visible = size > 0.01;
      parts.forEach(({ model, size: full }, index) => {
        model.scale.setScalar(Math.max(0.0001, full * clamp(size * 1.25 - index * 0.12, 0, 1.12)));
      });
      lamps.forEach((lamp, index) => {
        const blink = smooth(0.5 + 0.5 * Math.sin(now * 2.4 + index * Math.PI));
        lamp.emissiveIntensity = still ? 0.6 : 0.35 + 0.75 * blink;
      });
    },
    dispose: () => lamps.forEach((lamp) => lamp.dispose()),
  };
}

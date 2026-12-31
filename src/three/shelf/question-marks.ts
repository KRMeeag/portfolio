import { Group, Mesh, MeshPhysicalMaterial, type Object3D } from 'three';
import { loadModel } from '../lib/load-model';
import { clamp, easeInOut, easeOutBack, progress, TAU } from '../lib/math';
import { reflectSoftbox } from '../lib/softbox';
import { shelfModels } from '../models';

type Mark = { color: string; x: number; y: number; z: number; size: number; tilt: number };

const MARKS: Mark[] = [
  { color: '#f5c25f', x: 0, y: 1.02, z: 0.12, size: 0.9, tilt: 0 },
  { color: '#fff8ec', x: -0.6, y: 0.86, z: -0.04, size: 0.6, tilt: 0.3 },
  { color: '#e5533a', x: 0.6, y: 0.9, z: -0.02, size: 0.66, tilt: -0.26 },
];
const INSIDE_Y = -0.3;
/** The marks come out one after another: when each starts, as a share of the box opening. */
const OUT = { from: 0.26, to: 0.8, gap: 0.09 };
const TOSS_TIME = 1.1;

/** What is in the box that is still being built. A press makes the marks jump and turn. */
export async function loadQuestionMarks() {
  const group = new Group();
  const marks = await Promise.all(
    MARKS.map(async (mark) => {
      const model: Object3D = await loadModel(shelfModels.question);
      const material = new MeshPhysicalMaterial({
        color: mark.color,
        roughness: 0.34,
        clearcoat: 0.6,
      });
      model.traverse((part) => {
        if (part instanceof Mesh) part.material = material;
      });
      const holder = new Group();
      holder.add(model);
      group.add(holder);
      return { ...mark, holder, material };
    }),
  );
  reflectSoftbox(group);

  let toss = 0;
  return {
    group,
    toss() {
      toss = 1;
    },
    update(now: number, dt: number, open: number, still: boolean) {
      toss = still ? 0 : Math.max(0, toss - dt / TOSS_TIME);
      marks.forEach(({ holder, x, y, z, size, tilt }, index) => {
        const delay = index * OUT.gap;
        const out = easeOutBack(progress(open, OUT.from + delay, OUT.to + delay));
        const drift = still ? 0 : out;
        const phase = index * 2.1;
        const turn = toss > 0 ? clamp((1 - toss) * 1.25 - index * 0.1, 0, 1) : 0;
        const swing = Math.sin(turn * TAU);
        const jump = (swing > 0 ? -0.26 : -0.1) * swing;
        holder.visible = open > OUT.from + delay;
        holder.position.set(
          x * out,
          INSIDE_Y + (y - INSIDE_Y) * out + Math.sin(now * 1.4 + phase) * 0.05 * drift + jump,
          z * out,
        );
        holder.scale.setScalar(size * (0.25 + 0.75 * out));
        holder.rotation.set(
          0,
          0.38 + Math.sin(now * 0.8 + phase) * 0.4 * drift + TAU * easeInOut(turn),
          tilt * out + Math.sin(now * 1.1 + phase) * 0.07 * drift,
        );
      });
    },
    dispose: () => marks.forEach(({ material }) => material.dispose()),
  };
}

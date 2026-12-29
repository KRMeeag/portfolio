import type { Object3D, PerspectiveCamera } from 'three';
import { easeInBack, easeOutBack, progress } from '../lib/math';
import { pointInView } from '../lib/view';
import type { PropName } from '../models';
import { loadProp, type Prop } from './load-prop';
import type { ScreenWords } from './motion';

const STAGGER = 0.08;
const POP_IN = 0.55;
const POP_OUT = 0.26;
/** The moment that shows best when nothing may move: the program is typed, the vase is printed. */
const STILL_TIME = 6;

type Floating = {
  prop: Prop;
  slot: number;
  phase: number;
  startsAt: number;
  /** Null while it stays. */
  leftAt: number | null;
};

/** A place in the picture: across and up from -1 to 1, then the depth. */
export type Slot = readonly [x: number, y: number, z: number];

export type FloatingLayout = {
  slots: readonly Slot[];
  propScale: number;
  /** How far the second one makes room for the speech bubble. */
  makeRoom?: { x: number; y: number };
};

type View = {
  camera: PerspectiveCamera;
  layout: FloatingLayout;
  pointer: { x: number; y: number };
  /** How big the speech bubble is, 0 to 1. */
  bubble?: number;
  still: boolean;
};

type Options = { screens: ScreenWords; onLoad: (prop: Object3D) => void };

/**
 * Things that float around the middle of a picture: they pop in, lean towards the pointer and pop
 * out.
 */
export function createFloatingProps(scene: Object3D, { screens, onLoad }: Options) {
  const loaded = new Map<PropName, Prop>();
  const loading = new Map<PropName, Promise<void>>();
  let floating: Floating[] = [];

  const load = (name: PropName) => {
    const started = loading.get(name);
    if (started) return started;
    const task = loadProp(name, screens).then((prop) => {
      onLoad(prop.group);
      scene.add(prop.group);
      loaded.set(name, prop);
    });
    loading.set(name, task);
    task.catch(() => loading.delete(name));
    return task;
  };

  return {
    async prepare(names: PropName[]) {
      await Promise.all(names.map(load));
    },
    isReady: (names: PropName[]) => names.every((name) => loaded.has(name)),
    enter(names: PropName[], startsAt: number) {
      names.forEach((name, slot) => {
        const prop = loaded.get(name);
        if (!prop) return;
        // One that is still on its way out comes back instead.
        floating = floating.filter((each) => each.prop !== prop);
        floating.push({
          prop,
          slot,
          phase: slot * 1.9,
          startsAt: startsAt + slot * STAGGER,
          leftAt: null,
        });
      });
    },
    leave(now: number) {
      for (const each of floating) each.leftAt ??= now;
    },
    clear() {
      for (const { prop } of floating) prop.group.visible = false;
      floating = [];
    },
    update(now: number, { camera, layout, pointer, bubble = 0, still }: View) {
      floating = floating.filter(({ prop, leftAt }) => {
        const stays = leftAt === null || now < leftAt + (still ? 0 : POP_OUT);
        if (!stays) prop.group.visible = false;
        return stays;
      });
      for (const { prop, slot, phase, startsAt, leftAt } of floating) {
        const [x, y, z] = layout.slots[slot % layout.slots.length] ?? [0, 0, 0];
        const { group, pose, move } = prop;
        const entered = still ? 1 : progress(now, startsAt, startsAt + POP_IN);
        const left = leftAt === null ? 0 : progress(now, leftAt, leftAt + POP_OUT);
        const size = left > 0 ? 1 - easeInBack(left) : entered > 0 ? easeOutBack(entered) : 0;
        const home = pointInView(camera, x, y, z);
        if (slot === 1 && layout.makeRoom) {
          home.x += layout.makeRoom.x * bubble;
          home.y += layout.makeRoom.y * bubble;
        }
        const float = still ? 0 : 1;
        const depth = 0.35 + z * 0.12;
        group.visible = size > 0;
        group.position.set(
          home.x + pointer.x * depth * 0.45,
          home.y + pointer.y * depth * 0.22 + Math.sin(now * 1.25 + phase) * 0.08 * float,
          home.z,
        );
        group.scale.setScalar(Math.max(1e-4, size * layout.propScale * pose.size));
        const [turnX, turnY, turnZ] = pose.turn;
        group.rotation.set(
          turnX - pointer.y * 0.32 + Math.sin(now * 0.9 + phase) * 0.06 * float,
          turnY +
            pointer.x * 0.45 +
            Math.sin(now * 0.7 + phase) * 0.12 * float -
            (1 - entered) * 1.2 +
            left * 2.4,
          turnZ + Math.sin(now * 0.8 + phase) * 0.04 * float,
        );
        move?.(still ? STILL_TIME : now);
      }
    },
  };
}

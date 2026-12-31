import type { PerspectiveCamera } from 'three';
import { Group, Mesh, PlaneGeometry, Raycaster, Scene, ShadowMaterial, Vector2 } from 'three';
import { loadDisplayFont } from '../lib/fonts';
import { approach, clamp, progress, smooth, TAU } from '../lib/math';
import { createLights } from '../lib/studio';
import { createCamera, HALF_VIEW } from '../lib/view';
import type { Stage, View } from '../stage/stage';
import { loadBuildingSite } from './building-site';
import { lidAngle, objectPose, RISES_AT } from './opening';
import { loadQuestionMarks } from './question-marks';
import { createRing, popIn } from './ring';
import { loadShelfBox, type BoxLook, type ShelfBox } from './shelf-box';

const LIGHTS = { shadowSize: 2048, reach: 7, z: -1.5, rim: 0.4 };
const FLOOR_Y = -0.6;
const FLOOR_SHADOW = 0.3;
const HALF_BOX = 0.6;
const RING_DEPTH = 1.5;
/** On a narrow shelf the boxes at the sides only peek in. */
const NARROW = { below: 1.4, radius: 1.8, nearest: 6.8, edge: -0.1 };
const WIDE = { radius: [1.35, 2.55] as const, share: 0.95, nearest: 5.8, edge: 1 };
const CAMERA_Y = 1.25;
const LOOK_AT = [0, 0.56, -0.9] as const;

/** Seconds. The box in front opens once its entrance is over. */
const OPENS_AFTER = 0.75;
const OPENING = 1.15;
const CLOSING = 0.55;
const ENTRANCE_GAP = 0.13;

type Item = ShelfBox & {
  object: BoxLook['object'];
  phase: number;
  open: number;
  hover: number;
  extras?: {
    marks: Awaited<ReturnType<typeof loadQuestionMarks>>;
    site: Awaited<ReturnType<typeof loadBuildingSite>>;
  };
};

type ShelfOptions = { boxes: BoxLook[]; index: number; still: boolean };

/** A ring of boxes. The one in front opens, and what is inside rises out of it. */
export async function createShelfView(stage: Stage, { boxes, index, ...options }: ShelfOptions) {
  let { still } = options;
  const scene = new Scene();
  const camera: PerspectiveCamera = createCamera();
  const lights = createLights(scene, { room: stage.room, ...LIGHTS });
  const shadows = new ShadowMaterial({ color: '#000000', opacity: FLOOR_SHADOW });
  const floor = new Mesh(new PlaneGeometry(60, 40), shadows);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y - 0.002;
  floor.receiveShadow = true;
  scene.add(floor);

  // The small print on the boxes uses the page's font.
  await loadDisplayFont();
  const items = await Promise.all(
    boxes.map(async (look, place): Promise<Item> => {
      const box = await loadShelfBox(look);
      const item: Item = { ...box, object: look.object, phase: place * 1.7, open: 0, hover: 0 };
      if (look.object) return item;
      const [marks, site] = await Promise.all([loadQuestionMarks(), loadBuildingSite()]);
      item.content.add(marks.group);
      return { ...item, extras: { marks, site } };
    }),
  );
  const shelf = new Group();
  for (const { holder, extras } of items) {
    shelf.add(holder);
    if (extras) scene.add(extras.site.group);
  }
  scene.add(shelf);

  const ring = createRing(items.length, index);
  const raycaster = new Raycaster();
  let radius = NARROW.radius;
  let now = 0;
  let arrivedAt: number | null = null;
  let hovered: number | undefined;
  let isInstant = false;

  const open = (item: Item, isWanted: boolean, dt: number) => {
    if (still || isInstant) item.open = isWanted ? 1 : 0;
    else item.open = clamp(item.open + (isWanted ? dt / OPENING : -dt / CLOSING), 0, 1);
    if (item.lid) item.lid.rotation.x = lidAngle(item.open);
  };

  const raise = ({ content, object, open: share, phase }: Item) => {
    const sway = still
      ? { lift: 0, turn: 0 }
      : { lift: Math.sin(now * 1.6 + phase), turn: Math.sin(now * 0.7 + phase) };
    const { y, z, scale, turn } = objectPose(share, sway, object);
    content.visible = share > RISES_AT;
    content.position.set(0, y, z);
    content.scale.setScalar(scale);
    content.rotation.set(0, turn, 0);
  };

  const update = (dt: number) => {
    now += dt;
    ring.update(dt, still);
    const age = arrivedAt === null ? 0 : still ? Infinity : now - arrivedAt;
    const { front, isSettled } = ring;

    items.forEach((item, place) => {
      const { holder, extras, phase } = item;
      const offset = ring.offset(place);
      const angle = offset * (TAU / items.length);
      const distance = Math.abs(angle);
      const isFront = place === front;
      item.hover += ((place === hovered ? 1 : 0) - item.hover) * approach(10, dt);
      open(item, isFront && isSettled && age > OPENS_AFTER, dt);

      const hidden = smooth(progress(distance, 1.95, 2.75));
      const size =
        (1 - hidden) *
        (0.86 + 0.14 * Math.cos(Math.min(distance, Math.PI / 2))) *
        (isFront ? 1.08 : 1) *
        popIn(age - Math.abs(Math.round(offset)) * ENTRANCE_GAP);
      const x = Math.sin(angle) * radius;
      const z = -(1 - Math.cos(angle)) * RING_DEPTH;
      // The box in front sits on the floor. The others float.
      const shut = still ? 0 : 1 - item.open;
      const float = shut * (0.12 + Math.sin(now * 1.3 + phase) * 0.09);
      const lift = still ? 0 : (0.08 - 0.05 * item.open) * item.hover;
      const shake = still || isFront ? 0 : Math.sin(now * 22) * 0.04 * item.hover;
      holder.visible = size > 0.01;
      holder.scale.setScalar(Math.max(0.0001, size));
      holder.position.set(x, FLOOR_Y + (HALF_BOX + float) * size + lift, z);
      holder.rotation.set(
        0,
        -0.38 - Math.sin(angle) * 0.5,
        Math.sin(now * 0.9 + phase) * 0.035 * shut + shake,
      );

      if (!extras) {
        raise(item);
        return;
      }
      extras.marks.update(now, dt, item.open, still);
      extras.site.group.position.set(x, FLOOR_Y, z);
      extras.site.update(now, dt, isFront && distance < 0.5 && age > 0.6, still || isInstant);
    });
    isInstant = false;
  };

  const view: View = {
    scene,
    camera,
    resize(width, height) {
      const aspect = width / height;
      const isNarrow = aspect < NARROW.below;
      radius = isNarrow ? NARROW.radius : clamp(aspect * WIDE.share, ...WIDE.radius);
      const { nearest, edge } = isNarrow ? NARROW : WIDE;
      const distance = Math.max(nearest, (radius + edge) / (HALF_VIEW * aspect));
      camera.aspect = aspect;
      camera.position.set(0, CAMERA_Y, distance);
      camera.lookAt(...LOOK_AT);
      camera.updateProjectionMatrix();
    },
    update,
    dispose() {
      for (const { dispose, extras } of items) {
        dispose();
        extras?.marks.dispose();
        extras?.site.dispose();
      }
      floor.geometry.dispose();
      shadows.dispose();
      lights.dispose();
    },
  };

  return {
    ...view,
    arrive() {
      arrivedAt ??= now;
    },
    /** Turns a box to the front, or puts it there at once when nobody can see it. */
    show(place: number, atOnce: boolean) {
      if (!atOnce) {
        ring.turnTo(place);
        return;
      }
      ring.jumpTo(place);
      isInstant = true;
    },
    /** The box at a point of the picture, from -1 to 1. */
    boxAt(x: number, y: number) {
      raycaster.setFromCamera(new Vector2(x, y), camera);
      const visible = items.filter(({ holder }) => holder.visible);
      const hit = raycaster.intersectObjects(visible.map(({ holder }) => holder)).at(0)?.object;
      if (!hit) return undefined;
      const found = items.findIndex(({ holder }) => {
        let part: typeof hit | null = hit;
        while (part && part !== holder) part = part.parent;
        return part !== null;
      });
      return found < 0 ? undefined : found;
    },
    hover(place: number | undefined) {
      hovered = place;
    },
    toss: (place: number) => items[place]?.extras?.marks.toss(),
    hold: () => ring.hold(),
    pull: (share: number) => ring.pull(share),
    release: () => ring.release(),
    setStill(value: boolean) {
      still = value;
    },
  };
}

export type ShelfView = Awaited<ReturnType<typeof createShelfView>>;

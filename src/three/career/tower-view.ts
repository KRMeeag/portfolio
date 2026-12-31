import { Group, Scene } from 'three';
import { playSound } from '@/lib/sound/sound';
import { loadDisplayFont } from '../lib/fonts';
import { loadModel } from '../lib/load-model';
import { approach, fall, LANDS_AFTER, passes } from '../lib/math';
import { pick } from '../lib/pick';
import { createSpring } from '../lib/spring';
import { createFloorShadow, createLights } from '../lib/studio';
import { cornersOf, createCamera, HALF_VIEW, stepBack } from '../lib/view';
import { careerModels } from '../models';
import type { Stage, View } from '../stage/stage';
import { loadBlock, type BlockLook } from './block';
import { loadCrane } from './crane';

const LIGHTS = { shadowSize: 2048, reach: 7, rim: 0.4 };
const FLOOR_SHADOW = 0.22;
const HALF_WIDTH = 3.5;
const TURN = -0.32;

const PLINTH = 0.3;
const HALF_BLOCK = 0.31;
/** The height of a block with the studs on top of it. */
const STEP = 0.71;
/** Nobody stacks blocks perfectly: how far each one is to the side, and turned. */
const UNEVEN = [
  { x: 0, turn: 0.04 },
  { x: 0.14, turn: -0.07 },
  { x: -0.12, turn: 0.09 },
  { x: 0.1, turn: -0.05 },
  { x: -0.06, turn: 0.06 },
];
/** A block that is pointed at comes out of the stack, and lifts what is above it. */
const OUT = { forward: 0.38, up: 0.12, turn: -0.18, above: 0.26 };
const SPRING = { stiffness: 160, damping: 14 };
const FALL_HEIGHT = 3.2;
const FALL_GAP = 0.2;

/** It stands on the floor, next to the plinth. `above` is how far it rises over the stack. */
const CRANE = { x: 2.3, above: 2.9, top: 1.2 };
const CABLE = { shortest: 0.6, travel: 0.4 };
/** How high above its middle the ropes of the next block meet. They hang from the hook there. */
const ROPES = 1.16;
const CONE = { x: -2.15, z: 0.55, turn: 0.3 };

type TowerOptions = {
  /** From the bottom to the top. */
  blocks: BlockLook[];
  still: boolean;
};

/** The roles as a tower of blocks. A crane holds the next one, which is number `blocks.length`. */
export async function createTowerView(stage: Stage, { blocks: looks, ...options }: TowerOptions) {
  let { still } = options;
  const scene = new Scene();
  const camera = createCamera();
  const lights = createLights(scene, { room: stage.room, ...LIGHTS });
  const floor = createFloorShadow(scene, { y: 0, opacity: FLOOR_SHADOW });

  const towerTop = PLINTH + looks.length * STEP;
  const craneHeight = towerTop + CRANE.above;
  // The words on the blocks use the page's font.
  await loadDisplayFont();
  const [blocks, crane, plinth, next, cone] = await Promise.all([
    Promise.all(looks.map(loadBlock)),
    loadCrane(craneHeight),
    loadModel(careerModels.plinth),
    loadModel(careerModels['next-block']),
    loadModel(careerModels.cone),
  ]);
  crane.group.position.x = CRANE.x;
  next.position.y = -ROPES;
  const load = new Group();
  load.add(next);
  crane.carry(load);
  cone.position.set(CONE.x, 0, CONE.z);
  cone.rotation.y = CONE.turn;
  const tower = new Group();
  tower.rotation.y = TURN;
  tower.add(plinth, crane.group, cone, ...blocks.map(({ holder }) => holder));
  scene.add(tower);

  const stack = blocks.map(({ holder }, index) => ({
    holder,
    ...UNEVEN[index % UNEVEN.length]!,
    y: PLINTH + HALF_BLOCK + index * STEP,
    pull: createSpring(SPRING),
  }));
  const targets = [...stack.map(({ holder }) => holder), next];
  const height = craneHeight + CRANE.top;
  const corners = cornersOf([crane.group, plinth, cone]);

  let raised: number | undefined;
  let now = 0;
  let arrivedAt: number | null = null;

  /** Returns how far the blocks above the stack are lifted. */
  const updateStack = (dt: number, age: number) => {
    let lifted = 0;
    stack.forEach(({ holder, x, y, turn, pull }, index) => {
      const goal = index === raised ? 1 : 0;
      pull.target = goal;
      if (still) pull.value = goal;
      else pull.update(dt);
      const out = pull.value;
      const ownAge = age - index * FALL_GAP;
      if (passes(ownAge, LANDS_AFTER, dt)) playSound('block', { step: index });
      const isOnTop = index === stack.length - 1;
      holder.visible = ownAge > 0;
      holder.position.set(
        x,
        y + lifted + OUT.up * out + fall(ownAge) * FALL_HEIGHT,
        OUT.forward * out,
      );
      holder.rotation.y = turn + OUT.turn * out;
      if (isOnTop && !still) holder.rotation.y += Math.sin(now * 1.7) * 0.025;
      lifted += OUT.above * Math.max(0, out);
    });
    return lifted;
  };

  /** The crane lowers the next block towards the stack and lifts it again. */
  const updateNext = (dt: number, lifted: number) => {
    const lowered = still ? 0.5 : 0.5 + 0.5 * Math.sin(now * 0.55);
    const swing = still ? 0 : Math.sin(now * 1.35) * 0.07;
    crane.hang(CABLE.shortest + CABLE.travel * lowered - lifted, swing);
    load.rotation.y = still ? 0 : Math.sin(now * 0.8) * 0.12;
    const size = raised === stack.length ? 1.04 : 1;
    load.scale.setScalar(load.scale.x + (size - load.scale.x) * (still ? 1 : approach(14, dt)));
  };

  const view: View = {
    scene,
    camera,
    resize(width, view) {
      const aspect = width / view;
      const nearest = Math.max((height / 2 + 0.25) / HALF_VIEW, HALF_WIDTH / (HALF_VIEW * aspect));
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      stepBack(camera, corners, nearest, (distance) => {
        camera.position.set(0, height / 2 + 0.9, distance);
        camera.lookAt(0, height / 2 - 0.1, 0);
      });
    },
    update(dt) {
      now += dt;
      const age = arrivedAt === null ? 0 : still ? Infinity : now - arrivedAt;
      updateNext(dt, updateStack(dt, age));
    },
    dispose() {
      blocks.forEach(({ dispose }) => dispose());
      crane.dispose();
      floor.dispose();
      lights.dispose();
    },
  };

  return {
    ...view,
    arrive() {
      arrivedAt ??= now;
    },
    /** Pulls a block out of the stack. */
    raise(place: number | undefined) {
      raised = place;
    },
    /** The block at a point of the picture, from -1 to 1. */
    blockAt: (x: number, y: number) => pick(camera, targets, x, y),
    setStill(value: boolean) {
      still = value;
    },
  };
}

export type TowerView = Awaited<ReturnType<typeof createTowerView>>;

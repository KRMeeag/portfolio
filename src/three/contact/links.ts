import { Group, type Object3D, type PerspectiveCamera } from 'three';
import type { ContactWay } from '@/lib/content/options';
import { logoPaths } from '@/lib/logo-paths';
import { loadModel } from '../lib/load-model';
import { clamp, easeInOut, popIn, TAU } from '../lib/math';
import { pick } from '../lib/pick';
import { reflectSoftbox } from '../lib/softbox';
import { createSpring } from '../lib/spring';
import { HALF_VIEW, pointInView } from '../lib/view';
import { contactModels } from '../models';
import { createCoin, pressLogo } from '../props/blank-coin';
import type { Slot } from '../props/floating-props';

const LOGO = '#fff8ec';
const SIZES = { envelope: 0.98, coin: 0.5 };
const TURNS = { envelope: { x: 0.08, y: 0.3, z: -0.12 }, coin: { x: 0, y: 0, z: 0 } };

/** Seconds. */
const ARRIVES_AFTER = 0.45;
const STAGGER = 0.09;
const SPIN = 0.75;

const RAISED = { bigger: 0.22, higher: 0.1, closer: 0.35, calmer: 0.75 };
const RAISE = { stiffness: 170, damping: 13 };
const GLIDE = { stiffness: 110, damping: 17 };

/** One way to get in touch. The colour is the one of its coin. */
export type ContactLink = { way: ContactWay; color?: string };

export type LinksLayout = {
  slots: Record<ContactWay, Slot>;
  /** Their size, in sizes of the mini-me. */
  size: number;
  /** How far the envelope glides out of the way of the speech bubble, as a share of the picture. */
  makeRoom: { x: number; y: number };
};

type Update = {
  camera: PerspectiveCamera;
  layout: LinksLayout;
  /** The size of the mini-me. */
  scale: number;
  /** The one that is pointed at. */
  raised: ContactWay | null;
  /** Seconds since the mini-me popped in, or less than 0 before that. */
  age: number;
  now: number;
  still: boolean;
};

async function loadLink({ way, color }: ContactLink) {
  if (way === 'email' || !color) {
    const envelope = await loadModel(contactModels.envelope);
    reflectSoftbox(envelope);
    return { object: envelope, turn: TURNS.envelope, size: SIZES.envelope, dispose: () => {} };
  }
  const coin = await createCoin(color);
  const logo = pressLogo(`<path d="${logoPaths[way]}"/>`);
  coin.show(logo, LOGO);
  const dispose = () => {
    logo.dispose();
    coin.dispose();
  };
  return { object: coin.group, turn: TURNS.coin, size: SIZES.coin, dispose };
}

/** An envelope and a coin for each profile, floating around the mini-me. */
export async function createLinks(options: ContactLink[], onLoad: (link: Object3D) => void) {
  const group = new Group();
  const links = await Promise.all(
    options.map(async (option, index) => {
      const { object, turn, size, dispose } = await loadLink(option);
      const holder = new Group();
      holder.add(object);
      holder.visible = false;
      group.add(holder);
      onLoad(object);
      return {
        way: option.way,
        holder,
        turn,
        size,
        dispose,
        delay: ARRIVES_AFTER + index * STAGGER,
        phase: index * 1.9,
        raise: createSpring(RAISE),
        aside: { x: createSpring(GLIDE), y: createSpring(GLIDE) },
        spin: 0,
        wasRaised: false,
      };
    }),
  );

  return {
    group,
    wayAt(camera: PerspectiveCamera, x: number, y: number) {
      const index = pick(
        camera,
        links.map(({ holder }) => holder),
        x,
        y,
      );
      return index === undefined ? null : (links[index]?.way ?? null);
    },
    update(dt: number, { camera, layout, scale, raised, age, now, still }: Update) {
      const settle = (spring: ReturnType<typeof createSpring>, target: number) => {
        spring.target = target;
        if (still) spring.value = target;
        else spring.update(dt);
        return spring.value;
      };

      for (const link of links) {
        const { way, holder, turn, size, phase } = link;
        const isRaised = way === raised;
        if (isRaised && !link.wasRaised) link.spin = 1;
        link.wasRaised = isRaised;
        link.spin = still ? 0 : Math.max(0, link.spin - dt / SPIN);
        const up = settle(link.raise, isRaised ? 1 : 0);
        const makesRoom = raised !== null && way === 'email';
        const [x, y, z] = layout.slots[way];
        const half = HALF_VIEW * (camera.position.z - z);
        const right =
          settle(link.aside.x, makesRoom ? layout.makeRoom.x : 0) * half * camera.aspect;
        const above = settle(link.aside.y, makesRoom ? layout.makeRoom.y : 0) * half;

        const float = still ? 0 : 1;
        const calm = 1 - RAISED.calmer * clamp(up, 0, 1);
        const bob = Math.sin(now * 1.25 + phase) * 0.07 * float * calm;
        const home = pointInView(camera, x, y, z);
        const grown = still ? 1 : popIn(age - link.delay);
        holder.visible = age >= 0;
        holder.position.set(
          home.x + right,
          home.y + above + (bob + RAISED.higher * up) * scale,
          z + RAISED.closer * up,
        );
        holder.scale.setScalar(layout.size * scale * size * (1 + RAISED.bigger * up) * grown);
        holder.rotation.set(
          (turn.x + Math.sin(now * 0.9 + phase) * 0.06 * float) * calm,
          (turn.y + Math.sin(now * 0.7 + phase) * 0.16 * float) * calm +
            TAU * (1 - easeInOut(1 - link.spin)),
          (turn.z + Math.sin(now * 0.8 + phase) * 0.05 * float) * calm,
        );
      }
    },
    dispose: () => links.forEach(({ dispose }) => dispose()),
  };
}

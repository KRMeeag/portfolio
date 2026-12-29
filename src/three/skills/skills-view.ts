import { Scene } from 'three';
import type { SkillIcon } from '@/lib/skill-logos';
import { playSound } from '@/lib/sound/sound';
import { clamp, easeInOut, popIn, progress, TAU } from '../lib/math';
import { createFlash, createStudio } from '../lib/studio';
import { createCamera, HALF_VIEW } from '../lib/view';
import type { PropName } from '../models';
import { createFloatingProps, type Slot } from '../props/floating-props';
import type { ScreenWords } from '../props/motion';
import type { Stage, View } from '../stage/stage';
import { loadCoin } from './coin';

const CAMERA_Z = 10;
const SHADOW = { shadowColor: '#000000', shadowOpacity: 0.28 };
const SHADOW_SIZE = 1024;
const TALL_BELOW = 1.05;
const slots: Record<'wide' | 'tall', Slot[]> = {
  wide: [
    [-0.62, 0.42, 0.6],
    [0.6, 0.5, 0.2],
    [0.6, -0.48, 0.9],
  ],
  tall: [
    [-0.6, 0.55, 0.5],
    [0.58, 0.6, 0.2],
    [0.62, -0.55, 0.9],
  ],
};
/** Sizes as a share of the picture's height, and their limits. */
const PROP = { share: 0.3, widest: 1.4, smallest: 0.7, largest: 1.25 };
const COIN = { share: 0.27, widest: 1.1, smallest: 0.9, largest: 1.75, z: 1.2 };

/** Seconds. */
const PROPS_AFTER = 0.16;
const FLIP = 0.42;
const FIRST_SPIN = 0.62;

export type SkillGroup = {
  props: PropName[];
  /** The colour of the logo on the coin. */
  color: string;
};

type Options = {
  groups: SkillGroup[];
  group: number;
  icon: SkillIcon;
  /** The place of the skill in its group. The coin sounds a little higher with each one. */
  skill: number;
  screens: ScreenWords;
  still: boolean;
};

const share = (half: number, aspect: number, size: typeof PROP) =>
  clamp(half * Math.min(aspect, size.widest) * size.share, size.smallest, size.largest);

/** A coin with the logo of a skill, and three things that belong to its group. */
export async function createSkillsView(stage: Stage, options: Options) {
  const { groups, screens } = options;
  let { still } = options;
  const scene = new Scene();
  const camera = createCamera();
  camera.position.z = CAMERA_Z;
  const studio = createStudio(scene, { room: stage.room, ...SHADOW });
  const flash = createFlash(scene, SHADOW_SIZE);
  const floating = createFloatingProps(scene, { screens, onLoad: () => {} });

  let current = { group: options.group, icon: options.icon };
  const propsOf = (group: number) => groups[group]?.props ?? [];
  const [coin] = await Promise.all([loadCoin(), floating.prepare(propsOf(current.group))]);
  scene.add(coin.group);

  let printed: typeof current | null = null;
  const print = () => {
    printed = current;
    coin.show(current.icon, groups[current.group]?.color ?? '');
  };
  print();

  let layout = { slots: slots.wide, propScale: 1 };
  let coinScale = 1;
  let now = 0;
  let arrivedAt: number | null = null;
  let flippedAt: number | null = null;
  let wasTurned = false;
  let pointer: { x: number; y: number } | null = null;

  const showProps = async (group: number) => {
    await floating.prepare(propsOf(group));
    // Something else may have been chosen in the meantime.
    if (group !== current.group || arrivedAt === null) return;
    floating.leave(now);
    floating.enter(propsOf(group), now);
  };

  /** The coin turns half a round and comes back with the newest logo. */
  const flip = () => {
    if (flippedAt === null && printed === current) return 0;
    flippedAt ??= now;
    const age = still ? FLIP : now - flippedAt;
    const isTurned = age >= FLIP / 2;
    if (isTurned && !wasTurned) print();
    wasTurned = isTurned;
    if (age < FLIP) {
      return Math.PI * easeInOut(progress(age, 0, FLIP)) - (isTurned ? Math.PI : 0);
    }
    flippedAt = null;
    wasTurned = false;
    return 0;
  };

  const view: View = {
    scene,
    camera,
    resize(width, height) {
      const aspect = width / height;
      const half = HALF_VIEW * CAMERA_Z;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      layout = {
        slots: aspect < TALL_BELOW ? slots.tall : slots.wide,
        propScale: share(half, aspect, PROP),
      };
      coinScale = share(half, aspect, COIN);
      flash.follow(camera);
    },
    update(dt) {
      now += dt;
      const wanders = { x: Math.sin(now * 0.3) * 0.3, y: Math.cos(now * 0.21) * 0.2 };
      const looksAt = still ? { x: 0, y: 0 } : (pointer ?? wanders);
      floating.update(now, { camera, layout, pointer: looksAt, still });

      const age = arrivedAt === null ? 0 : still ? Infinity : now - arrivedAt;
      const float = still ? 0 : 1;
      const spin = still ? 0 : TAU * (1 - easeInOut(progress(age, 0, FIRST_SPIN)));
      coin.group.visible = age > 0;
      coin.group.position.set(looksAt.x * 0.12, Math.sin(now * 1.1) * 0.08 * float, COIN.z);
      coin.group.scale.setScalar(coinScale * popIn(age));
      coin.group.rotation.set(
        -looksAt.y * 0.35 + Math.sin(now * 0.8) * 0.05 * float,
        looksAt.x * 0.5 + Math.sin(now * 0.6) * 0.18 * float + flip() - spin,
        0,
      );
    },
    dispose() {
      studio.dispose();
      flash.light.dispose();
      coin.dispose();
    },
  };

  return {
    ...view,
    arrive() {
      if (arrivedAt !== null) return;
      arrivedAt = now;
      floating.enter(propsOf(current.group), now + PROPS_AFTER);
      if (!still) playSound('coin', { step: options.skill, special: true });
      // The other groups are ready before anyone asks for them.
      groups.forEach(({ props }) => floating.prepare(props).catch(() => {}));
    },
    show(group: number, icon: SkillIcon, skill: number) {
      const isNewGroup = group !== current.group;
      if (!isNewGroup && icon === current.icon) return;
      current = { group, icon };
      if (arrivedAt !== null && !still) playSound('coin', { step: skill });
      if (isNewGroup) showProps(group).catch(() => {});
    },
    /** `x` and `y` are from -1 to 1. Without them, it looks around by itself. */
    lookAt(point: { x: number; y: number } | null) {
      pointer = point;
    },
    setStill(value: boolean) {
      still = value;
    },
  };
}

export type SkillsView = Awaited<ReturnType<typeof createSkillsView>>;

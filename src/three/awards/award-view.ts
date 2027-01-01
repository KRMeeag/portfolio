import { MeshStandardMaterial, Scene } from 'three';
import { playSound } from '@/lib/sound/sound';
import { loadDisplayFont } from '../lib/fonts';
import { loadModel } from '../lib/load-model';
import { approach, clamp, fall, passes, popIn, TAU } from '../lib/math';
import { repaint } from '../lib/repaint';
import { createSoftShadow } from '../lib/soft-shadow';
import { createLights } from '../lib/studio';
import { createCamera, HALF_VIEW } from '../lib/view';
import { pedestalModel } from '../models';
import type { Stage, View } from '../stage/stage';
import { loadAward, type AwardLook } from './award';
import { takeTurn } from './turns';

const LIGHTS = { shadowSize: 512, reach: 2.5, rim: 0.4 };
const CAMERA = { y: 1.55, looksAt: 0.98, halfHeight: 1.32, halfWidth: 1.3 };
const PEDESTAL_TOP = 0.22;
const PEDESTAL_COLOR = '#fff8ec';
const SHADOW = { width: 0.95, depth: 0.475, color: '#000000', opacity: 0.28 };

/** Turns in radians for each second. */
const TURNING = { onShelf: 0.55, inStory: 0.35 };
const SPIN = 9;
const SLOWER = 2.2;
/** Radians for each pixel that the pointer moves. */
const DRAG = 0.012;
const SWAY = 0.42;
const FALL = { height: 0.5, duration: 0.6 };
const STORY_DELAY = 0.16;
/** Neighbours on the shelf don't move in step. */
const PHASE = 0.9;
/** Seconds after it appears. */
const SOUNDS_AFTER = 0.3;

type AwardOptions = {
  award: AwardLook;
  /** The colour of the pedestal. Cream, unless it stands on something cream. */
  pedestal?: string;
  /** Its place on the shelf. */
  place: number;
  /** In a story, the visitor can turn it. */
  inStory: boolean;
  still: boolean;
};

/** One award on a pedestal. */
export async function createAwardView(stage: Stage, options: AwardOptions) {
  const { place, inStory, pedestal: color = PEDESTAL_COLOR } = options;
  const phase = place * PHASE;
  let { still } = options;
  const scene = new Scene();
  const camera = createCamera();
  const lights = createLights(scene, { room: stage.room, ...LIGHTS });

  // The words on a medal use the page's font.
  await loadDisplayFont();
  const [award, pedestal] = await Promise.all([loadAward(options.award), loadModel(pedestalModel)]);
  const drum = new MeshStandardMaterial({ color, roughness: 0.5 });
  repaint(pedestal, { drum });
  pedestal.traverse((part) => (part.receiveShadow = true));
  const shadow = createSoftShadow(SHADOW);
  shadow.position.y = PEDESTAL_TOP + 0.003;
  scene.add(pedestal, shadow, award.group);

  const { size, height, hasFront = false, stands = false } = award.pose;
  let now = 0;
  let arrivesAt: number | null = null;
  let angle = phase;
  let speed = 0;
  let held: { at: number; angle: number; speed: number } | null = null;

  /** It turns, keeps the swing of a push, and one with a front comes back to it. */
  const turn = (dt: number) => {
    if (held) return angle;
    const turning = inStory ? TURNING.inStory : TURNING.onShelf;
    speed *= Math.exp(-SLOWER * dt);
    angle += ((still ? 0 : turning) + speed) * dt;
    if (!hasFront) return angle;
    const front = Math.round(angle / TAU) * TAU;
    if (Math.abs(speed) < 1.6) angle += (front - angle) * (still ? 1 : approach(2.4, dt));
    return angle + (still ? 0 : Math.sin(now * 0.8 + phase) * SWAY);
  };

  const view: View = {
    scene,
    camera,
    resize(width, height) {
      const aspect = width / height;
      camera.aspect = aspect;
      camera.position.set(
        0,
        CAMERA.y,
        Math.max(CAMERA.halfHeight / HALF_VIEW, CAMERA.halfWidth / (HALF_VIEW * aspect)),
      );
      camera.lookAt(0, CAMERA.looksAt, 0);
      camera.updateProjectionMatrix();
    },
    update(dt) {
      now += dt;
      const age = arrivesAt === null ? 0 : still ? Infinity : now - arrivesAt;
      const share = popIn(age);
      if (!inStory && passes(age, SOUNDS_AFTER, dt)) playSound('trophy', { step: place });
      const bob = still || stands ? 0 : Math.sin(now * 1.5 + phase) * 0.07;
      const drop = age > 0 ? fall(age, FALL.duration) * FALL.height : 0;
      award.group.visible = age > 0;
      award.group.position.y = PEDESTAL_TOP + height + bob + drop;
      award.group.scale.setScalar(size * share);
      award.group.rotation.y = turn(dt);
      if (award.swing) {
        const pushed = Math.abs(speed);
        const swings = still ? 0 : 1;
        award.swing.rotation.set(
          clamp(pushed * 0.03, 0, 0.25) * swings,
          0,
          (Math.sin(now * 1.9) * 0.05 + Math.sin(now * 3.1) * 0.02 * Math.min(1, pushed)) * swings,
        );
      }
      // The higher it floats, the smaller and lighter its shadow.
      const near = (stands ? 1.25 : 1 - bob * 1.6) * Math.min(1, age > 0 ? share : 0);
      shadow.scale.setScalar(Math.max(0.0001, near));
      shadow.material.opacity = SHADOW.opacity * Math.min(1, near);
    },
    dispose() {
      award.dispose();
      drum.dispose();
      shadow.geometry.dispose();
      shadow.material.alphaMap?.dispose();
      shadow.material.dispose();
      lights.dispose();
    },
  };

  return {
    ...view,
    arrive() {
      arrivesAt ??= now + (inStory ? STORY_DELAY : takeTurn());
    },
    leave() {
      if (inStory) arrivesAt = null;
    },
    /** One quick turn, for a visitor who points at it. */
    spin() {
      if (!still) speed += SPIN;
    },
    hold(x: number) {
      held = { at: x, angle, speed: 0 };
    },
    /** `x` is where the pointer is, in pixels. */
    drag(x: number) {
      if (!held) return;
      const wanted = held.angle + (x - held.at) * DRAG;
      held.speed = held.speed * 0.6 + (wanted - angle) * 14;
      angle = wanted;
    },
    release() {
      if (!held) return;
      speed = still ? 0 : clamp(held.speed, -SPIN, SPIN);
      held = null;
    },
    setStill(value: boolean) {
      still = value;
    },
  };
}

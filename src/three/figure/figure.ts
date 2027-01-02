import {
  Group,
  Quaternion,
  Raycaster,
  Vector2,
  Vector3,
  type Object3D,
  type PerspectiveCamera,
} from 'three';
import { playSound } from '@/lib/sound/sound';
import { TAU } from '../lib/math';
import { createBlink } from './blink';
import { createCostumeChange } from './costume-change';
import { createFlinch } from './flinch';
import { createGaze } from './gaze';
import { createIdle } from './idle';
import { loadFigure, type Look } from './load-figure';
import { CHEST_Y, FEET_Y, HIP_Y } from './measures';
import { createCalm, type Movement } from './movement';
import { createPopLines } from './pop-lines';
import { createPress } from './press';
import { createSpeechBubble, type BubblePlace } from './speech-bubble';
import { createWave } from './wave';

const POP_TIME = 1.6;
const POP_LINES_Z = -1.5;
const SETTLED_AFTER = 0.5;
const CALM_IDLE = { every: 4.5, hop: 1 };

type Place = {
  /** Where the middle of the head is. */
  x: number;
  y: number;
  scale: number;
  /** Turns the mini-me towards the camera when it stands to one side. */
  yaw: number;
  bubble: BubblePlace;
  /** How far the lines of the entrance reach. Less than 1 keeps them inside a small picture. */
  lines?: number;
};

type FigureOptions = {
  look: Look;
  still: boolean;
  /** Small movements while nothing happens. Leave out for a scene that is busy already. */
  idle?: Partial<typeof CALM_IDLE>;
  /** Runs for the body and for each outfit when it is loaded. */
  onDress?: (part: Object3D) => void;
};

/** A spring that starts at nothing, goes past full size and settles there. */
const pop = (age: number) =>
  age <= 0 ? 0 : 1 - Math.exp(-8.6 * age) * Math.cos((age * TAU) / 0.44);

/** The mini-me: it looks around, blinks, waves, changes clothes and reacts to a click. */
export async function createFigure({ look, still, idle, onDress }: FigureOptions) {
  const space = new Group();
  const press = createPress(space);
  const rig = await loadFigure(look, [press.patch], onDress);
  space.add(rig.root);

  const bubble = createSpeechBubble();
  const popLines = createPopLines();
  const group = new Group();
  group.add(space, bubble.sprite, popLines.group, press.group);

  const idleSettings = { ...CALM_IDLE, ...idle };
  const gaze = createGaze(rig.headCentre);
  const blink = createBlink();
  const flinch = createFlinch();
  const wave = createWave(bubble);
  let movement = createCalm();
  const change = createCostumeChange(idleSettings.hop);
  const rest = createIdle(idleSettings);

  const raycaster = new Raycaster();
  const head = new Vector3();
  const hip = new Vector3();
  const lean = new Quaternion();
  let place: Place = { x: 0, y: 0, scale: 1, yaw: 0, bubble: { x: 0.74, y: 0.5, width: 1.3 } };
  let now = 0;
  /** When it popped in. Null while it is hidden. */
  let arrivedAt: number | null = null;
  space.visible = false;

  const intersect = (x: number, y: number, camera: PerspectiveCamera) => {
    raycaster.setFromCamera(new Vector2(x, y), camera);
    return raycaster.intersectObject(space, true)[0]?.point;
  };

  return {
    group,
    rig,
    prepare: rig.prepare,
    isReady: rig.isReady,
    /** How high above the ground it is. */
    lift: 0,
    bubble,
    get now() {
      return now;
    },
    get isHere() {
      return arrivedAt !== null;
    },
    setStill(value: boolean) {
      still = value;
    },
    setPlace(next: Place) {
      place = next;
    },
    /** What can take over the arms and the head. */
    setMovement(next: Movement) {
      movement = next;
    },
    /** Pops in from nothing. */
    arrive() {
      arrivedAt = now;
      playSound('me');
      if (!still) flinch.startArrival(now);
    },
    leave() {
      arrivedAt = null;
      wave.stop();
      change.cancel();
      press.clear();
      bubble.clear();
      popLines.group.visible = false;
      space.visible = false;
    },
    wear: rig.wear,
    /** Jumps and turns into another outfit. `onSwap` runs when the clothes change. */
    changeInto(next: Look, onSwap: () => void) {
      wave.stop();
      change.start(now, () => {
        rig.wear(next);
        onSwap();
      });
    },
    wave(word: string, delay = 0) {
      wave.start(word, now + delay);
    },
    lookAt(x: number, y: number) {
      gaze.lookAt(x, y, now);
    },
    lookAway: gaze.lookAway,
    isAt(x: number, y: number, camera: PerspectiveCamera) {
      return arrivedAt !== null && intersect(x, y, camera) !== undefined;
    },
    /** A click at (`x`, `y`) of the picture, both from -1 to 1. */
    press(x: number, y: number, camera: PerspectiveCamera) {
      const point = intersect(x, y, camera);
      const hasSettled = arrivedAt !== null && now - arrivedAt > SETTLED_AFTER;
      if (point && arrivedAt !== null) playSound('boop');
      if (point && hasSettled && !change.isChanging && !still) press.start(point, now);
      flinch.start(point ? space.worldToLocal(point.clone()) : null, now, still);
      rest.stop();
    },
    update(dt: number, camera: PerspectiveCamera) {
      now += dt;
      const { springs } = flinch;
      movement.update(dt, still);
      const { head: pull, isActive } = movement;
      if (isActive) {
        wave.stop();
        rest.stop();
      }
      gaze.update(now, dt, camera, place.yaw, pull.weight, still);
      flinch.update(now, dt, still);
      wave.update(now, dt, still);
      const isBusy = wave.isWaving || change.isChanging || isActive;
      const isFree = !still && !isBusy && arrivedAt !== null;
      if (idle) rest.update(now, isFree);

      // The body leans from the hips, not from the top of the head.
      const sway =
        idle && !still ? Math.sin(now * 0.8) * 0.022 + Math.sin(now * 0.37 + 1) * 0.01 : 0;
      rig.body.rotation.set(
        springs.back.value,
        gaze.yaw * 0.2,
        0.035 * wave.greet + springs.lean.value + sway + 0.03 * rest.tilt,
      );
      lean.setFromEuler(rig.body.rotation);
      hip.set(0, HIP_Y, 0).applyQuaternion(lean);
      rig.body.position.set(-hip.x, HIP_Y - hip.y, -hip.z);
      rig.body.scale.y = still ? 1 : 1 + Math.sin(now * 1.7) * 0.005;

      rig.head.rotation.set(
        -gaze.pitch * 0.42 -
          0.06 * wave.greet +
          0.08 * wave.nod -
          0.04 * Math.abs(rest.tilt) +
          springs.nod.value +
          pull.x * pull.weight,
        gaze.yaw * 0.5 + springs.turn.value + pull.y * pull.weight,
        -gaze.yaw * 0.05 - 0.2 * wave.greet + 0.17 * rest.tilt + pull.tilt * pull.weight,
      );
      rig.eyes.rotation.set(-gaze.pitch * 0.05 + 0.3 * pull.x * pull.weight, gaze.yaw * 0.07, 0);
      const { eyes } = flinch;
      const open =
        (still ? 1 : blink(now)) * eyes.open * eyes.size * (1 - 0.3 * pull.x * pull.weight);
      for (const eye of rig.eyelids) {
        eye.scale.set(eyes.size, open, eyes.size);
        eye.rotation.z = -Math.sign(eye.position.x) * 0.3 * eyes.wince;
      }
      rig.brow.position.y = 0.007 * wave.greet + 0.012 * eyes.wince + 0.006 * Math.abs(rest.tilt);

      wave.pose(rig, springs.arm.value);
      movement.pose();
      const shapes = { wave: wave.open * (1 - movement.open), show: movement.open };
      for (const { morphTargetDictionary: names, morphTargetInfluences: amounts } of rig.hands) {
        for (const [name, amount] of Object.entries(shapes)) {
          const shape = names?.[name];
          if (shape !== undefined && amounts) amounts[shape] = amount;
        }
      }

      const body = change.update(now, still);
      const lift = body.lift + rest.lift;
      const height = body.height * (1 - rest.squash);
      const width = body.width * (1 + 0.6 * rest.squash);
      this.lift = lift;

      // The entrance. The width runs a little behind the height, so it stretches, then squashes.
      const age = arrivedAt === null ? -1 : now - arrivedAt;
      const pops = !still && age >= 0 && age < POP_TIME;
      const tall = pops ? Math.max(1e-4, pop(age)) : 1;
      const wide = pops ? Math.max(1e-4, pop(age * (age > 0.7 ? 1 : 0.84))) : 1;
      const { scale } = place;
      space.visible = arrivedAt !== null;
      space.position.set(
        place.x,
        place.y + lift + FEET_Y * scale * (1 - height) + CHEST_Y * scale * (1 - tall),
        0,
      );
      space.scale.set(width * scale * wide, height * scale * tall, width * scale * wide);
      space.rotation.y =
        body.spin + place.yaw - (pops ? 0.85 * Math.exp(-7 * age) * Math.cos(age * 9) : 0);
      space.rotation.z = pops ? 0.17 * Math.exp(-5.2 * age) * Math.sin(age * 15) : 0;

      popLines.group.position.set(place.x, place.y + CHEST_Y * scale, POP_LINES_Z);
      popLines.update(still ? -1 : age, scale * (place.lines ?? 1));
      press.update(now, camera, scale);
      rig.headCentre.getWorldPosition(head);
      head.y -= lift;
      bubble.update(now, head, scale, place.bubble, still);
    },
    dispose() {
      rig.dispose();
      press.dispose();
      popLines.dispose();
      bubble.dispose();
    },
  };
}

export type Figure = Awaited<ReturnType<typeof createFigure>>;

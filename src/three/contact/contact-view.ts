import { Scene } from 'three';
import type { ContactWay } from '@/lib/content/options';
import { logoPaths } from '@/lib/logo-paths';
import { createFigure } from '../figure/figure';
import { placeInFrame } from '../figure/frame';
import { shapePatches, type Look } from '../figure/load-figure';
import { loadDisplayFont } from '../lib/fonts';
import { createShadowSplit } from '../lib/shadow-split';
import { createFlash, createStudio } from '../lib/studio';
import { createCamera } from '../lib/view';
import type { Stage, View } from '../stage/stage';
import { createActor } from './actor';
import { createIconBubble, type BubbleIcon } from './icon-bubble';
import { contactLayout, WIDE } from './layout';
import { createLinks, type ContactLink } from './links';

const CAMERA_Z = 12;
const SHADOW_SIZE = 1024;
const SHADOW_COLOR = '#6b4300';
/** Seconds after the mini-me pops in. */
const HELLO_AFTER = 0.9;
const IDLE = { every: 7 };

/** What is in the speech bubble. The colours are the ones people know the logos by. */
const icons: Record<ContactWay, Omit<BubbleIcon, 'reach'>> = {
  email: { path: logoPaths.envelope, color: '#c23a22', isWriting: true },
  linkedin: { path: logoPaths.linkedin, color: '#0a66c2' },
  github: { path: logoPaths.github, color: '#1b1a17' },
};

type Options = {
  look: Look;
  says: string;
  links: ContactLink[];
  /** Whether the mini-me stands beside the text, and not above it. */
  isBeside: boolean;
  still: boolean;
};

/** The mini-me with the ways to get in touch around it. It acts out the one you point at. */
export async function createContactView(stage: Stage, options: Options) {
  const { look, says } = options;
  let { still, isBeside } = options;
  const scene = new Scene();
  const camera = createCamera();
  camera.position.z = CAMERA_Z;
  const studio = createStudio(scene, {
    room: stage.room,
    shadowColor: SHADOW_COLOR,
    shadowSize: SHADOW_SIZE,
  });
  const flash = createFlash(scene, SHADOW_SIZE);
  const shadows = createShadowSplit(flash.light);

  const [figure, links] = await Promise.all([
    createFigure({
      look,
      still,
      idle: IDLE,
      onDress: (part) => shadows.assign(part, 'figure', shapePatches),
    }),
    createLinks(options.links, (link) => shadows.assign(link, 'prop')),
    loadDisplayFont(),
  ]);
  const actor = await createActor(figure.rig, (device) => shadows.assign(device, 'figure'));
  figure.setMovement(actor.movement);
  const bubble = createIconBubble();
  scene.add(figure.group, links.group, bubble.sprite);

  let width = 1;
  let layout = contactLayout(isBeside, false);
  let scale = 1;
  let playing: ContactWay | null = null;
  let arrivedAt: number | null = null;
  let icon: BubbleIcon | null = null;

  const arrange = () => {
    layout = contactLayout(isBeside, width >= WIDE);
    const place = placeInFrame(layout.frame, camera);
    scale = place.scale;
    figure.setPlace({ ...place, bubble: layout.bubble });
  };

  const view: View = {
    scene,
    camera,
    resize(wide, high) {
      width = wide;
      camera.aspect = wide / high;
      camera.updateProjectionMatrix();
      flash.follow(camera);
      arrange();
    },
    update(dt) {
      studio.update(dt);
      figure.update(dt, camera);
      const { now } = figure;
      const age = arrivedAt === null ? -1 : now - arrivedAt;
      links.update(dt, { camera, layout: layout.links, scale, raised: playing, age, now, still });
      if (!icon) return;
      const place = { tip: actor.tip(), scale, width: layout.icon.width, size: actor.speech };
      bubble.update(icon, place, now, still);
    },
    dispose() {
      figure.dispose();
      links.dispose();
      bubble.dispose();
      shadows.dispose();
      flash.light.dispose();
      studio.dispose();
    },
  };

  return {
    ...view,
    arrive() {
      if (arrivedAt !== null) return;
      arrivedAt = figure.now;
      figure.arrive();
      if (!still) figure.wave(says, HELLO_AFTER);
    },
    /** Acts out a way to get in touch, until `null` ends it. */
    play(way: ContactWay | null) {
      playing = way;
      actor.play(way);
      if (way) icon = { ...icons[way], reach: layout.icon.reach[way] };
    },
    /** Points are from -1 to 1, with (0, 0) in the middle of the picture. */
    wayAt: (x: number, y: number) => links.wayAt(camera, x, y),
    isOnFigure: (x: number, y: number) => figure.isAt(x, y, camera),
    press: (x: number, y: number) => figure.press(x, y, camera),
    pointAt: figure.lookAt,
    setBeside(value: boolean) {
      isBeside = value;
      arrange();
    },
    setStill(value: boolean) {
      still = value;
      figure.setStill(value);
    },
  };
}

export type ContactView = Awaited<ReturnType<typeof createContactView>>;

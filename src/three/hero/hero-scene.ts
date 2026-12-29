import { Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from 'three';
import { watchVisibility } from '@/lib/watch-visibility';
import { createFigure } from '../figure/figure';
import { shapePatches, type Look } from '../figure/load-figure';
import { FEET_Y } from '../figure/measures';
import { createCanvasTexture } from '../lib/canvas-texture';
import { loadDisplayFont } from '../lib/fonts';
import { clamp } from '../lib/math';
import { createRenderer, createRoomLight } from '../lib/renderer';
import { createShadowSplit } from '../lib/shadow-split';
import { createFlash, createStudio } from '../lib/studio';
import { createCamera, pointInView, WALL_Z } from '../lib/view';
import type { PropName } from '../models';
import type { ScreenWords } from '../props/motion';
import { createFloatingProps } from '../props/floating-props';
import { heroLayout } from './layout';

const SHADOW_SIZE = 2048;
const MAX_PIXEL_RATIO = 2;
const LONGEST_STEP = 0.05;
const FLOOR_DEPTH = 14;
const CONTACT = { width: 2.3, depth: 1.2, opacity: 0.5 };
/** Seconds after the mini-me arrives, or after the clothes change. */
const PROPS_AFTER = { arrival: 0.42, change: 0.12 };
const HELLO_AFTER = { arrival: 0.95, change: 0.45 };

export type HeroTrait = Look & {
  props: PropName[];
  shadow: string;
  /** What the mini-me says while it waves. Leave out for no wave. */
  says?: string;
};

/** The soft dark spot under the feet. */
function createContactShadow(color: string) {
  const { texture, redraw } = createCanvasTexture<[]>(128, 128, (context, width, height) => {
    const middle = width / 2;
    const fade = context.createRadialGradient(middle, middle, 0, middle, middle, middle);
    fade.addColorStop(0, '#ffffff');
    fade.addColorStop(0.55, '#737373');
    fade.addColorStop(1, '#000000');
    context.fillStyle = fade;
    context.fillRect(0, 0, width, height);
  });
  redraw();
  const material = new MeshBasicMaterial({
    color,
    alphaMap: texture,
    transparent: true,
    opacity: CONTACT.opacity,
    depthWrite: false,
  });
  const spot = new Mesh(new PlaneGeometry(CONTACT.width, CONTACT.depth), material);
  spot.rotation.x = -Math.PI / 2;
  return spot;
}

type HeroOptions = { traits: HeroTrait[]; screens: ScreenWords; still: boolean };

/**
 * The hero's 3D: the mini-me on a paper backdrop with four things floating around it. The page
 * decides which trait shows and when. It fills the container. Returns null when the browser can't draw 3D.
 */
export async function createHeroScene(container: HTMLElement, options: HeroOptions) {
  const { traits, screens } = options;
  let { still } = options;
  const first = traits[0];
  // Its own canvas: one that has been shut down can't draw again.
  const canvas = document.createElement('canvas');
  const renderer = createRenderer(canvas);
  if (!renderer || !first) return null;
  canvas.style.cssText = 'display: block; width: 100%; height: 100%';
  container.append(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));

  const scene = new Scene();
  const camera = createCamera();
  const room = createRoomLight(renderer);
  const studio = createStudio(scene, {
    room: room.texture,
    shadowColor: first.shadow,
    shadowSize: SHADOW_SIZE,
  });
  const flash = createFlash(scene, SHADOW_SIZE);
  const shadows = createShadowSplit(flash.light);

  const floor = new Mesh(new PlaneGeometry(80, FLOOR_DEPTH), studio.paper);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = WALL_Z + FLOOR_DEPTH / 2;
  floor.receiveShadow = true;
  const contact = createContactShadow(first.shadow);
  scene.add(floor, contact);

  const [figure] = await Promise.all([
    createFigure({
      look: first,
      still,
      onDress: (part) => shadows.assign(part, 'figure', shapePatches),
    }),
    loadDisplayFont(),
  ]);
  scene.add(figure.group);
  const props = createFloatingProps(scene, {
    screens,
    onLoad: (prop) => shadows.assign(prop, 'prop'),
  });

  let current = 0;
  let layout = heroLayout(1);
  let pointer: { x: number; y: number } | null = null;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    layout = heroLayout(camera.aspect);
    camera.position.z = layout.cameraZ;
    camera.updateProjectionMatrix();
    flash.follow(camera);
    const head = pointInView(camera, 0, layout.headY, 0);
    const ground = head.y + FEET_Y * layout.figureScale;
    figure.setPlace({
      x: head.x,
      y: head.y,
      scale: layout.figureScale,
      yaw: 0,
      bubble: layout.bubble,
    });
    floor.position.y = ground - 0.005;
    contact.position.set(head.x, ground + 0.004, 0.05);
  };

  const update = (dt: number) => {
    studio.update(dt);
    figure.update(dt, camera);
    const { now, lift } = figure;
    contact.visible = figure.isHere;
    contact.scale.setScalar(layout.figureScale * (1 - Math.min(0.45, lift * 0.7)));
    contact.material.opacity = CONTACT.opacity * (1 - Math.min(0.6, lift * 0.9));
    contact.material.color.copy(studio.paper.color);
    props.update(now, {
      camera,
      layout,
      still,
      bubble: figure.bubble.size,
      pointer: pointer ?? { x: Math.sin(now * 0.3) * 0.3, y: Math.cos(now * 0.21) * 0.2 },
    });
  };

  let isPaused = false;
  let isOnScreen = true;
  let last = performance.now();
  const frame = (time: number) => {
    const dt = clamp((time - last) / 1000, 0, LONGEST_STEP);
    last = time;
    if (isPaused || !isOnScreen) return;
    update(dt);
    renderer.render(scene, camera);
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const stopWatching = watchVisibility(canvas, ({ isIntersecting }) => {
    isOnScreen = isIntersecting;
  });
  resize();
  // Prepares the shaders now, so the entrance doesn't stutter.
  await renderer.compileAsync(scene, camera);
  renderer.setAnimationLoop(frame);

  const traitAt = (index: number) => traits[index] ?? first;
  const greet = (trait: HeroTrait, delay: number) => {
    if (trait.says) figure.wave(trait.says, still ? 0.1 : delay);
  };

  return {
    /** Loads what a trait needs. Until then `isReady` is false and it can't be shown. */
    async prepare(index: number) {
      const trait = traitAt(index);
      await Promise.all([figure.prepare(trait), props.prepare(trait.props)]);
    },
    isReady(index: number) {
      const trait = traitAt(index);
      return figure.isReady(trait) && props.isReady(trait.props);
    },
    /** The mini-me pops in, already dressed for a trait. */
    arrive(index = current) {
      current = index;
      const trait = traitAt(index);
      props.clear();
      figure.wear(trait);
      studio.setShadowColor(trait.shadow);
      figure.arrive();
      props.enter(trait.props, figure.now + (still ? 0 : PROPS_AFTER.arrival));
      greet(trait, HELLO_AFTER.arrival);
    },
    leave() {
      figure.leave();
      props.clear();
    },
    show(index: number) {
      if (index === current) return;
      current = index;
      const trait = traitAt(index);
      props.leave(figure.now);
      figure.changeInto(trait, () => {
        studio.setShadowColor(trait.shadow);
        props.enter(trait.props, figure.now + (still ? 0 : PROPS_AFTER.change));
        greet(trait, HELLO_AFTER.change);
      });
    },
    /** Points are from -1 to 1, with (0, 0) in the middle of the picture. */
    pointAt(x: number, y: number) {
      pointer = { x, y };
      figure.lookAt(x, y);
    },
    pointAway() {
      pointer = null;
      figure.lookAway();
    },
    isOnFigure: (x: number, y: number) => figure.isAt(x, y, camera),
    press: (x: number, y: number) => figure.press(x, y, camera),
    pause(value: boolean) {
      isPaused = value;
    },
    setStill(value: boolean) {
      still = value;
      figure.setStill(value);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      sizes.disconnect();
      stopWatching();
      figure.dispose();
      shadows.dispose();
      studio.dispose();
      room.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export type HeroScene = NonNullable<Awaited<ReturnType<typeof createHeroScene>>>;

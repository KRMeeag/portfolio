import { Scene } from 'three';
import { createFigure } from '../figure/figure';
import type { GestureName } from '../figure/gesture';
import type { Look } from '../figure/load-figure';
import { CUT_Y, HAIR_TOP_Y } from '../figure/measures';
import { createSleeveShadow } from '../figure/sleeve-shadow';
import { createStudio } from '../lib/studio';
import { createCamera, HALF_VIEW } from '../lib/view';
import type { Stage, View } from './stage';

const CAMERA_Z = 12;
const SHADOW_SIZE = 1024;
/** How far the lines of the entrance reach, in sizes of the mini-me. */
const LINES_REACH = 3.5;
const LINES_ROOM = 1.35;
const LINES_SIZE = 1.1;

/** Where the top of the hair and the hips go, from 1 at the top of the picture to -1. */
export type Frame = { top: number; bottom: number; x?: number };

export type FigureViewOptions = {
  look: Look;
  frame: Frame;
  still: boolean;
  /** The colour of the shadow on the wall behind it. Leave out for no wall. */
  shadow?: string;
  /** Seconds between small movements, and how high the hop is. */
  idle?: { every?: number; hop?: number };
};

/** The mini-me by itself, cropped by the page. */
export async function createFigureView(stage: Stage, options: FigureViewOptions) {
  const { shadow, idle = {} } = options;
  let { frame, still, look } = options;
  const scene = new Scene();
  const camera = createCamera();
  camera.position.z = CAMERA_Z;
  const studio = createStudio(scene, {
    room: stage.room,
    shadowColor: shadow ?? '#000000',
    shadowSize: SHADOW_SIZE,
  });
  studio.wall.visible = Boolean(shadow);

  const sleeves = createSleeveShadow();
  const figure = await createFigure({ look, still, idle, onDress: sleeves.assign });
  scene.add(figure.group);

  const place = () => {
    const half = HALF_VIEW * CAMERA_Z;
    const scale = (half * (frame.top - frame.bottom)) / (HAIR_TOP_Y - CUT_Y);
    const x = (frame.x ?? 0) * half * camera.aspect;
    const room = Math.min(half * camera.aspect - Math.abs(x), half * LINES_ROOM);
    figure.setPlace({
      x,
      y: frame.top * half - HAIR_TOP_Y * scale,
      scale,
      yaw: Math.atan2(-x, CAMERA_Z),
      bubble: { x: 0.74, y: 0.5, width: 1.3 },
      lines: Math.min(1, room / (LINES_REACH * scale)) * LINES_SIZE,
    });
  };

  const view: View = {
    scene,
    camera,
    resize(width, height) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      place();
    },
    update(dt) {
      studio.update(dt);
      figure.update(dt, camera);
    },
    dispose() {
      figure.dispose();
      sleeves.dispose();
      studio.dispose();
    },
  };

  return {
    ...view,
    arrive: figure.arrive,
    leave: figure.leave,
    /** Changes clothes with a jump and a turn, or at once when nobody can see it. */
    async wear(next: Look, atOnce: boolean) {
      if (next.outfit === look.outfit && next.eyewear === look.eyewear) return;
      look = next;
      await figure.prepare(next);
      if (look !== next) return;
      if (atOnce || !figure.isHere) figure.wear(next);
      else figure.changeInto(next, () => {});
    },
    present: (gesture: GestureName | null) => figure.present(gesture),
    /** Points are from -1 to 1, with (0, 0) in the middle of the picture. */
    pointAt: figure.lookAt,
    isOnFigure: (x: number, y: number) => figure.isAt(x, y, camera),
    press: (x: number, y: number) => figure.press(x, y, camera),
    setFrame(next: Frame) {
      frame = next;
      place();
    },
    setStill(value: boolean) {
      still = value;
      figure.setStill(value);
    },
  };
}

export type FigureView = Awaited<ReturnType<typeof createFigureView>>;

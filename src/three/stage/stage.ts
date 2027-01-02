import type { PerspectiveCamera, Scene } from 'three';
import { isCovered } from '@/lib/dialogs';
import { clamp } from '../lib/math';
import { createRenderer, createRoomLight } from '../lib/renderer';
import { createWarmUp, type Urgency } from '../lib/warm-up';

const MAX_PIXEL_RATIO = 1.6;
const LONGEST_STEP = 0.05;
/** Views start drawing a little before they scroll onto the screen. */
const HEAD_START = '160px 0px';

export type View = {
  scene: Scene;
  camera: PerspectiveCamera;
  resize: (width: number, height: number) => void;
  /** Moves everything forward by `dt` seconds. */
  update: (dt: number) => void;
  dispose: () => void;
};

type Placed = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  view: View;
  width: number;
  height: number;
};

/**
 * One renderer for all the 3D below the hero. Browsers allow only a few, so it draws each view in
 * turn and copies the picture to the view's own canvas. Views that nobody can see are skipped.
 * Returns null when the browser can't draw 3D.
 */
export function createStage() {
  const buffer = document.createElement('canvas');
  const renderer = createRenderer(buffer);
  if (!renderer) return null;
  const room = createRoomLight(renderer).texture;
  const warmUp = createWarmUp(renderer);

  const placed = new Map<Element, Placed>();
  const near = new Set<Placed>();
  let last = performance.now();

  const draw = (each: Placed, dt: number) => {
    const { canvas, context, view } = each;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    const wide = Math.round(width * ratio);
    const high = Math.round(height * ratio);
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
    }
    if (each.width !== width || each.height !== height) {
      each.width = width;
      each.height = height;
      view.resize(width, height);
    }
    view.update(dt);
    if (wide > buffer.width || high > buffer.height) {
      renderer.setSize(Math.max(wide, buffer.width), Math.max(high, buffer.height), false);
    }
    renderer.setViewport(0, 0, wide, high);
    renderer.setScissor(0, 0, wide, high);
    renderer.setScissorTest(true);
    renderer.render(view.scene, view.camera);
    context.clearRect(0, 0, wide, high);
    context.drawImage(buffer, 0, buffer.height - high, wide, high, 0, 0, wide, high);
  };

  const frame = (time: number) => {
    const dt = clamp((time - last) / 1000, 0, LONGEST_STEP);
    last = time;
    warmUp.step();
    for (const each of near) if (!isCovered(each.canvas)) draw(each, dt);
  };

  const schedule = () => void renderer.setAnimationLoop(near.size || warmUp.isBusy ? frame : null);

  const visibility = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const each = placed.get(target);
        if (each) near[isIntersecting ? 'add' : 'delete'](each);
      }
      schedule();
    },
    { rootMargin: HEAD_START },
  );

  return {
    /** The light that every scene reflects. */
    room,
    /** Gets everything in a view ready to draw, so that nothing stutters when it shows. */
    async prepare({ scene, camera }: Pick<View, 'scene' | 'camera'>, urgency: Urgency = 'awaited') {
      const isReady = warmUp.prepare(scene, camera, urgency);
      schedule();
      await isReady.finally(schedule);
    },
    /** Shows a view in a canvas. Returns a function that takes it away again. */
    add(canvas: HTMLCanvasElement, view: View) {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('This canvas is already used for something else');
      placed.set(canvas, { canvas, context, view, width: 0, height: 0 });
      visibility.observe(canvas);
      return () => {
        const each = placed.get(canvas);
        if (each) near.delete(each);
        placed.delete(canvas);
        visibility.unobserve(canvas);
        view.dispose();
      };
    },
  };
}

export type Stage = NonNullable<ReturnType<typeof createStage>>;

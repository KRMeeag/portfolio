import {
  Light,
  Mesh,
  Sprite,
  Texture,
  Vector4,
  type Camera,
  type Object3D,
  type Scene,
  type WebGLRenderer,
} from 'three';
import { shareShaders } from './share-shaders';

/** How much of each frame the preparation may take. */
const SHARE = {
  /** Nobody waits for it, and something else is moving. */
  background: 0.25,
  /** The page shows an outline of it. */
  awaited: 0.5,
  /** There is nothing else to draw. */
  alone: 1,
};
export type Urgency = keyof typeof SHARE;

/** Milliseconds from one frame to the next. Anything longer was a break and not a frame. */
const FRAME = { shortest: 16, longest: 400 };
/** Pictures are copied after the frame, when the clock here can't see it. So it is estimated. */
const BYTES_PER_MILLISECOND = 256 * 1024;
/** Shadow maps are big, so a few parts go together. */
const SHADOWS_AT_ONCE = 16;
/** A layer with nothing on it, where parts can be drawn without the rest of the scene. */
const LAYER = 31;

type Part = Mesh | Sprite;

const isPart = (object: Object3D): object is Part =>
  object instanceof Mesh || object instanceof Sprite;

function pictureBytes({ material }: Part) {
  let bytes = 0;
  for (const value of [material].flat().flatMap((each) => Object.values(each))) {
    if (!(value instanceof Texture) || !value.image) continue;
    const { width = 0, height = 0 } = value.image as { width?: number; height?: number };
    bytes += width * height * 4;
  }
  return bytes;
}

/** Draws parts by themselves, hidden or not, in a picture of one pixel. */
function drawUnseen(renderer: WebGLRenderer, scene: Scene, camera: Camera, parts: Part[]) {
  const hidden = new Set<Object3D>();
  const culled = parts.filter((part) => part.frustumCulled);
  for (const part of parts) {
    part.layers.enable(LAYER);
    part.frustumCulled = false;
    for (let object: Object3D | null = part; object; object = object.parent) {
      if (!object.visible) hidden.add(object);
      object.visible = true;
    }
  }
  const { mask } = camera.layers;
  const viewport = renderer.getViewport(new Vector4());
  camera.layers.set(LAYER);
  renderer.setViewport(0, 0, 1, 1);

  renderer.render(scene, camera);

  renderer.setViewport(viewport);
  camera.layers.mask = mask;
  for (const object of hidden) object.visible = false;
  for (const part of culled) part.frustumCulled = true;
  for (const part of parts) part.layers.disable(LAYER);
}

/**
 * Gets a scene ready for the graphics chip before anyone sees it. The first time something is
 * drawn, its shaders are built and its shapes and pictures are copied to the chip. All of that in
 * one frame is a stutter, in the middle of the animation that shows it. So everything is drawn once
 * before, out of sight and a little in each frame.
 */
export function createWarmUp(renderer: WebGLRenderer) {
  type Job = {
    share: number;
    steps: Generator<void>;
    finish: () => void;
    fail: (reason: unknown) => void;
  };
  const jobs: Job[] = [];
  const warm = new WeakSet<Part>();
  let lastFrame = 0;
  /** When this frame has done its share. */
  let deadline = 0;
  const isOver = () => performance.now() > deadline;

  function* warmUp(scene: Scene, camera: Camera): Generator<void> {
    const cold: Part[] = [];
    scene.traverse((object) => {
      if (object instanceof Light) object.layers.enable(LAYER);
      else if (isPart(object) && !warm.has(object)) cold.push(object);
    });
    cold.forEach(shareShaders);

    // The browser builds shaders beside its other work, as long as nothing needs them yet.
    let building = 0;
    for (const part of cold) {
      building += 1;
      void renderer.compileAsync(part, camera, scene).then(() => (building -= 1));
      if (isOver()) yield;
    }
    while (building) yield;

    for (const part of cold) {
      renderer.shadowMap.autoUpdate = false;
      drawUnseen(renderer, scene, camera, [part]);
      renderer.shadowMap.autoUpdate = true;
      deadline -= pictureBytes(part) / BYTES_PER_MILLISECOND;
      if (isOver()) yield;
    }
    const casters = cold.filter((part) => part.castShadow);
    while (casters.length) {
      drawUnseen(renderer, scene, camera, casters.splice(0, SHADOWS_AT_ONCE));
      if (isOver()) yield;
    }
    for (const part of cold) warm.add(part);
  }

  return {
    get isBusy() {
      return jobs.length > 0;
    },
    /** Resolves when everything in the scene is ready. What was ready before costs nothing. */
    prepare: (scene: Scene, camera: Camera, urgency: Urgency) =>
      new Promise<void>((finish, fail) => {
        jobs.push({ share: SHARE[urgency], steps: warmUp(scene, camera), finish, fail });
        // What someone waits for goes first, also when something else was half done.
        jobs.sort((one, other) => other.share - one.share);
      }),
    /**
     * Call this once in each frame, before the real picture is drawn: it leaves the canvas empty.
     * Says whether it did something.
     */
    step() {
      const [job] = jobs;
      const now = performance.now();
      const sinceLast = now - lastFrame;
      lastFrame = now;
      if (!job) return false;
      const frame =
        sinceLast > FRAME.longest ? FRAME.shortest : Math.max(FRAME.shortest, sinceLast);
      deadline = now + job.share * frame;
      try {
        if (!job.steps.next().done) return true;
        job.finish();
      } catch (reason) {
        job.fail(reason);
      }
      jobs.shift();
      return true;
    },
  };
}

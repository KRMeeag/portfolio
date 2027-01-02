import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector4,
  type WebGLRenderer,
} from 'three';
import { describe, expect, it, vi } from 'vitest';
import { shareShaders } from '@/three/lib/share-shaders';
import { createWarmUp } from '@/three/lib/warm-up';

/** Stands in for the browser's 3D. It notes what it was asked to draw. */
function fakeRenderer() {
  const drawn: { parts: Mesh[]; withShadows: boolean }[] = [];
  const shadowMap = { autoUpdate: true };
  const viewport = new Vector4(0, 0, 300, 150);
  const renderer = {
    shadowMap,
    compileAsync: vi.fn(() => Promise.resolve()),
    getViewport: (target: Vector4) => target.copy(viewport),
    setViewport: (x: number | Vector4, y?: number, width?: number, height?: number) =>
      x instanceof Vector4 ? viewport.copy(x) : viewport.set(x, y ?? 0, width ?? 0, height ?? 0),
    render: vi.fn((scene: Scene, camera: PerspectiveCamera) => {
      const parts: Mesh[] = [];
      scene.traverseVisible((part) => {
        if (part instanceof Mesh && part.layers.test(camera.layers)) parts.push(part);
      });
      drawn.push({ parts, withShadows: shadowMap.autoUpdate });
    }),
  };
  return { renderer: renderer as unknown as WebGLRenderer, calls: renderer, drawn, viewport };
}

function sceneWith(count: number) {
  const scene = new Scene();
  const hidden = new Group();
  hidden.visible = false;
  scene.add(hidden);
  const parts = Array.from({ length: count }, () => {
    const part = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    part.castShadow = true;
    hidden.add(part);
    return part;
  });
  return { scene, hidden, parts, camera: new PerspectiveCamera() };
}

async function finish(warmUp: ReturnType<typeof createWarmUp>) {
  for (let frame = 0; warmUp.isBusy && frame < 500; frame += 1) {
    warmUp.step();
    await Promise.resolve();
  }
}

describe('getting a scene ready to draw', () => {
  it('draws every part once out of sight, and once more for its shadow', async () => {
    const { renderer, drawn } = fakeRenderer();
    const { scene, camera, parts } = sceneWith(20);
    const warmUp = createWarmUp(renderer);
    const isReady = warmUp.prepare(scene, camera, 'awaited');
    await finish(warmUp);
    await isReady;
    for (const withShadows of [false, true]) {
      const seen = drawn.filter((each) => each.withShadows === withShadows);
      expect(new Set(seen.flatMap((each) => each.parts))).toEqual(new Set(parts));
    }
  });

  it('leaves the scene, the camera and the canvas as they were', async () => {
    const { renderer, calls, viewport } = fakeRenderer();
    const { scene, camera, hidden, parts } = sceneWith(3);
    const layers = camera.layers.mask;
    const warmUp = createWarmUp(renderer);
    void warmUp.prepare(scene, camera, 'background');
    await finish(warmUp);
    expect(hidden.visible).toBe(false);
    expect(parts.every((part) => part.frustumCulled && part.layers.mask === 1)).toBe(true);
    expect(camera.layers.mask).toBe(layers);
    expect(viewport).toEqual(new Vector4(0, 0, 300, 150));
    expect(calls.shadowMap.autoUpdate).toBe(true);
  });

  it('spreads the work over more than one frame', async () => {
    const { renderer, calls } = fakeRenderer();
    const { scene, camera, parts } = sceneWith(40);
    const warmUp = createWarmUp(renderer);
    void warmUp.prepare(scene, camera, 'background');
    const clock = vi.spyOn(performance, 'now');
    let now = 1000;
    clock.mockImplementation(() => (now += 1));
    warmUp.step();
    expect(calls.compileAsync.mock.calls.length).toBeLessThan(parts.length);
    await finish(warmUp);
    expect(calls.compileAsync).toHaveBeenCalledTimes(parts.length);
    clock.mockRestore();
  });

  it('does nothing for what was ready before', async () => {
    const { renderer, calls } = fakeRenderer();
    const { scene, camera } = sceneWith(5);
    const warmUp = createWarmUp(renderer);
    void warmUp.prepare(scene, camera, 'awaited');
    await finish(warmUp);
    calls.render.mockClear();
    const isReady = warmUp.prepare(scene, camera, 'awaited');
    await finish(warmUp);
    await isReady;
    expect(calls.render).not.toHaveBeenCalled();
  });

  it('goes first with what someone waits for', async () => {
    const { renderer } = fakeRenderer();
    const later = sceneWith(3);
    const now = sceneWith(3);
    const warmUp = createWarmUp(renderer);
    const order: string[] = [];
    void warmUp.prepare(later.scene, later.camera, 'background').then(() => order.push('later'));
    void warmUp.prepare(now.scene, now.camera, 'awaited').then(() => order.push('now'));
    await finish(warmUp);
    expect(order).toEqual(['now', 'later']);
  });

  it('reports a problem and goes on with the next scene', async () => {
    const { renderer, calls } = fakeRenderer();
    const broken = sceneWith(1);
    const fine = sceneWith(1);
    const warmUp = createWarmUp(renderer);
    calls.render.mockImplementationOnce(() => {
      throw new Error('lost');
    });
    const first = warmUp.prepare(broken.scene, broken.camera, 'awaited');
    const second = warmUp.prepare(fine.scene, fine.camera, 'awaited');
    const failure = expect(first).rejects.toThrow('lost');
    await finish(warmUp);
    await failure;
    await expect(second).resolves.toBeUndefined();
  });
});

describe('sharing shaders', () => {
  const keyOf = (material: MeshStandardMaterial) => material.customProgramCacheKey();

  it('makes a surface with and one without a picture ask for the same shader', () => {
    const plain = new MeshStandardMaterial();
    const other = new MeshStandardMaterial();
    shareShaders(new Mesh(new BoxGeometry(), plain));
    shareShaders(new Mesh(new BoxGeometry(), other));
    expect(plain.map).not.toBeNull();
    expect(plain.map).toBe(other.map);
    expect(keyOf(plain)).toBe(keyOf(other));
  });

  it('keeps the shader changes that a material already has', () => {
    const patched = new MeshStandardMaterial();
    patched.customProgramCacheKey = () => 'mine';
    shareShaders(new Mesh(new BoxGeometry(), patched));
    expect(keyOf(patched)).toBe('mine');
  });

  it('gives a flat colour only the white picture', () => {
    const flat = new MeshBasicMaterial();
    const before = flat.customProgramCacheKey();
    shareShaders(new Mesh(new BoxGeometry(), flat));
    expect(flat.map).not.toBeNull();
    expect(flat.customProgramCacheKey()).toBe(before);
  });
});

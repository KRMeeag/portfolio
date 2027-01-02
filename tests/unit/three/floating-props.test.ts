import { Group, PerspectiveCamera, Scene } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFloatingProps } from '@/three/props/floating-props';
import { heroLayout } from '@/three/hero/layout';

const groups = new Map<string, Group>();

vi.mock('@/three/props/load-prop', () => ({
  loadProp: (name: string) => {
    const group = new Group();
    groups.set(name, group);
    return Promise.resolve({ group, pose: { turn: [0, 0.4, 0], size: 1 }, move: undefined });
  },
}));

const screens = { terminal: [''], laptop: { timer: '', status: '' } };
const view = {
  camera: new PerspectiveCamera(30, 1.6),
  layout: heroLayout(1.6),
  pointer: { x: 0.2, y: -0.4 },
  bubble: 0,
  still: false,
};

describe('createFloatingProps', () => {
  beforeEach(() => groups.clear());

  const start = async () => {
    const props = createFloatingProps(new Scene(), { screens, onLoad: vi.fn() });
    await props.prepare(['mug', 'fish']);
    return props;
  };

  it('puts each of them in the scene once, when it is loaded', async () => {
    const scene = new Scene();
    const onLoad = vi.fn();
    const props = createFloatingProps(scene, { screens, onLoad });
    await Promise.all([props.prepare(['mug', 'fish']), props.prepare(['fish', 'lomi'])]);
    expect(onLoad).toHaveBeenCalledTimes(3);
    expect(scene.children).toHaveLength(3);
  });

  it('pops them in and gives each a real place and turn', async () => {
    const props = await start();
    props.enter(['mug', 'fish'], 1);
    props.update(0.5, view);
    expect(groups.get('mug')?.visible).toBe(false);
    props.update(3, view);
    for (const group of groups.values()) {
      group.updateMatrixWorld();
      expect(group.visible).toBe(true);
      expect(group.matrixWorld.elements.every(Number.isFinite)).toBe(true);
    }
  });

  it('pops them out and hides them', async () => {
    const props = await start();
    props.enter(['mug'], 0);
    props.update(2, view);
    props.leave(2);
    props.update(2.1, view);
    expect(groups.get('mug')?.visible).toBe(true);
    props.update(3, view);
    expect(groups.get('mug')?.visible).toBe(false);
  });

  it('brings one back that was on its way out', async () => {
    const props = await start();
    props.enter(['mug'], 0);
    props.update(2, view);
    props.leave(2);
    props.enter(['mug'], 2.1);
    props.update(4, view);
    expect(groups.get('mug')?.visible).toBe(true);
  });

  it('shows them at once when nothing may move', async () => {
    const props = await start();
    props.enter(['fish'], 0);
    props.update(0, { ...view, still: true });
    expect(groups.get('fish')?.visible).toBe(true);
    expect(groups.get('fish')?.scale.x).toBeCloseTo(view.layout.propScale);
  });
});

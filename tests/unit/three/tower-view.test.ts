import { Box3, Group, Mesh, Texture, Vector3 } from 'three';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createTowerView, type TowerView } from '@/three/career/tower-view';
import { careerModels } from '@/three/models';
import type { Stage } from '@/three/stage/stage';
import { pointsOf, readShapes } from './model-file';

vi.mock('@/three/lib/load-model', () => ({
  loadModel: async (address: string) => (await readShapes(address)).scene,
}));
vi.mock('@/three/lib/fonts', () => ({ loadDisplayFont: async () => {} }));
vi.mock('@/three/career/block', () => ({
  loadBlock: async () => ({ holder: new Group(), dispose: () => {} }),
}));

const look = { name: 'Block', year: '2026', color: '#ffffff', ink: '#000000' };
const FRAME = 1 / 20;
/** The ropes are this thick. */
const TOUCHING = 0.04;

describe('createTowerView', () => {
  let tower: TowerView;
  const find = (name: string) => tower.scene.getObjectByName(name)!;
  beforeAll(async () => {
    const stage = { room: new Texture() } as Stage;
    tower = await createTowerView(stage, { blocks: Array(5).fill(look), still: false });
    tower.arrive();
  });

  it('keeps the next block on the hook while the crane sways', () => {
    for (let time = 0; time < 12; time += FRAME) {
      tower.update(FRAME);
      const ropes = pointsOf(find('next-block'));
      const top = ropes.reduce((highest, corner) => (corner.y > highest.y ? corner : highest));
      const hook = find('hook')
        .children.filter((part) => part instanceof Mesh)
        .flatMap(pointsOf);
      const gap = Math.min(...hook.map((corner) => corner.distanceTo(top)));
      expect(gap, `after ${time.toFixed(1)} s`).toBeLessThan(TOUCHING);
    }
  });

  it('puts everything on the floor, so each shadow starts under its thing', () => {
    for (const name of ['foot', 'plinth', 'cone']) {
      expect(new Box3().setFromPoints(pointsOf(find(name))).min.y, name).toBeCloseTo(0);
    }
  });

  it('gives the block on the hook a shadow, as well as its ropes', () => {
    const parts = find('next-block').children.map((part) => ({
      points: pointsOf(part).length,
      hasShadow: part.userData.shadow !== false,
    }));
    expect(parts).toHaveLength(3);
    // Only the picture on its front has none. It is flat, and the block is right behind it.
    const [flat] = parts.toSorted((one, other) => one.points - other.points);
    expect(parts.filter(({ hasShadow }) => !hasShadow)).toEqual([flat]);
  });

  it.each([
    [288, 440],
    [390, 440],
    [600, 440],
    [899, 440],
    [334, 780],
    [540, 780],
  ])('shows all of the crane on a canvas of %i by %i', (width, height) => {
    tower.resize(width, height);
    tower.update(0);
    const places = pointsOf(tower.scene.getObjectByName('top')!.parent!).map((corner) =>
      corner.project(tower.camera),
    );
    const reach = Math.max(...places.map(({ x, y }) => Math.max(Math.abs(x), Math.abs(y))));
    expect(reach).toBeLessThan(1);
  });
});

describe('the crane', () => {
  it('has its cabin and its post in the middle of the mast', async () => {
    const { scene } = await readShapes(careerModels.crane);
    const boxOf = (points: Vector3[]) => new Box3().setFromPoints(points);
    const mast = boxOf(pointsOf(scene.getObjectByName('mast')!));
    const top = scene.getObjectByName('top')!;
    const middle = mast.getCenter(new Vector3()).x;

    const above = top.children.filter((part) => part instanceof Mesh).map(pointsOf);
    const small = above.map(boxOf).filter((box) => box.getSize(new Vector3()).x < 0.5);
    expect(small).toHaveLength(2);
    for (const box of small) expect(box.getCenter(new Vector3()).x).toBeCloseTo(middle);

    const peak = Math.max(...above.flat().map(({ y }) => y));
    const post = boxOf(above.flat().filter(({ y }) => y > peak - 0.05));
    expect(post.getCenter(new Vector3()).x).toBeCloseTo(middle, 1);
  });
});

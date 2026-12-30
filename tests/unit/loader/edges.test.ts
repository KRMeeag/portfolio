import { describe, expect, it } from 'vitest';
import { REACH, sampleEdge, tears } from '@/features/loader/tear/edges';

describe.each(Object.entries(tears))('the torn edges of the %s strip', (_, tear) => {
  const layers = [tear.top, tear.bottom].map((edge) => ({
    lid: sampleEdge(edge, tear.width, 'lid'),
    core: sampleEdge(edge, tear.width, 'core'),
  }));

  it('stay inside the space that the drawings keep for them', () => {
    for (const { lid, core } of layers) {
      expect(Math.min(...lid)).toBeGreaterThan(-REACH.lid);
      expect(Math.max(...core)).toBeLessThan(REACH.slot);
    }
  });

  it('leave a gap to look through', () => {
    const [top, bottom] = layers;
    const gaps = top!.core.map((height, x) => tear.slot - height - (bottom!.core[x] ?? 0));

    expect(Math.min(...gaps)).toBeGreaterThan(0);
  });

  it('show the white inside of the paper below the lid', () => {
    for (const { lid, core } of layers) {
      expect(core.every((height, x) => height >= (lid[x] ?? 0))).toBe(true);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { fit } from '@/components/picture-viewer/geometry';

const picture = { width: 1600, height: 1000 };

describe('fit', () => {
  it('shows all of the picture on a wide screen', () => {
    const size = fit(picture, { width: 1440, height: 900 });

    expect(size.width).toBeLessThan(1440);
    expect(size.height).toBeLessThan(900);
  });

  it('keeps the shape of the picture', () => {
    for (const screen of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]) {
      const { width, height } = fit(picture, screen);

      expect(width / height).toBeCloseTo(1.6, 1);
    }
  });

  it('opens tall enough to read on a phone, even if it is wider than the screen', () => {
    const { width, height } = fit(picture, { width: 390, height: 844 });

    expect(height).toBeGreaterThan(400);
    expect(width).toBeGreaterThan(390);
  });

  it('does not blow up a small picture', () => {
    const { width } = fit({ width: 400, height: 250 }, { width: 1920, height: 1080 });

    expect(width).toBeLessThanOrEqual(440);
  });
});

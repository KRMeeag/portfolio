import { describe, expect, it } from 'vitest';
import { trackDelivery } from '@/features/loader/delivery';

describe('where the parcel is', () => {
  it.each([
    [0, 0, 0],
    [0.17, 0, 1 / 6],
    [0.34, 1, 1 / 3],
    [0.57, 1, 1 / 2],
    [0.8, 2, 2 / 3],
    [1, 3, 1],
  ])('at %f of the download it is at step %i', (progress, step, travelled) => {
    const delivery = trackDelivery(progress);

    expect(delivery.step).toBe(step);
    expect(delivery.travelled).toBeCloseTo(travelled);
  });
});

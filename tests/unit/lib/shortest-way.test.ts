import { expect, it } from 'vitest';
import { shortestWay } from '@/lib/shortest-way';

it('goes forward to the next one and back to the one before', () => {
  expect(shortestWay(0, 1, 4)).toBe(1);
  expect(shortestWay(2, 1, 4)).toBe(-1);
});

it('goes past the ends of the row', () => {
  expect(shortestWay(3, 0, 4)).toBe(1);
  expect(shortestWay(0, 3, 4)).toBe(-1);
});

import { expect, it } from 'vitest';
import { takeTurn } from '@/three/awards/turns';

it('lets awards that arrive together wait for each other, and nobody else', () => {
  expect(takeTurn(10)).toBe(0);
  expect(takeTurn(10)).toBeCloseTo(0.12);
  expect(takeTurn(10.05)).toBeCloseTo(0.19);
  expect(takeTurn(20)).toBe(0);
});

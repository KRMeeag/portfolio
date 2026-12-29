import { expect, it } from 'vitest';
import { lastFocus } from '@/components/picture-viewer/last-focus';

const at = (zoom: number) => ({ x: 0.5, y: 0.5, zoom });
const shown = [
  { picture: 'sales', focus: at(1) },
  undefined,
  { picture: 'sales', focus: at(2) },
  { picture: 'stock', focus: at(3) },
];

it('leaves a picture where it was last shown', () => {
  expect(lastFocus(shown, 0, 'sales')).toEqual(at(1));
  expect(lastFocus(shown, 1, 'sales')).toEqual(at(1));
  expect(lastFocus(shown, 3, 'sales')).toEqual(at(2));
});

it('waits where a picture will start, before its turn', () => {
  expect(lastFocus(shown, 0, 'stock')).toEqual(at(3));
  expect(lastFocus(shown, 0, 'missing')).toBeUndefined();
});

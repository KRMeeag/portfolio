import { describe, expect, it } from 'vitest';
import { fill } from '@/lib/fill';

describe('fill', () => {
  it('puts every value in its place', () => {
    expect(fill('{current} of {total}', { current: 2, total: 6 })).toBe('2 of 6');
  });

  it('leaves a blank that has no value, so the mistake is easy to see', () => {
    expect(fill('Hello {name}', {})).toBe('Hello {name}');
  });
});

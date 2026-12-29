import { describe, expect, it, vi } from 'vitest';
import { createCostumeChange } from '@/three/figure/costume-change';

describe('createCostumeChange', () => {
  it('changes the clothes once, while the back is turned', () => {
    const change = createCostumeChange(1);
    const swap = vi.fn();
    change.start(0, swap);
    change.update(0.2, false);
    expect(swap).not.toHaveBeenCalled();
    const { lift, spin } = change.update(0.34, false);
    expect(swap).toHaveBeenCalledOnce();
    expect(lift).toBeGreaterThan(0.3);
    expect(Math.cos(spin)).toBeLessThan(0);
    change.update(0.5, false);
    expect(change.update(1, false)).toEqual({ lift: 0, width: 1, height: 1, spin: 0 });
    expect(swap).toHaveBeenCalledOnce();
    expect(change.isChanging).toBe(false);
  });

  it('changes at once and stands still when nothing may move', () => {
    const change = createCostumeChange(1);
    const swap = vi.fn();
    change.start(0, swap);
    expect(change.update(0, true)).toEqual({ lift: 0, width: 1, height: 1, spin: 0 });
    expect(swap).toHaveBeenCalledOnce();
  });
});

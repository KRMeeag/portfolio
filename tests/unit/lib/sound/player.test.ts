import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const draw = vi.fn();
vi.mock('@/lib/sound/sounds', () => ({
  sounds: { tap: { level: 0, draw }, on: { level: 0, waits: true, draw } },
}));

/** Milliseconds until the browser has started its audio. */
let startsAfter = 0;

class SlowAudio {
  state = 'suspended';
  currentTime = 0;
  createGain = () => ({ gain: { value: 0 }, connect: (next: unknown) => next });
  createDynamicsCompressor = () => ({
    ...Object.fromEntries(
      ['threshold', 'knee', 'ratio', 'attack', 'release'].map((name) => [name, { value: 0 }]),
    ),
    connect: (next: unknown) => next,
  });
  async resume() {
    await new Promise((resolve) => setTimeout(resolve, startsAfter));
    this.state = 'running';
  }
}

const press = async (name: 'tap' | 'on') => {
  const { play } = await import('@/lib/sound/player');
  const isHeard = play(name, {}, performance.now());
  await vi.runAllTimersAsync();
  return isHeard;
};

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  draw.mockClear();
  vi.stubGlobal('AudioContext', SlowAudio);
  vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });
  vi.stubGlobal('navigator', { userActivation: { hasBeenActive: true } });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('plays a sound right after the press', async () => {
  startsAfter = 80;
  expect(await press('tap')).toBe(true);
});

it('drops a sound that would come too late, but always answers the speaker', async () => {
  startsAfter = 900;
  expect(await press('tap')).toBe(false);
  vi.resetModules();
  expect(await press('on')).toBe(true);
  expect(draw).toHaveBeenCalledOnce();
});

it('stays silent until the visitor has pressed something', async () => {
  vi.stubGlobal('navigator', { userActivation: { hasBeenActive: false } });
  expect(await press('on')).toBe(false);
});

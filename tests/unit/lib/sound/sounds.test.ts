import { describe, expect, it } from 'vitest';
import { sounds } from '@/lib/sound/sounds';

type Call = { at: number; value?: number };

/** A browser's audio, which only checks the numbers that a real one would refuse. */
function createStrictAudio() {
  const problems: string[] = [];
  const started: Call[] = [];
  const check = (isFine: boolean, problem: string) => isFine || problems.push(problem);

  const createParam = () => ({
    value: 0,
    setValueAtTime: (value: number, at: number) => check(isFinite(value) && at >= 0, 'set'),
    linearRampToValueAtTime: (value: number, at: number) => check(isFinite(value + at), 'line'),
    exponentialRampToValueAtTime: (value: number) => check(value > 0, 'a curve down to nothing'),
    setTargetAtTime: (value: number, _: number, pace: number) =>
      check(isFinite(value) && pace > 0, 'fall'),
    setValueCurveAtTime: (curve: Float32Array, _: number, length: number) =>
      check(curve.every(isFinite) && length > 0, 'swell'),
  });
  const createNode = () => {
    let startsAt = 0;
    const node = {
      type: '',
      buffer: null,
      loop: false,
      gain: createParam(),
      frequency: createParam(),
      Q: createParam(),
      pan: createParam(),
      connect: (next: unknown) => next,
      start(at: number) {
        startsAt = at;
        started.push({ at });
      },
      stop: (at: number) => check(at > startsAt, 'ends before it starts'),
    };
    return node;
  };
  const context = {
    sampleRate: 8000,
    createBuffer: (_: number, length: number) => {
      const samples = new Float32Array(length);
      return { getChannelData: () => samples };
    },
    createGain: createNode,
    createOscillator: createNode,
    createBufferSource: createNode,
    createBiquadFilter: createNode,
    createStereoPanner: createNode,
    createConvolver: createNode,
  };
  return { context: context as unknown as BaseAudioContext, createNode, problems, started };
}

describe.each(Object.entries(sounds))('%s', (_, { draw, level, cuts = [] }) => {
  it.each([
    { step: 0, direction: 1 as const, special: false },
    { step: 11, direction: -1 as const, special: true },
  ])('can be drawn with %o', (options) => {
    const { context, createNode, problems, started } = createStrictAudio();
    const out = createNode() as unknown as AudioNode;
    draw({ context, out, start: 1 }, options);

    expect(problems).toEqual([]);
    expect(started.length).toBeGreaterThan(0);
    // It answers at once, and never hangs on after what it belongs to.
    expect(Math.min(...started.map(({ at }) => at))).toBeLessThan(1.3);
    expect(Math.max(...started.map(({ at }) => at))).toBeLessThan(2);
  });

  it('is not louder than the others, and cuts only sounds that exist', () => {
    expect(level).toBeLessThan(7);
    expect(Object.keys(sounds)).toEqual(expect.arrayContaining(cuts));
  });
});

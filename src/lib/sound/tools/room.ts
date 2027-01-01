import { perContext, type Voice } from './voice';

const SECONDS = 0.34;
const FADE_IN = 260;

/** A third of a second of soft echo. */
const echo = perContext((context) => {
  const length = Math.round(context.sampleRate * SECONDS);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (const side of [0, 1]) {
    let previous = 0;
    buffer.getChannelData(side).forEach((_, index, samples) => {
      previous += 0.55 * (Math.random() * 2 - 1 - previous);
      const share = index / length;
      const fadeIn = index < FADE_IN ? index / FADE_IN : 1;
      samples[index] = previous * (1 - share) ** 2 * Math.exp(-share * 4) * fadeIn;
    });
  }
  return buffer;
});

/** Puts a sound in a small room, so that a big movement happens somewhere. */
export function inRoom({ context, out, start }: Voice, amount: number): Voice {
  const source = context.createGain();
  const wet = context.createGain();
  const convolver = context.createConvolver();
  convolver.buffer = echo(context);
  wet.gain.value = amount;
  source.connect(out);
  source.connect(convolver).connect(wet).connect(out);
  return { context, out: source, start };
}

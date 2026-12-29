import { createEnvelope, type Shape } from './envelope';
import { follow, perContext, type Path, type Voice } from './voice';

const SWELL_STEPS = 48;

function fillSecond(context: BaseAudioContext, next: () => number) {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  buffer.getChannelData(0).forEach((_, index, samples) => (samples[index] = next()));
  return buffer;
}
const random = () => Math.random() * 2 - 1;
const whiteNoise = perContext((context) => fillSecond(context, random));
/** A little darker than white. */
const softNoise = perContext((context) => {
  let previous = 0;
  return fillSecond(context, () => {
    const white = random();
    previous = 0.82 * previous + 0.18 * white;
    return white * 0.45 + previous * 1.1;
  });
});

type Puff = Shape & { at?: number; pitch: number; to?: number; focus: number; top: number };

/** A short puff of air, such as paper that is touched. */
export function puff(voice: Voice, { at = 0, pitch, to, focus, top, ...given }: Puff) {
  const { context } = voice;
  const start = voice.start + at;
  const shape = { attack: 0.003, hold: 0, fall: 0.02, ...given };
  const { envelope, end } = createEnvelope(voice, start, shape);
  const source = context.createBufferSource();
  const band = context.createBiquadFilter();
  const soft = context.createBiquadFilter();
  source.buffer = softNoise(context);
  source.loop = true;
  band.type = 'bandpass';
  band.Q.value = focus;
  const moves = shape.attack + shape.hold + shape.fall;
  follow(
    band.frequency,
    start,
    to
      ? [
          [0, pitch],
          [moves, to],
        ]
      : [[0, pitch]],
  );
  soft.type = 'lowpass';
  soft.frequency.value = top;
  source.connect(band).connect(soft).connect(envelope);
  source.start(start, Math.random() * 0.6);
  source.stop(end + 0.01);
}

type Swish = {
  at?: number;
  path: Path;
  focus: number;
  volume: number;
  /** Seconds to swell and to die. */
  up: number;
  down: number;
  low: number;
  top?: number;
  /** From one side to the other, from -1 to 1. */
  pan?: [from: number, to: number];
};

/** Moving air: it swells and dies like something that passes by. */
export function swish(voice: Voice, options: Swish) {
  const { at = 0, path, focus, volume, up, down, low, top = 10_000, pan } = options;
  const { context, out } = voice;
  const start = voice.start + at;
  const length = up + down;
  const source = context.createBufferSource();
  const band = context.createBiquadFilter();
  const floor = context.createBiquadFilter();
  const ceiling = context.createBiquadFilter();
  const swell = context.createGain();
  const curve = Float32Array.from({ length: SWELL_STEPS }, (_, step) => {
    if (step === 0 || step === SWELL_STEPS - 1) return 0;
    const time = (step / (SWELL_STEPS - 1)) * length;
    return time < up
      ? volume * Math.sin(((time / up) * Math.PI) / 2) ** 1.6
      : volume * Math.cos((((time - up) / down) * Math.PI) / 2) ** 2.2;
  });
  source.buffer = whiteNoise(context);
  source.loop = true;
  band.type = 'bandpass';
  band.Q.value = focus;
  follow(band.frequency, start, path);
  floor.type = 'highpass';
  floor.frequency.value = low;
  ceiling.type = 'lowpass';
  ceiling.frequency.value = top;
  swell.gain.setValueCurveAtTime(curve, start, length);
  source.connect(band).connect(floor).connect(ceiling).connect(swell);

  if (pan) {
    const panner = context.createStereoPanner();
    panner.pan.setValueAtTime(pan[0], start);
    panner.pan.linearRampToValueAtTime(pan[1], start + length);
    swell.connect(panner).connect(out);
  } else {
    swell.connect(out);
  }
  source.start(start, Math.random() * 0.5);
  source.stop(start + length + 0.02);
}

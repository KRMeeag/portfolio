import { createEnvelope, type Shape } from './envelope';
import { follow, type Path, type Voice } from './voice';

/** Higher than this, a small speaker only makes it sharp. */
const HIGHEST = 9000;

type Tone = Shape & {
  /** Seconds after the start of the sound. */
  at?: number;
  pitch: number | Path;
  /** A voice that trembles: how often in a second, how far, and from when. */
  wobble?: { hertz: number; share: number; from?: number };
};

/** One clean tone. */
export function tone(voice: Voice, { at = 0, pitch, wobble, ...shape }: Tone) {
  const { context } = voice;
  const start = voice.start + at;
  const { envelope, end } = createEnvelope(voice, start, {
    attack: 0.008,
    hold: 0,
    fall: 0.06,
    ...shape,
  });
  const path: Path = Array.isArray(pitch) ? pitch : [[0, pitch]];
  const source = context.createOscillator();
  follow(source.frequency, start, path);

  if (wobble) {
    const { hertz, share, from = 0 } = wobble;
    const last = path.at(-1)![1];
    const tremble = context.createOscillator();
    const depth = context.createGain();
    tremble.type = 'triangle';
    tremble.frequency.value = hertz;
    depth.gain.setValueAtTime(0, start);
    depth.gain.setValueAtTime(0, start + from);
    depth.gain.linearRampToValueAtTime(last * share, start + from + 0.03);
    tremble.connect(depth).connect(source.frequency);
    tremble.start(start);
    tremble.stop(end);
  }

  source.connect(envelope);
  source.start(start);
  source.stop(end + 0.01);
}

type Strike = {
  at?: number;
  pitch: number;
  volume: number;
  attack?: number;
  /** What a struck thing sings: how high and how loud next to the first, and how fast each dies. */
  partials: [ratio: number, loudness: number, fall: number][];
};

/** Something that is struck, such as wood or a bell. */
export function strike(voice: Voice, { at, pitch, volume, attack = 0.0015, partials }: Strike) {
  for (const [ratio, loudness, fall] of partials) {
    if (pitch * ratio >= HIGHEST) continue;
    tone(voice, { at, pitch: pitch * ratio, volume: volume * loudness, attack, fall });
  }
}

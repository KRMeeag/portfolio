import { sounds, type SoundName, type SoundOptions } from './sounds';
import { randomBetween } from './tools/voice';

const VOLUME = 0.8;
const MOST_AT_ONCE = 12;
/** Seconds. No sound is longer than this. */
const LONGEST = 1.8;
const FADES_IN = 0.012;
/** Milliseconds. The same sound twice within this time is heard once, unless it says otherwise. */
const APART = 45;
/** Milliseconds. A sound that can't start by then belongs to something that is over. */
const TOO_LATE = 400;
/** A soft ceiling, so sounds that land together never crackle. */
const CEILING = { threshold: -10, knee: 8, ratio: 6, attack: 0.002, release: 0.09 };
const REACTIONS = 3;

type Playing = { name: string; volume: GainNode; end: number };

let output: { context: AudioContext; bus: GainNode } | undefined;
let playing: Playing[] = [];
let lastReaction = 0;
const lastAt = new Map<SoundName, number>();

function createOutput() {
  // On an iPhone this lets the silent switch silence the site, and music keeps playing.
  if ('audioSession' in navigator) Object.assign(navigator.audioSession!, { type: 'ambient' });
  const context = new AudioContext({ latencyHint: 'interactive' });
  const bus = context.createGain();
  const ceiling = context.createDynamicsCompressor();
  const volume = context.createGain();
  for (const [name, value] of Object.entries(CEILING)) {
    ceiling[name as keyof typeof CEILING].value = value;
  }
  volume.gain.value = VOLUME;
  bus.connect(ceiling).connect(volume).connect(context.destination);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void context.suspend();
    else void context.resume();
  });
  return { context, bus };
}

/** One of the small reactions, never the same twice in a row. */
function nextReaction() {
  lastReaction = (lastReaction + 1 + Math.floor(randomBetween(0, REACTIONS - 1))) % REACTIONS;
  return lastReaction;
}

function start(name: SoundName, options: SoundOptions) {
  if (!output) return false;
  const { context, bus } = output;
  const { level, cuts = [], draw } = sounds[name];
  const now = context.currentTime;
  playing = playing.filter(({ end }) => end > now);
  if (playing.length >= MOST_AT_ONCE) return false;
  for (const { name: other, volume } of playing) {
    if (cuts.includes(other)) volume.gain.setTargetAtTime(0, now, FADES_IN);
  }
  const volume = context.createGain();
  volume.gain.value = 10 ** (level / 20);
  volume.connect(bus);
  playing.push({ name, volume, end: now + LONGEST });
  const step = options.step ?? (name === 'boop' ? nextReaction() : 0);
  draw(
    { context, out: volume, start: now + 0.004 },
    { direction: 1, special: false, ...options, step },
  );
  return true;
}

/**
 * Says whether it could be heard. `asked` is when the page asked for it, because loading this file
 * takes a moment.
 */
export async function play(name: SoundName, options: SoundOptions, asked: number) {
  // Browsers keep a page silent until the visitor has pressed something.
  const isAllowed = navigator.userActivation?.hasBeenActive ?? true;
  if (!isAllowed || document.hidden) return false;
  if (asked - (lastAt.get(name) ?? -Infinity) < (sounds[name].apart ?? APART)) return false;
  lastAt.set(name, asked);
  output ??= createOutput();
  if (output.context.state !== 'running') await output.context.resume();
  const isTooLate = performance.now() - asked > TOO_LATE && !sounds[name].waits;
  return !isTooLate && start(name, options);
}

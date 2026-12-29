import type { Voice } from './voice';

/** How long after its start a sound has died away, counted in time constants. */
const SILENT_AFTER = 6.2;
/** A drop of 20 dB takes this many time constants. */
const TO_MINUS_20 = 2.303;

export type Shape = {
  volume: number;
  /** Seconds to become loud, to stay loud, and to drop by 20 dB. */
  attack?: number;
  hold?: number;
  fall?: number;
};

/** Makes a sound swell and die. Returns what to connect the sound to, and when it is silent. */
export function createEnvelope(
  { context, out }: Voice,
  start: number,
  { volume, attack, hold, fall }: Required<Shape>,
) {
  const envelope = context.createGain();
  const { gain } = envelope;
  const pace = fall / TO_MINUS_20;
  const falls = start + attack + hold;
  const end = falls + pace * SILENT_AFTER;
  gain.setValueAtTime(0, start);
  gain.linearRampToValueAtTime(volume, start + attack);
  if (hold) gain.setValueAtTime(volume, falls);
  gain.setTargetAtTime(0, falls, pace);
  gain.setValueAtTime(0, end);
  envelope.connect(out);
  return { envelope, end };
}

import { strike, tone } from './tone';
import { puff, swish } from './noise';
import { later, nearly, type Voice } from './voice';

/** What everything on the site is made of: small, round and wooden. */

/** A knock on wood, with the small second knock of something that is let go. */
export function tap(voice: Voice, volume = 1, given = 520) {
  const pitch = given * nearly(0.03);
  strike(voice, {
    pitch,
    volume: 0.6 * volume,
    partials: [
      [1, 1, 0.013],
      [2.76, 0.44, 0.01],
      [5.4, 0.22, 0.006],
      [8.9, 0.1, 0.003],
    ],
  });
  tone(voice, {
    pitch: [
      [0, 150],
      [0.05, 105],
    ],
    volume: 0.1 * volume,
    attack: 0.003,
    fall: 0.03,
  });
  tone(voice, { at: 0.064, pitch: 104, volume: 0.12 * volume, attack: 0.004, fall: 0.018 });
}

/** A note on a small wooden bar. */
export function note(voice: Voice, pitch: number, volume = 1, fall = 0.1, trembles = false) {
  strike(voice, { pitch: pitch * 3.93, volume: 0.05 * volume, partials: [[1, 1, fall * 0.22]] });
  tone(voice, {
    pitch,
    volume: 0.36 * volume,
    attack: 0.006,
    fall,
    wobble: trembles ? { hertz: 9.5, share: 0.035, from: 0.05 } : undefined,
  });
  tone(voice, { pitch: pitch * 2, volume: 0.03 * volume, attack: 0.006, fall: fall * 0.5 });
}

type Notes = { at: number; gap: number; volume: number; fall: number; trembles?: boolean };

/** Notes one after another. The last one rings longer. */
export function notes(voice: Voice, pitches: number[], options: Notes) {
  const { at, gap, volume, fall, trembles = false } = options;
  pitches.forEach((pitch, index) => {
    const isLast = index === pitches.length - 1;
    note(
      later(voice, at + index * gap),
      pitch,
      volume,
      isLast ? fall * 2.2 : fall,
      isLast && trembles,
    );
  });
}

/** A small hollow pop. */
export function pop(voice: Voice, volume = 1) {
  tone(voice, {
    pitch: [
      [0, 300],
      [0.045, 760],
    ],
    volume: 0.42 * volume,
    attack: 0.003,
    fall: 0.03,
  });
  strike(voice, {
    pitch: 610,
    volume: 0.16 * volume,
    partials: [
      [1, 1, 0.012],
      [2.76, 0.3, 0.006],
    ],
  });
}

/** A bubble that lets go, with a crisp edge. */
export function crispBubble(voice: Voice, height: number, volume: number) {
  tone(voice, {
    pitch: [
      [0, 400 * height],
      [0.036, 1240 * height],
    ],
    volume: 0.44 * volume,
    attack: 0.0015,
    fall: 0.036,
  });
  tone(voice, {
    pitch: [
      [0, 800 * height],
      [0.03, 2300 * height],
    ],
    volume: 0.1 * volume,
    attack: 0.001,
    fall: 0.018,
  });
  swish(voice, {
    path: [
      [0, 5200],
      [0.012, 3400],
    ],
    focus: 0.6,
    volume: 0.13 * volume,
    up: 0.001,
    down: 0.013,
    low: 1800,
  });
}

/** The same bubble without the edge: only round tones, nothing that ticks. */
export function softBubble(voice: Voice, height: number, volume: number) {
  tone(voice, {
    pitch: [
      [0, 290 * height],
      [0.05, 800 * height],
    ],
    volume: 0.44 * volume,
    attack: 0.005,
    hold: 0.004,
    fall: 0.06,
  });
  tone(voice, {
    pitch: [
      [0, 580 * height],
      [0.05, 1600 * height],
    ],
    volume: 0.05 * volume,
    attack: 0.005,
    fall: 0.035,
  });
}

/** A sheet of paper that is flicked. */
export const flick = (voice: Voice, volume: number) =>
  puff(voice, {
    pitch: 1300,
    to: 3000,
    focus: 0.9,
    volume: 0.34 * volume,
    attack: 0.014,
    hold: 0.006,
    fall: 0.03,
    top: 4200,
  });

/** A sheet of paper that lands. */
export function land(voice: Voice, volume: number, height: number) {
  puff(voice, {
    pitch: 420 * height,
    focus: 1.1,
    volume: 0.5 * volume,
    attack: 0.002,
    fall: 0.022,
    top: 3600,
  });
  tone(voice, {
    pitch: [
      [0, 170 * height],
      [0.05, 105 * height],
    ],
    volume: 0.3 * volume,
    attack: 0.003,
    fall: 0.035,
  });
}

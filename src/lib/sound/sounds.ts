import { puff, swish } from './tools/noise';
import { inRoom } from './tools/room';
import { strike, tone } from './tools/tone';
import { later, nearly, randomBetween, type Voice } from './tools/voice';
import { crispBubble, flick, land, note, notes, pop, softBubble, tap } from './tools/wood';

export type SoundOptions = {
  /** Which one of a row. Most rows climb. */
  step?: number;
  /** Which way something moves. */
  direction?: 1 | -1;
  /** For the coin, which spins in the first time. For the box, when nobody knows what is inside. */
  special?: boolean;
};

type Sound = {
  /** In decibels. Measured, so that all sounds seem equally loud. */
  level: number;
  /** A new one cuts these short, so they never pile up. */
  cuts?: string[];
  /** Milliseconds. The same sound again within this time is heard once. */
  apart?: number;
  /** Heard even if the browser needs a while to start its audio. */
  waits?: boolean;
  draw: (voice: Voice, options: Required<SoundOptions>) => void;
};

/** C pentatonic: any two notes sound well together. */
const SCALE = [523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66, 1318.51];
const BELLS = [783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
const BLOCKS = [392, 440, 523.25, 587.33, 659.26, 783.99];
const PROJECTS = [659.26, 783.99, 880, 1046.5];

const from = (row: number[], step: number) => row[((step % row.length) + row.length) % row.length]!;

const define = <Name extends string>(sounds: Record<Name, Sound>) => sounds;

/**
 * Every sound of the site. They are drawn here, so there are no recordings and nothing to download.
 * Times are in seconds, pitches in hertz.
 */
export const sounds = define({
  // ---- Buttons and links ----
  press: {
    level: 6.1,
    draw: (voice) =>
      strike(voice, {
        pitch: 1350 * nearly(0.05),
        volume: 0.06,
        partials: [
          [1, 1, 0.004],
          [2.76, 0.3, 0.002],
        ],
      }),
  },
  tap: { level: 4, draw: (voice) => tap(voice, randomBetween(0.9, 1)) },
  tab: { level: 3.3, draw: (voice) => tap(voice, 0.5, 640) },
  /** Off to another part of the page. */
  go: {
    level: -6,
    draw(voice) {
      tone(voice, {
        pitch: [
          [0, 330],
          [0.17, 740],
        ],
        volume: 0.17,
        attack: 0.05,
        hold: 0.06,
        fall: 0.05,
      });
      tap(later(voice, 0.2), 0.6, 470);
    },
  },
  step: {
    level: -5.6,
    draw(voice, { step }) {
      tap(voice, 0.42, 640);
      note(later(voice, 0.012), from(SCALE, step), 0.85, 0.11);
    },
  },
  done: {
    level: -9.6,
    draw(voice) {
      tap(voice, 0.5, 620);
      notes(voice, [1174.66, 1760], {
        at: 0.05,
        gap: 0.095,
        volume: 0.8,
        fall: 0.07,
        trembles: true,
      });
    },
  },

  // ---- The switches ----
  on: {
    level: -9.4,
    waits: true,
    draw(voice) {
      pop(voice, 0.7);
      notes(voice, [783.99, 1046.5, 1567.98], {
        at: 0.08,
        gap: 0.09,
        volume: 0.8,
        fall: 0.075,
        trembles: true,
      });
    },
  },
  off: {
    level: -5.4,
    draw(voice) {
      notes(voice, [783.99, 523.25], { at: 0, gap: 0.09, volume: 0.6, fall: 0.05 });
      tap(later(voice, 0.19), 0.5, 360);
    },
  },
  explore: {
    level: -9.1,
    draw(voice) {
      tap(voice, 0.55);
      notes(voice, [523.25, 698.46, 1046.5], {
        at: 0.05,
        gap: 0.085,
        volume: 0.85,
        fall: 0.075,
        trembles: true,
      });
    },
  },
  skim: {
    level: -7.2,
    draw(voice) {
      tap(voice, 0.55);
      notes(voice, [783.99, 523.25], { at: 0.05, gap: 0.09, volume: 0.75, fall: 0.05 });
    },
  },

  // ---- Things that open and close ----
  menu: {
    level: -8.7,
    draw(voice) {
      tap(voice, 0.5, 600);
      notes(voice, [587.33, 880], { at: 0.045, gap: 0.07, volume: 0.7, fall: 0.055 });
    },
  },
  close: {
    level: -5.8,
    draw(voice) {
      notes(voice, [698.46, 466.16], { at: 0, gap: 0.065, volume: 0.62, fall: 0.04 });
      tap(later(voice, 0.1), 0.4, 380);
    },
  },
  picture: {
    level: -7.4,
    draw(voice) {
      flick(voice, 0.9);
      note(later(voice, 0.05), 783.99, 0.55, 0.06);
      note(later(voice, 0.12), 1174.66, 0.6, 0.12);
    },
  },
  /** A page that is turned: the résumé, or a case study. */
  page: {
    level: -8.3,
    draw(voice) {
      puff(voice, {
        pitch: 800,
        to: 2900,
        focus: 0.7,
        volume: 0.5,
        attack: 0.07,
        hold: 0.03,
        fall: 0.05,
        top: 6200,
      });
      land(later(voice, 0.19), 0.6, 0.95);
      note(later(voice, 0.23), 659.26, 0.45, 0.12);
    },
  },
  /** An award, with a little sparkle. */
  award: {
    level: -8.5,
    draw(voice) {
      tap(voice, 0.5, 600);
      notes(voice, [880, 1174.66, 1567.98, 2093], {
        at: 0.05,
        gap: 0.09,
        volume: 0.72,
        fall: 0.09,
        trembles: true,
      });
      tone(voice, {
        at: 0.36,
        pitch: 4186,
        volume: 0.03,
        attack: 0.02,
        fall: 0.2,
        wobble: { hertz: 7, share: 0.012 },
      });
    },
  },

  // ---- Pick a box, and show and tell ----
  /** A box glides round the shelf, from one side to the other. */
  turn: {
    level: -5.5,
    cuts: ['turn', 'lid', 'out'],
    draw(voice, { direction }) {
      const room = inRoom(voice, 0.1);
      swish(room, {
        path: [
          [0, 620],
          [0.15, 1750],
          [0.36, 980],
        ],
        focus: 1.5,
        volume: 0.62,
        up: 0.14,
        down: 0.24,
        low: 240,
        top: 6000,
        pan: [0.5 * direction, -0.3 * direction],
      });
      // A breath of air on top, and a soft tone below, so it never sounds like static.
      swish(room, {
        path: [
          [0, 2600],
          [0.15, 5200],
          [0.34, 3200],
        ],
        focus: 1.1,
        volume: 0.085,
        up: 0.13,
        down: 0.22,
        low: 1500,
        top: 9000,
        pan: [0.6 * direction, -0.4 * direction],
      });
      for (const [low, high, volume, fall] of [
        [294, 587, 0.11, 0.06],
        [588, 1174, 0.035, 0.05],
      ] as const) {
        tone(room, {
          pitch: [
            [0, low],
            [0.3, high],
          ],
          volume,
          attack: 0.1,
          hold: 0.1,
          fall,
        });
      }
    },
  },
  lid: { level: -4.1, draw: (voice) => softBubble(inRoom(voice, 0.16), 1, 1) },
  /** What was in the box arrives on top of it. */
  out: {
    level: -12.4,
    draw(voice, { special }) {
      const room = inRoom(voice, 0.16);
      if (special) {
        [0, 0.1, 0.2].forEach((at, index) => softBubble(later(room, at), 1.2 + 0.2 * index, 0.62));
      } else {
        softBubble(later(room, 0.28), 1.5, 0.8);
      }
    },
  },
  /** Nobody knows what is in the last box. */
  hmm: {
    level: -8.2,
    draw(voice) {
      pop(voice, 0.4);
      tone(voice, {
        at: 0.07,
        pitch: [
          [0, 392],
          [0.1, 370],
        ],
        volume: 0.3,
        attack: 0.012,
        hold: 0.05,
        fall: 0.05,
      });
      tone(voice, {
        at: 0.25,
        pitch: [
          [0, 370],
          [0.2, 622],
        ],
        volume: 0.32,
        attack: 0.015,
        hold: 0.12,
        fall: 0.06,
        wobble: { hertz: 11, share: 0.03, from: 0.14 },
      });
      pop(later(voice, 0.5), 0.35);
    },
  },
  show: {
    level: -8.7,
    cuts: ['turn', 'lid', 'out'],
    draw(voice) {
      const room = inRoom(voice, 0.14);
      swish(room, {
        path: [
          [0, 600],
          [0.12, 1700],
          [0.26, 1000],
        ],
        focus: 1.3,
        volume: 0.16,
        up: 0.11,
        down: 0.16,
        low: 300,
        top: 4200,
      });
      note(later(room, 0.06), 659.26, 0.7, 0.08);
      note(later(room, 0.15), 987.77, 0.7, 0.15);
    },
  },
  /** Another project in the same window. */
  swap: {
    level: -8.1,
    draw(voice, { step, direction }) {
      const room = inRoom(voice, 0.12);
      swish(room, {
        path: [
          [0, 700],
          [0.09, 1900],
          [0.24, 1100],
        ],
        focus: 1.3,
        volume: 0.16,
        up: 0.08,
        down: 0.17,
        low: 350,
        top: 4600,
        pan: [0.5 * direction, -0.4 * direction],
      });
      note(later(room, 0.09), from(PROJECTS, step), 0.7, 0.14);
    },
  },
  /** The next thing to know: a soft bubble, and a note that climbs with every step. */
  next: {
    level: -6.7,
    draw(voice, { step }) {
      const room = inRoom(voice, 0.12);
      const pitch = from(SCALE.slice(2, 6), step);
      tone(room, {
        pitch: [
          [0, pitch * 0.5],
          [0.055, pitch],
        ],
        volume: 0.3,
        attack: 0.006,
        hold: 0.012,
        fall: 0.045,
      });
      const ring = later(room, 0.06);
      tone(ring, { pitch: pitch * 1.5, volume: 0.17, attack: 0.006, fall: 0.12 });
      tone(ring, { pitch: pitch * 3, volume: 0.02, attack: 0.006, fall: 0.05 });
    },
  },

  // ---- Things that move by themselves ----
  /** The mini-me pops up, bounces once, and sparkles. */
  me: {
    level: -2.5,
    draw(voice) {
      const room = inRoom(voice, 0.18);
      crispBubble(room, 0.66, 1.05);
      crispBubble(later(room, 0.15), 1.02, 0.42);
      note(later(room, 0.2), 1318.51, 0.3, 0.06);
      note(later(room, 0.265), 1760, 0.34, 0.13);
    },
  },
  /** The coin goes over: its edge ticks past, and it rings when it shows its face. */
  coin: {
    level: -13.7,
    cuts: ['coin'],
    apart: 90,
    draw(voice, { step, special }) {
      const room = inRoom(voice, 0.2);
      const lands = special ? 0.54 : 0.33;
      const ticks = [0.05, 0.12, 0.19, 0.26, 0.33, 0.4, 0.47].slice(0, special ? 7 : 4);
      swish(room, {
        path: [
          [0, 1800],
          [0.06, 3900],
          [0.2, 2400],
        ],
        focus: 1.6,
        volume: 0.13,
        up: 0.05,
        down: 0.16,
        low: 900,
        top: 8000,
      });
      ticks.forEach((at, index) =>
        strike(room, {
          at,
          pitch: 2850 + index * 160,
          volume: 0.05 + index * 0.008,
          partials: [
            [1, 1, 0.006],
            [1.52, 0.5, 0.004],
          ],
        }),
      );
      strike(room, {
        at: lands,
        pitch: from(SCALE, step) * 2,
        volume: 0.24,
        attack: 0.001,
        partials: [
          [1, 1, 0.15],
          [1.006, 0.7, 0.17],
          [2.76, 0.3, 0.06],
          [5.4, 0.1, 0.02],
        ],
      });
      strike(room, { at: lands, pitch: 900, volume: 0.12, partials: [[1, 1, 0.007]] });
    },
  },
  /** A toy block lands on the tower: a full knock and a small bounce, higher with every block. */
  block: {
    level: -2.2,
    draw(voice, { step }) {
      const room = inRoom(voice, 0.17);
      const pitch = BLOCKS[Math.min(BLOCKS.length - 1, step)]! * nearly(0.01);
      for (const [at, volume] of [
        [0, 1],
        [0.2, 0.2],
      ] as const) {
        strike(room, {
          at,
          pitch,
          volume: 0.62 * volume,
          partials: [
            [1, 1, 0.034],
            [2.76, 0.62, 0.022],
            [5.4, 0.36, 0.012],
            [8.9, 0.2, 0.006],
          ],
        });
        tone(room, {
          at,
          pitch: [
            [0, 190],
            [0.06, 96],
          ],
          volume: 0.34 * volume,
          attack: 0.002,
          fall: 0.05,
        });
        swish(room, {
          at,
          path: [
            [0, 3200],
            [0.03, 1500],
          ],
          focus: 0.7,
          volume: 0.12 * volume,
          up: 0.002,
          down: 0.03,
          low: 700,
        });
      }
    },
  },
  /** An award lands on its pedestal: small bells that climb along the shelf. */
  trophy: {
    level: -10.6,
    draw(voice, { step }) {
      const room = inRoom(voice, 0.24);
      strike(room, {
        pitch: from(BELLS, step),
        volume: 0.3,
        attack: 0.002,
        partials: [
          [1, 1, 0.16],
          [1.004, 0.5, 0.2],
          [2.76, 0.24, 0.07],
          [5.4, 0.08, 0.025],
        ],
      });
      strike(room, {
        pitch: 520,
        volume: 0.2,
        partials: [
          [1, 1, 0.012],
          [2.76, 0.4, 0.007],
        ],
      });
    },
  },
  /** Pressing the mini-me: three small reactions. */
  boop: {
    level: -10.7,
    draw(voice, { step }) {
      const pitch = nearly(0.04);
      pop(voice, 0.5);
      if (step % 3 === 0) {
        tone(voice, {
          at: 0.03,
          pitch: [
            [0, 340 * pitch],
            [0.1, 700 * pitch],
            [0.24, 560 * pitch],
          ],
          volume: 0.4,
          attack: 0.01,
          hold: 0.13,
          fall: 0.08,
          wobble: { hertz: 12, share: 0.07, from: 0.08 },
        });
      } else if (step % 3 === 1) {
        tone(voice, {
          at: 0.03,
          pitch: [
            [0, 760 * pitch],
            [0.09, 480 * pitch],
            [0.26, 840 * pitch],
          ],
          volume: 0.38,
          attack: 0.01,
          hold: 0.16,
          fall: 0.06,
          wobble: { hertz: 14, share: 0.05, from: 0.12 },
        });
      } else {
        tone(voice, {
          at: 0.03,
          pitch: [
            [0, 420 * pitch],
            [0.06, 720 * pitch],
          ],
          volume: 0.38,
          attack: 0.008,
          hold: 0.02,
          fall: 0.035,
        });
        tone(voice, {
          at: 0.15,
          pitch: [
            [0, 500 * pitch],
            [0.07, 930 * pitch],
          ],
          volume: 0.4,
          attack: 0.008,
          hold: 0.04,
          fall: 0.07,
          wobble: { hertz: 13, share: 0.05, from: 0.05 },
        });
      }
    },
  },
});

export type SoundName = keyof typeof sounds;

import type { Object3D } from 'three';
import { createCanvasTexture } from '../../lib/canvas-texture';
import { displayFont, monoFont } from '../../lib/fonts';
import { progress, smooth, TAU } from '../../lib/math';
import type { Motion, ScreenWords } from '.';
import { part, showOn } from './parts';

/** The two brackets move apart and back. */
export function animateCode(prop: Object3D): Motion {
  const left = part(prop, 'left');
  const right = part(prop, 'right');
  return (time) => {
    const distance = 0.6 + 0.028 * Math.sin(time * 2);
    left.position.x = -distance;
    right.position.x = distance;
  };
}

const LETTERS_PER_SECOND = 16;
const PAUSE_LETTERS = 40;
const GREEN = '#3cff8f';

/** The old terminal types a small program again and again. */
export function animateTerminal(prop: Object3D, { terminal }: ScreenWords): Motion {
  const program = terminal.join('\n');
  const screen = createCanvasTexture<[number, boolean]>(
    512,
    400,
    (context, width, height, letters, hasCursor) => {
      context.fillStyle = '#06130b';
      context.fillRect(0, 0, width, height);
      context.font = monoFont(31);
      context.fillStyle = GREEN;
      context.shadowColor = GREEN;
      context.shadowBlur = 10;
      const lines = program.slice(0, letters).split('\n');
      lines.forEach((line, index) => context.fillText(line, 30, 62 + index * 52));
      if (hasCursor) {
        const end = context.measureText(lines.at(-1) ?? '').width;
        context.fillRect(34 + end, 34 + (lines.length - 1) * 52, 16, 34);
      }
      context.shadowBlur = 0;
      context.fillStyle = 'rgb(0 0 0 / 0.22)';
      for (let y = 0; y < height; y += 4) context.fillRect(0, y, width, 1.5);
    },
  );
  showOn(part(prop, 'screen'), screen.texture);
  let shown = '';
  return (time) => {
    const typed = Math.floor((time * LETTERS_PER_SECOND) % (program.length + PAUSE_LETTERS));
    const letters = Math.min(program.length, typed);
    const hasCursor = Math.floor(time * 2.2) % 2 === 0;
    const key = `${letters}${hasCursor}`;
    if (key !== shown) screen.redraw(letters, hasCursor);
    shown = key;
  };
}

/** The key is pressed twice, then rests. */
export function animateKeycap(prop: Object3D): Motion {
  const cap = part(prop, 'cap');
  return (time) => {
    const beat = time % 4.2;
    const tap = (at: number) =>
      smooth(progress(beat, at, at + 0.09)) * (1 - smooth(progress(beat, at + 0.12, at + 0.3)));
    cap.position.y = -0.1 * Math.max(tap(2.9), tap(3.35));
  };
}

const COUNTDOWN_SECONDS = 5 * 3600 + 42 * 60 + 17;
const WINDOW_BUTTONS = ['#ff5c6e', '#ffc53d', '#5be6a2'];
const CODE_LINES: [x: number, length: number, color: string][] = [
  [34, 120, '#8f9bff'],
  [62, 210, '#5be6a2'],
  [62, 150, '#ffc53d'],
  [90, 180, '#c9d2f0'],
  [90, 120, '#ff8a9a'],
  [62, 90, '#5be6a2'],
  [34, 60, '#8f9bff'],
];

function drawCountdown(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  words: ScreenWords['laptop'],
  left: string,
  hasCursor: boolean,
) {
  const pill = (x: number, y: number, w: number, h: number, radius: number, color: string) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, w, h, radius);
    context.fill();
  };
  context.fillStyle = '#141b33';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#1d2747';
  context.fillRect(0, 0, width, 46);
  context.fillRect(0, height - 74, width, 74);
  WINDOW_BUTTONS.forEach((color, index) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(28 + index * 28, 23, 8, 0, TAU);
    context.fill();
  });
  CODE_LINES.forEach(([x, length, color], index) => pill(x, 82 + index * 36, length, 14, 7, color));
  if (hasCursor) pill(104, 78 + (CODE_LINES.length - 1) * 36, 5, 22, 0, '#ffffff');

  pill(338, 92, 330, 206, 26, '#b6ff3c');
  context.fillStyle = '#16210a';
  context.textAlign = 'center';
  context.font = displayFont(32, 700);
  context.fillText(words.timer, 503, 142);
  context.font = displayFont(66);
  context.fillText(left, 503, 218);
  pill(370, 250, 266, 18, 9, 'rgb(22 33 10 / 0.25)');
  pill(370, 250, 203, 18, 9, '#16210a');

  context.fillStyle = '#c9d2f0';
  context.textAlign = 'left';
  context.font = displayFont(30, 600);
  context.fillText(words.status, 34, height - 27);
}

const twoDigits = (value: number) => String(Math.floor(value)).padStart(2, '0');

/** The laptop counts down to the end of the hackathon. */
export function animateLaptop(prop: Object3D, { laptop }: ScreenWords): Motion {
  const screen = createCanvasTexture<[string, boolean]>(
    704,
    448,
    (context, width, height, left, hasCursor) =>
      drawCountdown(context, width, height, laptop, left, hasCursor),
  );
  showOn(part(prop, 'screen'), screen.texture);
  let shown = '';
  return (time) => {
    const seconds = COUNTDOWN_SECONDS - (Math.floor(time) % COUNTDOWN_SECONDS);
    const left = [seconds / 3600, (seconds / 60) % 60, seconds % 60].map(twoDigits).join(':');
    const hasCursor = time % 1 < 0.5;
    const key = `${left}${hasCursor}`;
    if (key !== shown) screen.redraw(left, hasCursor);
    shown = key;
  };
}

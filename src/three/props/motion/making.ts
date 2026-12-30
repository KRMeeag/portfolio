import { InstancedMesh, type Object3D } from 'three';
import { createCanvasTexture } from '../../lib/canvas-texture';
import { displayFont, monoFont } from '../../lib/fonts';
import { easeInOut, progress, smooth } from '../../lib/math';
import type { Motion } from '.';
import { part, showOn } from './parts';

const LCD_INK = '#0c2a3a';
const LCD_LIGHT = '#7fe3ff';

const PRINT_TIME = 10.5;
const ADMIRE_TIME = 1.9;
const CLEAR_TIME = 0.6;
const LAYER_HEIGHT = 0.0275;
const BED_Y = -0.405;

/** The printer builds a vase layer by layer, shows it, and starts again. */
export function animatePrinter(prop: Object3D): Motion {
  const bed = part(prop, 'bed');
  const gantry = part(prop, 'gantry');
  const head = part(prop, 'head');
  const fan = part(prop, 'fan');
  const layers = part(prop, 'vase').children[0];
  if (!(layers instanceof InstancedMesh)) throw new Error('The vase is not made of layers');
  const total = layers.count;
  layers.frustumCulled = false;

  const lcd = createCanvasTexture<[number]>(256, 96, (context, width, height, percent) => {
    context.fillStyle = LCD_LIGHT;
    context.fillRect(0, 0, width, height);
    context.fillStyle = LCD_INK;
    context.font = displayFont(50);
    context.fillText(`${percent}%`, 16, 52);
    context.fillRect(16, 66, width - 32, 14);
    context.fillStyle = LCD_LIGHT;
    const track = width - 38;
    context.fillRect(19 + (track * percent) / 100, 69, track * (1 - percent / 100), 8);
  });
  showOn(part(prop, 'screen'), lcd.texture);
  let shown = -1;

  return (time) => {
    const age = (time + 6) % (PRINT_TIME + ADMIRE_TIME + CLEAR_TIME);
    const isPrinting = age < PRINT_TIME;
    const cleared = progress(age, PRINT_TIME + ADMIRE_TIME, PRINT_TIME + ADMIRE_TIME + CLEAR_TIME);
    const done = isPrinting ? age / PRINT_TIME : 1 - cleared;
    const count = Math.max(1, Math.min(total, Math.ceil(done * total)));
    const work = isPrinting ? 1 : 0;
    layers.count = count;
    bed.position.z = work * Math.cos(time * 3.3) * 0.045;
    gantry.position.y = BED_Y + count * LAYER_HEIGHT + 0.29 + (1 - work) * 0.06;
    head.position.x = work * Math.sin(time * 4.4) * 0.17;
    fan.rotation.z = -time * 9;
    const percent = Math.round(done * 100);
    if (percent !== shown) lcd.redraw(percent);
    shown = percent;
  };
}

const STOPS = [25.4, 12.7, 31.75, 18];
const STOP_TIME = 3.4;
const UNITS_PER_MM = 0.0094;

/** The calipers slide from one size to the next and show it on their screen. */
export function animateCalipers(prop: Object3D): Motion {
  const slide = part(prop, 'slide');
  const rod = part(prop, 'rod');
  const lcd = createCanvasTexture<[string]>(320, 112, (context, width, height, size) => {
    context.fillStyle = '#c6d7ac';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#1d2617';
    context.textAlign = 'right';
    context.font = monoFont(76);
    context.fillText(size, width - 66, 84);
    context.font = displayFont(32, 700);
    context.fillText('mm', width - 8, 84);
  });
  showOn(part(prop, 'screen'), lcd.texture);
  let shown = '';

  return (time) => {
    const index = Math.floor(time / STOP_TIME);
    const from = STOPS[index % STOPS.length] ?? 0;
    const to = STOPS[(index + 1) % STOPS.length] ?? 0;
    const way = easeInOut(progress((time % STOP_TIME) / STOP_TIME, 0.62, 1));
    const millimetres = from + (to - from) * way;
    slide.position.x = -0.58 + millimetres * UNITS_PER_MM;
    rod.position.x = 1.02 + millimetres * UNITS_PER_MM;
    const isMoving = way > 0 && way < 1;
    const size = (isMoving ? Math.round(millimetres * 20) / 20 : millimetres).toFixed(2);
    if (size !== shown) lcd.redraw(size);
    shown = size;
  };
}

/** The glue gun squeezes out a drop, and the drop falls. */
export function animateGlueGun(prop: Object3D): Motion {
  const trigger = part(prop, 'trigger');
  const stick = part(prop, 'stick');
  const bead = part(prop, 'bead');
  return (time) => {
    const beat = (time * 0.42) % 1;
    const squeeze = smooth(progress(beat, 0, 0.18)) * (1 - smooth(progress(beat, 0.55, 0.8)));
    const grown = smooth(progress(beat, 0.05, 0.6));
    const fallen = progress(beat, 0.68, 1);
    const width = 0.45 + 0.6 * grown;
    trigger.position.x = 0.055 * squeeze;
    stick.position.x = 0.78 - 0.05 * squeeze;
    bead.position.set(-0.882, 0.235 - 0.05 * grown - 0.5 * fallen * fallen, 0);
    bead.scale
      .set(width, (0.45 + 0.95 * grown) * (1 + 0.3 * fallen), width)
      .multiplyScalar(1 - smooth(progress(beat, 0.86, 1)) + 1e-4);
  };
}

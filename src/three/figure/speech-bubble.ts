import { Sprite, SpriteMaterial, type Vector3 } from 'three';
import { createCanvasTexture } from '../lib/canvas-texture';
import { displayFont } from '../lib/fonts';
import { easeOutBack, progress } from '../lib/math';

const WIDTH = 512;
const HEIGHT = 256;
const TAIL = { x: 30, y: 246 };
const BOX = { x: 58, y: 16, height: 166, radius: 62, narrowest: 236, padding: 56 };
const FONT_SIZE = 92;
const LETTER_SPACING = '2.5px';
const WIDEST_WORD = 340;

/** Where the tail's tip goes, from the middle of the head, and how wide the bubble is. */
export type BubblePlace = { x: number; y: number; width: number };

function drawBubble(context: CanvasRenderingContext2D, word: string) {
  context.letterSpacing = LETTER_SPACING;
  context.font = displayFont(FONT_SIZE);
  const natural = context.measureText(word).width;
  const size = Math.floor(FONT_SIZE * Math.min(1, WIDEST_WORD / natural));
  context.font = displayFont(size);
  const width = Math.max(BOX.narrowest, Math.min(natural, WIDEST_WORD) + BOX.padding * 2);

  const outline = (dx: number, dy: number, color: string) => {
    const left = BOX.x + dx;
    const top = BOX.y + dy;
    const right = left + width;
    const bottom = top + BOX.height;
    context.beginPath();
    context.moveTo(left + BOX.radius, top);
    context.arcTo(right, top, right, bottom, BOX.radius);
    context.arcTo(right, bottom, left, bottom, BOX.radius);
    context.lineTo(left + 128, bottom);
    context.lineTo(TAIL.x + dx, TAIL.y + dy);
    context.lineTo(left + BOX.radius, bottom);
    context.arcTo(left, bottom, left, top, BOX.radius);
    context.arcTo(left, top, right, top, BOX.radius);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  };
  outline(9, 11, 'rgb(20 10 0 / 0.16)');
  outline(0, 0, '#ffffff');

  context.fillStyle = '#1b1410';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(word, BOX.x + width / 2, BOX.y + BOX.height / 2 + size * 0.04);
}

export function createSpeechBubble() {
  const { texture, redraw } = createCanvasTexture<[string]>(
    WIDTH,
    HEIGHT,
    (context, _width, _height, word) => drawBubble(context, word),
  );
  const material = new SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new Sprite(material);
  sprite.center.set(TAIL.x / WIDTH, 1 - TAIL.y / HEIGHT);
  sprite.renderOrder = 30;
  sprite.visible = false;

  let isOpen = false;
  let changedAt = 0;
  let now = 0;

  return {
    sprite,
    /** How big the bubble is right now, 0 to 1. */
    size: 0,
    say(word: string) {
      redraw(word);
      isOpen = true;
      changedAt = now;
      sprite.visible = true;
    },
    stop() {
      if (!isOpen) return;
      isOpen = false;
      changedAt = now;
    },
    clear() {
      isOpen = false;
      this.size = 0;
      sprite.visible = false;
    },
    update(time: number, head: Vector3, scale: number, place: BubblePlace, still: boolean) {
      now = time;
      if (!sprite.visible) return;
      const age = now - changedAt;
      const grown = still ? 1 : easeOutBack(progress(age, 0, 0.32));
      this.size = Math.max(0, isOpen ? grown : 1 - progress(age, 0, still ? 0.01 : 0.16));
      sprite.visible = isOpen || this.size > 0;
      const bob = still ? 0 : Math.sin(now * 2.6) * 0.03 * scale;
      const width = Math.max(1e-4, place.width * scale * this.size);
      sprite.position.set(head.x + place.x * scale, head.y + place.y * scale + bob, head.z + 1.2);
      sprite.scale.set(width, (width * HEIGHT) / WIDTH, 1);
    },
    dispose() {
      texture.dispose();
      material.dispose();
    },
  };
}

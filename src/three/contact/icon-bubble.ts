import { Sprite, SpriteMaterial, type Vector3 } from 'three';
import { createCanvasTexture } from '../lib/canvas-texture';
import { TAU } from '../lib/math';

const WIDTH = 640;
const HEIGHT = 340;
const TIP = { x: WIDTH - 24, y: 318 };
const BOX = { y: 14, width: 280, height: 214, radius: 76 };
const SHADOW = { x: 7, y: 10, color: 'rgb(20 10 0 / 0.16)' };
const ICON = { grid: 24, size: 126, sizeWithDots: 104, liftWithDots: 22 };
const DOTS = { count: 3, gap: 34, bottom: 36, big: 11, small: 9, pale: 0.28, perSecond: 3.4 };
const INK = '#231a0b';

export type BubbleIcon = {
  path: string;
  color: string;
  /** How far the tail stretches, so the bubble stays clear of the face. */
  reach: number;
  /** Three dots under the icon, for someone who is writing. */
  isWriting?: boolean;
};

function drawBubble(context: CanvasRenderingContext2D, icon: BubbleIcon, bigDot: number | null) {
  const { path, color, reach, isWriting } = icon;
  const left = TIP.x - reach - BOX.width;
  const right = left + BOX.width;
  const bottom = BOX.y + BOX.height;

  const outline = (dx: number, dy: number, paint: string) => {
    context.save();
    context.translate(dx, dy);
    context.beginPath();
    context.moveTo(left + BOX.radius, BOX.y);
    context.arcTo(right, BOX.y, right, bottom, BOX.radius);
    context.lineTo(right, bottom - 84);
    context.quadraticCurveTo(right + reach * 0.3, bottom + 10, TIP.x, TIP.y);
    context.quadraticCurveTo(right - 20 + reach * 0.1, bottom + 46, right - 84, bottom);
    context.arcTo(left, bottom, left, BOX.y, BOX.radius);
    context.arcTo(left, BOX.y, right, BOX.y, BOX.radius);
    context.closePath();
    context.lineJoin = 'round';
    context.lineWidth = 12;
    context.fillStyle = context.strokeStyle = paint;
    context.stroke();
    context.fill();
    context.restore();
  };
  outline(SHADOW.x, SHADOW.y, SHADOW.color);
  outline(0, 0, '#ffffff');

  const middle = left + BOX.width / 2;
  const size = isWriting ? ICON.sizeWithDots : ICON.size;
  const centre = BOX.y + BOX.height / 2 - (isWriting ? ICON.liftWithDots : 0);
  context.save();
  context.translate(middle - size / 2, centre - size / 2);
  context.scale(size / ICON.grid, size / ICON.grid);
  context.fillStyle = color;
  context.fill(new Path2D(path));
  context.restore();

  if (!isWriting) return;
  context.fillStyle = INK;
  for (let dot = 0; dot < DOTS.count; dot++) {
    const isBig = dot === bigDot;
    const x = middle + (dot - (DOTS.count - 1) / 2) * DOTS.gap;
    context.globalAlpha = isBig ? 1 : DOTS.pale;
    context.beginPath();
    context.arc(x, bottom - DOTS.bottom, isBig ? DOTS.big : DOTS.small, 0, TAU);
    context.fill();
  }
  context.globalAlpha = 1;
}

type Placement = {
  /** What the tail points at. */
  tip: Vector3;
  /** The size of the mini-me, and the width of the bubble in those. */
  scale: number;
  width: number;
  /** How far it is open, 0 to 1. */
  size: number;
};

/** A speech bubble with an icon in it instead of words. */
export function createIconBubble() {
  const { texture, redraw } = createCanvasTexture<[BubbleIcon, number | null]>(
    WIDTH,
    HEIGHT,
    (context, _width, _height, icon, bigDot) => drawBubble(context, icon, bigDot),
  );
  const material = new SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new Sprite(material);
  sprite.center.set(TIP.x / WIDTH, 1 - TIP.y / HEIGHT);
  sprite.renderOrder = 31;
  sprite.visible = false;

  let drawn: { icon: BubbleIcon; dot: number | null } | null = null;
  return {
    sprite,
    update(icon: BubbleIcon, { tip, scale, width, size }: Placement, now: number, still: boolean) {
      sprite.visible = size > 0.02;
      if (!sprite.visible) return;
      const isTyping = icon.isWriting && !still;
      const dot = isTyping ? Math.floor(now * DOTS.perSecond) % DOTS.count : null;
      if (drawn?.icon !== icon || drawn.dot !== dot) redraw(icon, dot);
      drawn = { icon, dot };
      const breath = still ? 1 : 1 + 0.025 * Math.sin(now * 3);
      const wide = width * scale * size * breath;
      sprite.position.set(tip.x - 0.05 * scale, tip.y + 0.03 * scale, tip.z + 0.5);
      sprite.scale.set(wide, (wide * HEIGHT) / WIDTH, 1);
    },
    dispose() {
      texture.dispose();
      material.dispose();
    },
  };
}

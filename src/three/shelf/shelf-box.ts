import { Color, Group, Mesh, MeshStandardMaterial, type CanvasTexture, type Object3D } from 'three';
import type { boxObjects } from '@/lib/content/options';
import { createCanvasTexture } from '../lib/canvas-texture';
import { displayFont } from '../lib/fonts';
import { loadModel } from '../lib/load-model';
import { reflectSoftbox } from '../lib/softbox';
import { TAU } from '../lib/math';
import { shelfModels } from '../models';

/** How a box is painted. `badge` is a round picture for the front, `side` the small print. */
export type BoxLook = {
  color: string;
  ink: string;
  badge: string;
  side: string;
  /** What rises out of it. A box without an object is still being built. */
  object?: (typeof boxObjects)[number];
};

const FRONT = { width: 1024, height: 944, badge: 660, lift: 6 };
const DOTS = { across: 10, down: 9, gap: 104, start: 56, radius: 11, opacity: 0.42 };
const SIDE = { width: 512, height: 219, baseline: 142, font: 104 };
/** How dark the dots and the inside of the box are, next to its own colour. */
const DOT_SHADE = 0.76;
const INSIDE_SHADE = 0.2;

const shade = (color: string, amount: number) => new Color(color).multiplyScalar(amount);

async function loadPicture(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return picture;
}

function drawFront(context: CanvasRenderingContext2D, color: string, badge?: HTMLImageElement) {
  context.fillStyle = shade(color, DOT_SHADE).getStyle();
  context.globalAlpha = DOTS.opacity;
  for (let column = 0; column < DOTS.across; column++) {
    for (let row = 0; row < DOTS.down; row++) {
      const x = DOTS.start + column * DOTS.gap + ((row % 2) * DOTS.gap) / 2;
      context.beginPath();
      context.arc(x, DOTS.start + row * DOTS.gap, DOTS.radius, 0, TAU);
      context.fill();
    }
  }
  context.globalAlpha = 1;
  if (!badge) return;
  const left = (FRONT.width - FRONT.badge) / 2;
  const top = (FRONT.height - FRONT.badge) / 2 - FRONT.lift;
  context.drawImage(badge, left, top, FRONT.badge, FRONT.badge);
}

function drawSide(context: CanvasRenderingContext2D, ink: string, words: string) {
  context.fillStyle = ink;
  context.textAlign = 'center';
  context.font = displayFont(SIDE.font);
  context.fillText(words, SIDE.width / 2, SIDE.baseline);
}

function print(parent: Object3D | undefined, map: CanvasTexture) {
  const material = new MeshStandardMaterial({ map, transparent: true, roughness: 0.55 });
  parent?.traverse((part) => {
    if (part instanceof Mesh) part.material = material;
  });
  return material;
}

/** Loads a box and paints it. */
export async function loadShelfBox({ color, ink, badge, side, object }: BoxLook) {
  const [box, picture, content] = await Promise.all([
    loadModel(shelfModels.box),
    // A box without its badge is still a box.
    loadPicture(badge).catch(() => undefined),
    object && loadModel(shelfModels[object]),
  ]);

  const shell = new MeshStandardMaterial({ color, roughness: 0.48 });
  const inside = new MeshStandardMaterial({ color: shade(color, INSIDE_SHADE), roughness: 0.95 });
  box.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const { name } = part.material as MeshStandardMaterial;
    if (name === 'shell') part.material = shell;
    if (name === 'shade') part.material = inside;
    part.receiveShadow = true;
  });

  const front = createCanvasTexture<[]>(FRONT.width, FRONT.height, (context) =>
    drawFront(context, color, picture),
  );
  const label = createCanvasTexture<[]>(SIDE.width, SIDE.height, (context) =>
    drawSide(context, ink, side),
  );
  front.redraw();
  label.redraw();
  const prints = [
    print(box.getObjectByName('front'), front.texture),
    print(box.getObjectByName('side'), label.texture),
  ];

  const band = box.getObjectByName('band');
  if (band) band.visible = !object;

  const lift = new Group();
  if (content) lift.add(content);
  const holder = new Group();
  box.add(lift);
  holder.add(box);
  reflectSoftbox(holder);

  return {
    holder,
    box,
    lid: box.getObjectByName('lid'),
    /** What rises out of the box. */
    content: lift,
    dispose() {
      for (const material of [shell, inside, ...prints]) material.dispose();
      front.texture.dispose();
      label.texture.dispose();
    },
  };
}

export type ShelfBox = Awaited<ReturnType<typeof loadShelfBox>>;

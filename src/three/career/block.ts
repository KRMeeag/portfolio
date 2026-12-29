import { Group, MeshStandardMaterial } from 'three';
import { createCanvasTexture } from '../lib/canvas-texture';
import { displayFont } from '../lib/fonts';
import { loadModel } from '../lib/load-model';
import { createPrint, repaint } from '../lib/repaint';
import { careerModels } from '../models';

export type BlockLook = { name: string; year: string; color: string; ink: string };

const FACE = { width: 1024, height: 300, side: 60, gap: 50 };
const YEAR = { size: 92, baseline: 200 };
/** A long name gets smaller until it fits. It stays in the middle of the block. */
const NAME = { size: 150, middle: 150, drop: 0.37 };

function drawFace(context: CanvasRenderingContext2D, { name, year, ink }: BlockLook) {
  context.fillStyle = ink;
  context.font = displayFont(YEAR.size, 700);
  context.textAlign = 'right';
  context.fillText(year, FACE.width - FACE.side, YEAR.baseline);
  const room = FACE.width - 2 * FACE.side - FACE.gap - context.measureText(year).width;

  context.font = displayFont(NAME.size);
  const { width } = context.measureText(name);
  const size = Math.floor(NAME.size * Math.min(1, room / width));
  context.font = displayFont(size);
  context.textAlign = 'left';
  context.fillText(name, FACE.side, NAME.middle + size * NAME.drop);
}

/** A toy block with a name and a year on the front. */
export async function loadBlock(look: BlockLook) {
  const block = await loadModel(careerModels.block);
  const face = createCanvasTexture<[]>(FACE.width, FACE.height, (context) =>
    drawFace(context, look),
  );
  face.redraw();
  const shell = new MeshStandardMaterial({ color: look.color, roughness: 0.42 });
  const print = createPrint(face.texture);
  repaint(block, { shell, print });

  const holder = new Group();
  holder.add(block);
  return {
    holder,
    dispose() {
      shell.dispose();
      print.dispose();
      face.texture.dispose();
    },
  };
}

import { CanvasTexture, SRGBColorSpace } from 'three';

type Draw<Args extends unknown[]> = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  ...args: Args
) => void;

/** A picture drawn with code. `redraw` paints it again, with new values if there are any. */
export function createCanvasTexture<Args extends unknown[]>(
  width: number,
  height: number,
  draw: Draw<Args>,
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return {
    texture,
    redraw(...args: Args) {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      draw(context, width, height, ...args);
      texture.needsUpdate = true;
    },
  };
}

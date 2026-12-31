import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { createCanvasTexture } from './canvas-texture';

type Options = { width: number; depth: number; color: string; opacity: number };

/** A soft dark spot on the floor under something. */
export function createSoftShadow({ width, depth, color, opacity }: Options) {
  const { texture, redraw } = createCanvasTexture<[]>(128, 128, (context, size) => {
    const middle = size / 2;
    const fade = context.createRadialGradient(middle, middle, 0, middle, middle, middle);
    fade.addColorStop(0, '#ffffff');
    fade.addColorStop(0.55, '#737373');
    fade.addColorStop(1, '#000000');
    context.fillStyle = fade;
    context.fillRect(0, 0, size, size);
  });
  redraw();
  const material = new MeshBasicMaterial({
    color,
    alphaMap: texture,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const spot = new Mesh(new PlaneGeometry(width, depth), material);
  spot.rotation.x = -Math.PI / 2;
  return spot;
}

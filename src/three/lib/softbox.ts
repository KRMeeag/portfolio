import {
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  RGBAFormat,
  Vector3,
  type Object3D,
} from 'three';
import { clamp, smooth, TAU } from './math';

const WIDTH = 256;
const HEIGHT = 128;
const LAMP = new Vector3(-0.42, 0.62, 0.66).normalize();
const STRENGTH = 0.46;

/** How bright the studio is in one direction: a grey room with one big lamp at the upper left. */
function brightness(direction: Vector3) {
  const { x, y, z } = direction;
  const facing = direction.dot(LAMP);
  const room = 0.34 + 0.4 * smooth(clamp((y + 0.7) / 1.4, 0, 1)) + 0.26 * Math.max(0, z);
  const glow = 0.75 * Math.max(0, facing) ** 3;
  const lamp = 5.2 * smooth(clamp((facing - 0.8) / 0.12, 0, 1));
  const shade = 1 - 0.42 * smooth(clamp((x * 0.75 - y * 0.55 + 0.1) / 0.9, 0, 1));
  return (room + glow + lamp) * shade;
}

let picture: DataTexture | undefined;

function softbox() {
  if (picture) return picture;
  const data = new Uint16Array(WIDTH * HEIGHT * 4);
  const direction = new Vector3();
  for (let row = 0; row < HEIGHT; row++) {
    const latitude = ((row + 0.5) / HEIGHT - 0.5) * Math.PI;
    for (let column = 0; column < WIDTH; column++) {
      const longitude = ((column + 0.5) / WIDTH - 0.5) * TAU;
      direction.set(
        Math.cos(longitude) * Math.cos(latitude),
        Math.sin(latitude),
        Math.sin(longitude) * Math.cos(latitude),
      );
      const value = brightness(direction);
      const pixel = [value * 1.02, value, value * 0.96, 1].map(DataUtils.toHalfFloat);
      data.set(pixel, (row * WIDTH + column) * 4);
    }
  }
  picture = new DataTexture(data, WIDTH, HEIGHT, RGBAFormat, HalfFloatType);
  picture.mapping = EquirectangularReflectionMapping;
  picture.colorSpace = LinearSRGBColorSpace;
  picture.magFilter = LinearFilter;
  picture.minFilter = LinearFilter;
  picture.wrapS = RepeatWrapping;
  picture.needsUpdate = true;
  return picture;
}

/** Lets an object reflect the studio lamp, which makes it look like a shiny toy. */
export function reflectSoftbox(object: Object3D) {
  object.traverse((part) => {
    if (!(part instanceof Mesh) || !(part.material instanceof MeshStandardMaterial)) return;
    part.material.envMap = softbox();
    part.material.envMapIntensity = STRENGTH;
  });
}

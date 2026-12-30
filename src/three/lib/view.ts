import { MathUtils, PerspectiveCamera, Vector3 } from 'three';

const FIELD_OF_VIEW = 30;

/** Half of what the camera sees, in height, for each unit of distance. */
export const HALF_VIEW = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));

/** Where the paper backdrop stands. Everything else is in front of it. */
export const WALL_Z = -1.9;

export function createCamera() {
  return new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100);
}

/** The point at depth `z` that shows at (`x`, `y`) of the picture, both from -1 to 1. */
export function pointInView(camera: PerspectiveCamera, x: number, y: number, z: number) {
  const half = HALF_VIEW * (camera.position.z - z);
  return new Vector3(x * half * camera.aspect, y * half, z);
}

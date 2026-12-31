import { Box3, MathUtils, PerspectiveCamera, Vector3, type Object3D } from 'three';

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

/** The share of the picture that things may fill, so nothing touches the edge. */
const FULL = 0.98;
const TRIES = 8;
const ends = ['min', 'max'] as const;

/** The corners of the space around some things. */
export function cornersOf(things: Object3D[]) {
  const space = new Box3();
  things.forEach((thing) => {
    thing.updateWorldMatrix(true, true);
    space.expandByObject(thing);
  });
  return ends.flatMap((x) =>
    ends.flatMap((y) => ends.map((z) => new Vector3(space[x].x, space[y].y, space[z].z))),
  );
}

/** Aims a camera from `nearest`, and moves it back until all the points are in the picture. */
export function stepBack(
  camera: PerspectiveCamera,
  points: Vector3[],
  nearest: number,
  aimFrom: (distance: number) => void,
) {
  let distance = nearest;
  for (let attempt = 0; attempt < TRIES; attempt++) {
    aimFrom(distance);
    camera.updateMatrixWorld();
    const places = points.map((point) => point.clone().project(camera));
    const reach = Math.max(...places.map(({ x, y }) => Math.max(Math.abs(x), Math.abs(y))));
    if (reach <= FULL) return;
    distance *= reach / FULL;
  }
}

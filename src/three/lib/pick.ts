import { Raycaster, Vector2, type Object3D, type PerspectiveCamera } from 'three';

const raycaster = new Raycaster();
const point = new Vector2();

/** Which of the objects is at a point of the picture, from -1 to 1. */
export function pick(camera: PerspectiveCamera, objects: Object3D[], x: number, y: number) {
  raycaster.setFromCamera(point.set(x, y), camera);
  let part: Object3D | null =
    raycaster.intersectObjects(objects.filter(({ visible }) => visible)).at(0)?.object ?? null;
  while (part && !objects.includes(part)) part = part.parent;
  return part ? objects.indexOf(part) : undefined;
}

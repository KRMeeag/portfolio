import type { MeshStandardMaterial } from 'three';
import { Mesh, type Object3D, type Texture } from 'three';

/** A moving part of a prop, by the name it has in the model file. */
export function part(prop: Object3D, name: string) {
  const found = prop.getObjectByName(name);
  if (!found) throw new Error(`The model has no part named "${name}"`);
  return found;
}

/** Parts that come in a row: `steam-0`, `steam-1` and so on. */
export function parts(prop: Object3D, name: string) {
  const found: Object3D[] = [];
  for (let next = prop.getObjectByName(`${name}-0`); next;) {
    found.push(next);
    next = prop.getObjectByName(`${name}-${found.length}`);
  }
  return found;
}

/** The first mesh in a part. */
function meshOf(object: Object3D) {
  let mesh: Mesh | undefined;
  object.traverse((child) => {
    if (!mesh && child instanceof Mesh) mesh = child;
  });
  if (!mesh) throw new Error(`"${object.name}" has nothing to draw`);
  return mesh;
}

/** The part's material, as its own copy so that changing it changes nothing else. */
export function ownMaterial(object: Object3D) {
  const mesh = meshOf(object);
  const material = (mesh.material as MeshStandardMaterial).clone();
  mesh.material = material;
  return material;
}

/** Shows a drawing on a part, for example on a screen. */
export function showOn(object: Object3D, texture: Texture) {
  const material = ownMaterial(object);
  material.map = texture;
  material.needsUpdate = true;
}

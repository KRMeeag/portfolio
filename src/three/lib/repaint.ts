import {
  Mesh,
  MeshStandardMaterial,
  type CanvasTexture,
  type Material,
  type Object3D,
} from 'three';

/** Swaps the materials of a model, or of one of its parts, by their names in the model file. */
export function repaint(model: Object3D | undefined, materials: Record<string, Material>) {
  model?.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const material = materials[(part.material as Material).name];
    if (material) part.material = material;
  });
}

/** For the places on a model where words or a picture go. They are named `print`. */
export const createPrint = (map: CanvasTexture) =>
  new MeshStandardMaterial({ map, transparent: true, roughness: 0.55 });

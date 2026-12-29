import { Mesh, MeshDepthMaterial, RGBADepthPacking, type Object3D } from 'three';
import { patchMaterial } from '../lib/patch-material';
import { shapePatches } from './load-figure';

/** Bends the shadow of a sleeve the same way as the sleeve. For scenes with one light. */
export function createSleeveShadow() {
  const plain = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  const bent = new Set<MeshDepthMaterial>();
  return {
    assign(outfit: Object3D) {
      outfit.traverse((part) => {
        if (!(part instanceof Mesh) || !part.castShadow) return;
        const patches = shapePatches(part);
        if (!patches.length) return;
        const material = patchMaterial(plain, patches);
        bent.add(material);
        part.customDepthMaterial = material;
      });
    },
    dispose() {
      bent.forEach((material) => material.dispose());
    },
  };
}

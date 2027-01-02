import { Mesh, type Group, type Material } from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { download } from '@/lib/download';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loaded = new Map<string, Promise<Group>>();

/** Notes saved in the model files that glTF has no setting for. */
function applyNotes(model: Group) {
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    part.castShadow = part.userData.shadow !== false;
    const material = part.material as Material;
    if (material.userData.toneMapped === false) material.toneMapped = false;
    // Glass seen from both sides would be drawn in two rounds, each with its own shader.
    material.forceSinglePass = true;
  });
  return model;
}

/**
 * Loads a model once and returns a new copy each time. Copies share their shapes and materials,
 * so clone a material before changing it.
 */
export async function loadModel(address: string) {
  let model = loaded.get(address);
  if (!model) {
    model = download(address)
      .then((file) => loader.parseAsync(file, ''))
      .then(({ scene }) => applyNotes(scene));
    loaded.set(address, model);
    // A failed download may work the next time.
    model.catch(() => loaded.delete(address));
  }
  return clone(await model) as Group;
}

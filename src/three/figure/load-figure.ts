import {
  BackSide,
  Group,
  Matrix4,
  Mesh,
  MeshDepthMaterial,
  SkinnedMesh,
  type Material,
  type Object3D,
  type Skeleton,
} from 'three';
import type { eyewear } from '@/lib/content/options';
import { loadModel } from '../lib/load-model';
import { patchInPlace, patchMaterial, type ShaderPatch } from '../lib/patch-material';
import { figureModel, outfitModels, type OutfitName } from '../models';
import { keepVolume } from './keep-volume';
import { FEET_Y, MODEL_SCALE, NECK_Z } from './measures';

export type EyewearName = (typeof eyewear)[number];

/** What the mini-me wears. */
export type Look = { outfit: OutfitName; eyewear: EyewearName };

function part(model: Object3D, name: string) {
  const found = model.getObjectByName(name);
  if (!found) throw new Error(`The mini-me's model has no part named "${name}"`);
  return found;
}

/**
 * Loads the mini-me. `patches` are added to every material, `onDress` runs for each new outfit.
 * Only one outfit is loaded at first; `prepare` loads another one.
 */
export async function loadFigure(
  look: Look,
  patches: ShaderPatch[],
  onDress: (outfit: Object3D) => void = () => {},
) {
  const model = await loadModel(figureModel);
  const root = new Group();
  const body = new Group();
  model.scale.setScalar(MODEL_SCALE);
  model.position.set(0, FEET_Y, NECK_Z);
  body.add(model);
  root.add(body);

  const materials = new Map<Material, Material>();
  const sleeveShadow = new MeshDepthMaterial();
  patchInPlace(sleeveShadow, [keepVolume]);
  const dress = (object: Object3D) => {
    object.traverse((mesh) => {
      if (!(mesh instanceof Mesh)) return;
      const source = mesh.material as Material;
      const isSleeve = Boolean(mesh.userData.sleeve);
      const material =
        materials.get(source) ??
        patchMaterial(source, [...(isSleeve ? [keepVolume] : []), ...patches]);
      if (isSleeve) {
        // It is seen from both sides, and only its back side casts a shadow, which bends with it.
        material.shadowSide = BackSide;
        mesh.customDepthMaterial = sleeveShadow;
      }
      materials.set(source, material);
      mesh.material = material;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
    });
    onDress(object);
  };

  const skin = part(model, 'skin') as SkinnedMesh;
  const bareHands = part(model, 'hands') as SkinnedMesh;
  const eyes = part(model, 'eyes');
  const glasses = (['round', 'square', 'goggles'] as const).map((name) => part(model, name));
  const hands = [bareHands];
  const outfits = new Map<OutfitName, Group>();

  /** Puts an outfit on the mini-me's own skeleton. */
  const fit = (source: Group, skeleton: Skeleton) => {
    const outfit = new Group();
    outfit.visible = false;
    outfit.userData = { ...source.children[0]?.userData, ...source.userData };
    const parts: Mesh[] = [];
    source.traverse((mesh) => {
      if (mesh instanceof Mesh) parts.push(mesh);
    });
    for (const mesh of parts) {
      outfit.add(mesh);
      if (!(mesh instanceof SkinnedMesh)) continue;
      mesh.bind(skeleton, new Matrix4());
      if (mesh.userData.hands) hands.push(mesh);
    }
    return outfit;
  };

  const loading = new Map<OutfitName, Promise<void>>();
  const prepare = ({ outfit: name }: Look) => {
    const started = loading.get(name);
    if (started) return started;
    const task = loadModel(outfitModels[name]).then((source) => {
      const outfit = fit(source, skin.skeleton);
      model.add(outfit);
      dress(outfit);
      outfits.set(name, outfit);
    });
    loading.set(name, task);
    task.catch(() => loading.delete(name));
    return task;
  };

  dress(model);
  eyes.traverse((mesh) => {
    mesh.receiveShadow = false;
  });
  await prepare(look);

  const rig = {
    root,
    body,
    model,
    hands,
    eyes,
    head: part(model, 'head'),
    headCentre: part(model, 'head-centre'),
    eyelids: [part(model, 'eye-left'), part(model, 'eye-right')],
    brow: part(model, 'brow'),
    armRight: part(model, 'arm-right'),
    sleeveRight: part(model, 'sleeve-right'),
    elbowRight: part(model, 'elbow-right'),
    wristRight: part(model, 'wrist-right'),
    armLeft: part(model, 'arm-left'),
    elbowLeft: part(model, 'elbow-left'),
    wristLeft: part(model, 'wrist-left'),
    prepare,
    isReady: (next: Look) => outfits.has(next.outfit),
    wear(next: Look) {
      const outfit = outfits.get(next.outfit);
      if (!outfit) return;
      outfits.forEach((each) => {
        each.visible = each === outfit;
      });
      glasses.forEach((each) => {
        each.visible = each.name === next.eyewear;
      });
      // An outfit with bare arms brings its own hands.
      bareHands.visible = !outfit.userData.ownHands;
    },
    dispose() {
      materials.forEach((material) => material.dispose());
      sleeveShadow.dispose();
    },
  };
  rig.wear(look);
  return rig;
}

export type FigureRig = Awaited<ReturnType<typeof loadFigure>>;

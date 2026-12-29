import { Group, Mesh } from 'three';
import { loadModel } from '../lib/load-model';
import { reflectSoftbox } from '../lib/softbox';
import { propModels, type PropName } from '../models';
import { motions, type ScreenWords } from './motion';
import { poses } from './poses';

/** Loads something that floats around the mini-me, ready to be put in a scene. */
export async function loadProp(name: PropName, words: ScreenWords) {
  const model = await loadModel(propModels[name]);
  reflectSoftbox(model);
  const move = motions[name]?.(model, words);
  const group = new Group();
  group.add(model);
  group.visible = false;
  group.traverse((part) => {
    if (part instanceof Mesh) part.receiveShadow = false;
  });
  return { group, pose: poses[name], move };
}

export type Prop = Awaited<ReturnType<typeof loadProp>>;

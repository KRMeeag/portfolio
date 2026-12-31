import { Group, InstancedMesh, Matrix4, Mesh, Vector3, type Object3D } from 'three';
import { loadModel } from '../lib/load-model';
import { careerModels } from '../models';

/** The height of one section of the mast. */
const SECTION = 0.42;
const SHORTEST_CABLE = 0.3;
/** The inside of the hook's bend, seen from the hook, where a load hangs. */
const BEND = -0.3;
const up = new Vector3(0, 1, 0);

/** Stacks copies of one section of the mast. Every second one is turned round, so the bars zigzag. */
function stackMast(section: Group, count: number) {
  const mast = new Group();
  section.updateMatrixWorld(true);
  const toSection = section.matrixWorld.clone().invert();
  const place = new Matrix4();
  section.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const own = toSection.clone().multiply(part.matrixWorld);
    const row = new InstancedMesh(part.geometry, part.material, count);
    row.castShadow = part.castShadow;
    for (let index = 0; index < count; index++) {
      place.makeRotationY((index % 2) * Math.PI).setPosition(0, index * SECTION, 0);
      row.setMatrixAt(index, place.multiply(own));
    }
    mast.add(row);
  });
  return mast;
}

/** A crane that is at least `height` tall, with a hook that hangs from its arm. */
export async function loadCrane(height: number) {
  const crane = await loadModel(careerModels.crane);
  const find = (name: string) => {
    const part = crane.getObjectByName(name);
    if (!part) throw new Error(`The crane has no ${name}`);
    return part as Group;
  };
  const [section, top, hook, cable, trolley] = [
    find('mast'),
    find('top'),
    find('hook'),
    find('cable'),
    find('trolley').position,
  ];
  const sections = Math.ceil(height / SECTION);
  const mast = stackMast(section, sections);
  crane.add(mast);
  section.removeFromParent();
  top.position.y = sections * SECTION;

  // A load hangs from here, so it swings with the hook.
  const bend = new Group();
  bend.position.y = BEND;
  hook.add(bend);

  const down = new Vector3();
  return {
    group: crane,
    /** Hangs something from the hook. Its origin goes into the bend of the hook. */
    carry(load: Object3D) {
      bend.add(load);
    },
    /** Lets the hook down by `length`, swung to one side. */
    hang(length: number, swing: number) {
      const cableLength = Math.max(SHORTEST_CABLE, length);
      down.set(Math.sin(swing), -Math.cos(swing), 0);
      hook.position.copy(trolley).addScaledVector(down, cableLength);
      hook.rotation.z = swing;
      cable.position.copy(trolley).addScaledVector(down, cableLength / 2);
      cable.scale.y = cableLength;
      cable.quaternion.setFromUnitVectors(up, down.negate());
    },
    dispose() {
      mast.children.forEach((row) => row instanceof InstancedMesh && row.dispose());
    },
  };
}

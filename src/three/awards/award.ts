import { Color, Group, Mesh, type MeshStandardMaterial, type Texture } from 'three';
import { createCanvasTexture } from '../lib/canvas-texture';
import { displayFont } from '../lib/fonts';
import { loadModel } from '../lib/load-model';
import { awardModelFiles, type AwardModelName } from '../models';

export type AwardLook = {
  kind: AwardModelName;
  /** Printed on a medal or a rosette. */
  label?: string;
  /** Of a rosette. */
  color?: string;
  /** Of the words printed on it. */
  ink?: string;
};

type Pose = {
  size: number;
  /** How high it floats over the pedestal. */
  height: number;
  /** Tips it towards the visitor. */
  tilt?: number;
  /** It has a front, so it sways where the others turn. */
  hasFront?: boolean;
  stands?: boolean;
};

const poses: Record<AwardModelName, Pose> = {
  trophy: { size: 1, height: 0.66 },
  medal: { size: 0.94, height: 0, hasFront: true, stands: true },
  rosette: { size: 0.72, height: 0.92, hasFront: true },
  cap: { size: 0.95, height: 0.6, tilt: 0.3 },
  star: { size: 0.9, height: 0.9, hasFront: true },
};

type Draw = (context: CanvasRenderingContext2D, size: number, look: AwardLook) => void;
type Face = { size: number; draw: Draw };

const MEDAL = { enamel: '#5b45b8', words: '#fff3d6' };
/** The first word is small and above the second, as in "NO. 2". One word is large. */
const drawMedal: Draw = (context, size, { label = '' }) => {
  context.fillStyle = MEDAL.enamel;
  context.fillRect(-size / 2, -size / 2, size, size);
  context.fillStyle = MEDAL.words;
  const [first = '', ...rest] = label.split(' ');
  const last = rest.join(' ');
  if (last) {
    context.font = displayFont(104);
    context.fillText(first, 0, -84);
  }
  context.font = displayFont(last ? 268 : 330);
  context.fillText(last || first, 0, last ? 136 : 116);
};

const ROSETTE = { middle: '#fff8ec', words: '#1c1537', color: '#3c4fd4', font: 60, room: 196 };
const drawRosette: Draw = (context, size, { label = '', ink = ROSETTE.words }) => {
  context.fillStyle = ROSETTE.middle;
  context.fillRect(-size / 2, -size / 2, size, size);
  context.fillStyle = ink;
  context.font = displayFont(ROSETTE.font);
  const { width } = context.measureText(label);
  const font = Math.floor(ROSETTE.font * Math.min(1, ROSETTE.room / width));
  context.font = displayFont(font);
  context.fillText(label, 0, font * 0.36);
};

const faces: Partial<Record<AwardModelName, Face>> = {
  medal: { size: 512, draw: drawMedal },
  rosette: { size: 256, draw: drawRosette },
};

/** The round face of the model is a quarter turn off, so the words are drawn sideways. */
function printFace({ size, draw }: Face, look: AwardLook) {
  const { texture, redraw } = createCanvasTexture<[]>(size, size, (context) => {
    context.save();
    context.translate(size / 2, size / 2);
    context.rotate(-Math.PI / 2);
    context.textAlign = 'center';
    draw(context, size, look);
    context.restore();
  });
  redraw();
  return texture;
}

/** Gives a model its own materials, painted in the colours of the award. */
function paint(model: Group, { color = ROSETTE.color }: AwardLook, face: Texture | undefined) {
  const own = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const shared = part.material as MeshStandardMaterial;
    const material = own.get(shared) ?? shared.clone();
    own.set(shared, material);
    part.material = material;
    part.receiveShadow = true;
    // The trophy is also in the hero, where it reflects a lamp.
    material.envMap = null;
    if (material.name === 'petal') material.color.set(color);
    if (material.name === 'petal-light') {
      material.color.set(color).lerp(new Color('#ffffff'), 0.35);
    }
    if (material.name === 'print' && face) material.map = face;
  });
  return [...own.values()];
}

/** Loads an award, ready to stand on its pedestal. */
export async function loadAward(look: AwardLook) {
  const model = await loadModel(awardModelFiles[look.kind]);
  const pose = poses[look.kind];
  const face = faces[look.kind];
  const texture = face && printFace(face, look);
  const materials = paint(model, look, texture);
  model.rotation.x = pose.tilt ?? 0;
  const group = new Group();
  group.add(model);
  return {
    group,
    pose,
    /** What hangs from the stand of a medal. */
    swing: model.getObjectByName('swing'),
    dispose() {
      materials.forEach((material) => material.dispose());
      texture?.dispose();
    },
  };
}

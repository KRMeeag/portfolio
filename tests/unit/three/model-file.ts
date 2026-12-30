import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BoxGeometry, InstancedMesh, Mesh, MeshStandardMaterial, Object3D } from 'three';

type ModelNode = {
  name?: string;
  children?: number[];
  mesh?: number;
  extensions?: Record<string, unknown>;
};
type Model = { scene?: number; scenes: { nodes: number[] }[]; nodes: ModelNode[] };

const HEADER_LENGTH = 12;
const CHUNK_HEADER_LENGTH = 8;

/** The description at the start of a .glb file. The shapes come after it. */
export function readModel(address: string): Model {
  const file = readFileSync(fileURLToPath(address));
  const start = HEADER_LENGTH + CHUNK_HEADER_LENGTH;
  const length = file.readUInt32LE(HEADER_LENGTH);
  return JSON.parse(file.toString('utf8', start, start + length)) as Model;
}

const material = new MeshStandardMaterial();
const box = new BoxGeometry();

function sketchNode({ mesh, extensions }: ModelNode): Object3D {
  if (mesh === undefined) return new Object3D();
  const isRow = extensions && 'EXT_mesh_gpu_instancing' in extensions;
  return isRow ? new InstancedMesh(box, material, 40) : new Mesh(box, material);
}

/** Builds the model's parts with the right names, and boxes in place of the real shapes. */
export function sketchModel(address: string) {
  const { nodes, scenes, scene = 0 } = readModel(address);
  const build = (index: number): Object3D => {
    const node = nodes[index];
    if (!node) throw new Error(`No node ${index}`);
    const part = sketchNode(node);
    part.name = node.name ?? '';
    for (const child of node.children ?? []) part.add(build(child));
    return part;
  };
  const model = new Object3D();
  for (const index of scenes[scene]?.nodes ?? []) model.add(build(index));
  return model;
}

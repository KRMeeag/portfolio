import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  BoxGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
  type BufferGeometry,
} from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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

const TEXTURE = /texture/i;

/** The real model, and the points of its shapes. */
export async function readShapes(address: string) {
  const file = readFileSync(fileURLToPath(address));
  const start = HEADER_LENGTH + CHUNK_HEADER_LENGTH;
  const end = start + file.readUInt32LE(HEADER_LENGTH);
  // Node can't read pictures, and the shapes don't need them.
  const model = JSON.parse(file.toString('utf8', start, end), (key, value: unknown) =>
    TEXTURE.test(key) || key === 'images' ? undefined : value,
  ) as object;
  const text = JSON.stringify({ ...model, extensionsRequired: ['EXT_meshopt_compression'] });
  const json = Buffer.from(text.padEnd(Math.ceil(text.length / 4) * 4));
  const header = Buffer.from(file.subarray(0, start));
  header.writeUInt32LE(start + json.length + file.length - end, 8);
  header.writeUInt32LE(json.length, HEADER_LENGTH);
  const whole = Uint8Array.from(Buffer.concat([header, json, file.subarray(end)])).buffer;

  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(whole, '');
  return { scene, points: pointsOf(scene) };
}

/** Every corner of every triangle, and the middle between them, where they are in the scene. */
export function pointsOf(thing: Object3D) {
  const points: Vector3[] = [];
  thing.updateWorldMatrix(true, true);
  thing.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const { attributes, index } = (part as Mesh<BufferGeometry>).geometry;
    const isRepeated = part instanceof InstancedMesh;
    for (let copy = 0; copy < (isRepeated ? part.count : 1); copy++) {
      const place = new Matrix4();
      if (isRepeated) part.getMatrixAt(copy, place);
      place.premultiply(part.matrixWorld);
      const corner = (at: number) =>
        new Vector3()
          .fromBufferAttribute(attributes.position!, index ? index.getX(at) : at)
          .applyMatrix4(place);
      for (let at = 0; at < (index ?? attributes.position!).count; at += 3) {
        const corners = [corner(at), corner(at + 1), corner(at + 2)] as const;
        const middle = new Vector3()
          .add(corners[0])
          .add(corners[1])
          .add(corners[2])
          .divideScalar(3);
        points.push(...corners, middle);
      }
    }
  });
  return points;
}

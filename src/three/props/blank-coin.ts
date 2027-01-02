import {
  BufferGeometry,
  Color,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type ColorRepresentation,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { loadModel } from '../lib/load-model';
import { repaint } from '../lib/repaint';
import { reflectSoftbox } from '../lib/softbox';
import { coinModel } from '../models';

/** The drawings are on a grid this wide. */
const GRID = 24;
const LOGO_WIDTH = 1.12;
const LOGO = { depth: 1.4, bevelThickness: 0.35, bevelSize: 0.14, bevelSegments: 2 };
const COIN_FRONT = 0.12;
/** The logo starts a little inside the coin, so there is no gap. */
const SUNK = 0.01;
const RIM_LIGHTER = 0.25;

/** Makes a drawing thick. `shapes` is what is inside an `<svg>`. */
export function pressLogo(shapes: string) {
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg">${shapes}</svg>`,
  );
  const outlines = paths.flatMap((path) => path.toShapes());
  const logo = new ExtrudeGeometry(outlines, { ...LOGO, curveSegments: 8 });
  // Drawings count downwards, 3D counts upwards.
  const size = LOGO_WIDTH / GRID;
  const place = new Matrix4().makeScale(size, -size, -size);
  return logo.applyMatrix4(place.setPosition((-GRID / 2) * size, (GRID / 2) * size, 0));
}

/** A coin with room for a logo on its face. */
export async function createCoin(color: ColorRepresentation) {
  const coin = await loadModel(coinModel);
  const face = new MeshStandardMaterial({ color, roughness: 0.42 });
  const rim = face.clone();
  rim.color.lerp(new Color('#ffffff'), RIM_LIGHTER);
  repaint(coin, { face, rim });

  const print = new MeshStandardMaterial({ roughness: 0.38 });
  const logo = new Mesh(new BufferGeometry(), print);
  logo.castShadow = true;
  const thickness = (LOGO.depth + LOGO.bevelThickness) * (LOGO_WIDTH / GRID);
  logo.position.z = COIN_FRONT + thickness - SUNK;

  const group = new Group();
  group.add(coin, logo);
  reflectSoftbox(group);

  return {
    group,
    /** Whoever made the logo throws it away. */
    show(shape: BufferGeometry, logoColor: ColorRepresentation) {
      logo.geometry = shape;
      print.color.set(logoColor);
    },
    dispose() {
      for (const material of [face, rim, print]) material.dispose();
    },
  };
}

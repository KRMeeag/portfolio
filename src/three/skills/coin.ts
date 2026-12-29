import { Color, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { download } from '@/lib/download';
import { skillLogos, type SkillIcon } from '@/lib/skill-logos';
import { loadModel } from '../lib/load-model';
import { repaint } from '../lib/repaint';
import { reflectSoftbox } from '../lib/softbox';
import { coinModel } from '../models';

const COIN = '#fff8ec';
/** The drawings are on a grid this wide. */
const GRID = 24;
const LOGO_WIDTH = 1.12;
const LOGO = { depth: 1.4, bevelThickness: 0.35, bevelSize: 0.14, bevelSegments: 2 };
const COIN_FRONT = 0.12;
/** The logo starts a little inside the coin, so there is no gap. */
const SUNK = 0.01;

/** Reads one drawing out of the file with all logos, and makes it thick. */
function pressLogo(drawings: Document, icon: SkillIcon) {
  const drawing = drawings.getElementById(icon);
  if (!drawing) throw new Error(`No logo for ${icon}`);
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg">${drawing.innerHTML}</svg>`,
  );
  const shapes = paths.flatMap((path) => path.toShapes());
  const logo = new ExtrudeGeometry(shapes, { ...LOGO, curveSegments: 8 });
  // Drawings count downwards, 3D counts upwards.
  logo.translate(-GRID / 2, -GRID / 2, 0);
  logo.rotateX(Math.PI);
  logo.scale(LOGO_WIDTH / GRID, LOGO_WIDTH / GRID, LOGO_WIDTH / GRID);
  return logo;
}

/** A coin that can show the logo of any skill. */
export async function loadCoin() {
  const [coin, file] = await Promise.all([loadModel(coinModel), download(skillLogos)]);
  const drawings = new DOMParser().parseFromString(new TextDecoder().decode(file), 'image/svg+xml');
  const logos = new Map<SkillIcon, ExtrudeGeometry>();

  const face = new MeshStandardMaterial({ color: COIN, roughness: 0.42 });
  const rim = face.clone();
  rim.color.lerp(new Color('#ffffff'), 0.25);
  repaint(coin, { face, rim });

  const print = new MeshStandardMaterial({ roughness: 0.38 });
  const logo = new Mesh(new ExtrudeGeometry(), print);
  const nothing = logo.geometry;
  logo.castShadow = true;
  const thickness = (LOGO.depth + LOGO.bevelThickness) * (LOGO_WIDTH / GRID);
  logo.position.z = COIN_FRONT + thickness - SUNK;

  const group = new Group();
  group.add(coin, logo);
  reflectSoftbox(group);

  return {
    group,
    show(icon: SkillIcon, color: string) {
      const shape = logos.get(icon) ?? pressLogo(drawings, icon);
      logos.set(icon, shape);
      logo.geometry = shape;
      print.color.set(color);
    },
    dispose() {
      for (const shape of [nothing, ...logos.values()]) shape.dispose();
      for (const material of [face, rim, print]) material.dispose();
    },
  };
}

import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';
import heroJson from '@/content/hero.json';
import { outfits, props } from '@/lib/content/options';
import {
  awardModelFiles,
  careerModels,
  contactModels,
  figureModel,
  outfitModels,
  propModels,
  shelfModels,
} from '@/three/models';
import { motions } from '@/three/props/motion';
import { poses } from '@/three/props/poses';
import { readModel, sketchModel } from './model-file';

vi.mock('@/three/lib/canvas-texture', () => ({
  createCanvasTexture: () => ({ texture: new Texture(), redraw: vi.fn() }),
}));

const folder = (name: string) =>
  readdirSync(fileURLToPath(new URL(`../../../src/three/models/${name}`, import.meta.url)))
    .map((file) => file.replace(/\.glb$/, ''))
    .sort();

/** The names of files that only one folder has: the trophy is a prop, and the cone is on the shelf. */
const filesIn = (name: string, models: Record<string, string>) =>
  Object.keys(models)
    .filter((key) => models[key]?.includes(`/models/${name}/`))
    .sort();

const names = (address: string) => readModel(address).nodes.map((node) => node.name);

describe('model files', () => {
  it('has one file for each outfit and each prop, and no other', () => {
    expect(folder('outfits')).toEqual([...outfits].sort());
    expect(folder('props')).toEqual([...props].sort());
    expect(Object.keys(poses).sort()).toEqual([...props].sort());
    expect(folder('shelf')).toEqual(Object.keys(shelfModels).sort());
    expect(folder('career')).toEqual(filesIn('career', careerModels));
    expect(folder('awards')).toEqual([...filesIn('awards', awardModelFiles), 'pedestal'].sort());
    expect(folder('contact')).toEqual(Object.keys(contactModels).sort());
  });

  it('has every part of the mini-me that moves', () => {
    expect(names(figureModel)).toEqual(
      expect.arrayContaining([
        'root',
        'head',
        'head-centre',
        'arm-right',
        'sleeve-right',
        'elbow-right',
        'wrist-right',
        'skin',
        'hands',
        'eyes',
        'eye-left',
        'eye-right',
        'brow',
        'round',
        'square',
        'goggles',
      ]),
    );
  });

  it.each(Object.entries(outfitModels))('%s fits the same skeleton', (_name, address) => {
    expect(names(address)).toEqual(expect.arrayContaining(['arm-right', 'elbow-right']));
  });
});

describe('the shelf', () => {
  it('has a box with a lid, a hazard band and two places to print on', () => {
    expect(names(shelfModels.box)).toEqual(
      expect.arrayContaining(['lid', 'band', 'front', 'side']),
    );
  });

  it('has a barrier with two lamps', () => {
    expect(names(shelfModels.barrier)).toEqual(expect.arrayContaining(['lamp-left', 'lamp-right']));
  });
});

describe('the sections after the shelf', () => {
  it('has a crane with a mast to stack and a hook on a cable', () => {
    expect(names(careerModels.crane)).toEqual(
      expect.arrayContaining(['foot', 'mast', 'top', 'hook', 'cable', 'trolley']),
    );
  });

  it('has a block to print on, a medal that swings and a laptop that opens', () => {
    expect(names(careerModels.block)).toContain('front');
    expect(names(awardModelFiles.medal)).toContain('swing');
    expect(names(contactModels.laptop)).toContain('lid');
  });
});

describe('moving props', () => {
  it.each(Object.entries(motions))('%s has the parts its motion needs', (name, animate) => {
    const prop = sketchModel(propModels[name as keyof typeof propModels]);
    const move = animate(prop, heroJson.screens);
    for (const time of [0, 0.7, 3, 6, 12.6, 400]) move(time);
    prop.updateMatrixWorld(true);
    prop.traverse((part) => {
      expect(part.matrixWorld.elements.every(Number.isFinite), part.name).toBe(true);
    });
  });
});

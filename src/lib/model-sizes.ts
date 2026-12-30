import 'server-only';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import type { Hero } from './content';

const sizeOf = (file: string) => statSync(join(process.cwd(), 'src/three/models', file)).size;

/** How many bytes of models a trait needs, with the mini-me itself. */
export const getModelBytes = ({ outfit, props }: Hero['traits'][number]) =>
  [
    'figure/figure.glb',
    `outfits/${outfit}.glb`,
    ...props.map((prop) => `props/${prop}.glb`),
  ].reduce((sum, file) => sum + sizeOf(file), 0);

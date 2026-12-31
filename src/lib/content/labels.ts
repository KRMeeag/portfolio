import type { z } from 'zod';
import type { schemas } from './schemas';

/** The words of ui.json, for parts that run in the browser and get them as props. */
export type Labels = z.output<(typeof schemas)['ui']>;

/** The words of explore.json. */
export type ExploreLabels = z.output<(typeof schemas)['explore']>;

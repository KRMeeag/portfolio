import type { skillIcons } from '@/lib/content/options';

export type SkillIcon = (typeof skillIcons)[number];

/** One file with a drawing for each skill. The page and the 3D coin both use it. */
export const skillLogos = '/images/skill-logos.svg';

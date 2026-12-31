import type { Project } from '@/lib/content';

export type Beats = Project['showAndTell'];

/** The four things to know about a project, in the order they are told. */
export const beatNames = ['what', 'contribution', 'how', 'result'] as const;

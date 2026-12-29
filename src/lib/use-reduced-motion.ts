'use client';

import { useMediaQuery } from './use-media-query';

/** Whether the visitor asked their device for less movement. */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

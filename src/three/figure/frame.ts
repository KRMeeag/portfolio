import type { PerspectiveCamera } from 'three';
import { HALF_VIEW } from '../lib/view';
import { CUT_Y, HAIR_TOP_Y } from './measures';

/** How far the lines of the entrance reach, in sizes of the mini-me. */
const LINES_REACH = 3.5;
const LINES_ROOM = 1.35;
const LINES_SIZE = 1.1;

/**
 * Where the top of the hair and the hips go, from 1 at the top of the picture to -1. `x` is the
 * same for left and right.
 */
export type Frame = { top: number; bottom: number; x?: number };

/** Where to put the mini-me, and how big, so it fills a part of the picture. */
export function placeInFrame({ top, bottom, x: across = 0 }: Frame, camera: PerspectiveCamera) {
  const half = HALF_VIEW * camera.position.z;
  const wide = half * camera.aspect;
  const scale = (half * (top - bottom)) / (HAIR_TOP_Y - CUT_Y);
  const x = across * wide;
  const room = Math.min(wide - Math.abs(x), half * LINES_ROOM);
  return {
    x,
    y: top * half - HAIR_TOP_Y * scale,
    scale,
    yaw: Math.atan2(-x, camera.position.z),
    lines: Math.min(1, room / (LINES_REACH * scale)) * LINES_SIZE,
  };
}

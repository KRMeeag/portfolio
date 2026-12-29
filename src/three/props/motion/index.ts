import type { Object3D } from 'three';
import type { PropName } from '../../models';
import { animateBadge, animateLoop, animateRack } from './cloud-work';
import { animateBoard, animateBreadboard, animateBulb, animateIron } from './electronics';
import { animateFish, animateMug, animateVolcano } from './home';
import { animateCalipers, animateGlueGun, animatePrinter } from './making';
import { animateCode, animateKeycap, animateLaptop, animateTerminal } from './screens';

/** Moves a prop's parts. It is called with the time in seconds. */
export type Motion = (time: number) => void;

/** The words on the props that have a screen. */
export type ScreenWords = {
  terminal: string[];
  laptop: { timer: string; status: string };
};

/** The props that do something. The others only float. */
export const motions: Partial<Record<PropName, (prop: Object3D, words: ScreenWords) => Motion>> = {
  code: animateCode,
  crt: animateTerminal,
  keycap: animateKeycap,
  laptop: animateLaptop,
  loop: animateLoop,
  cloud: animateBadge,
  rack: animateRack,
  printer: animatePrinter,
  calipers: animateCalipers,
  gluegun: animateGlueGun,
  iron: animateIron,
  breadboard: animateBreadboard,
  board: animateBoard,
  bulb: animateBulb,
  mug: animateMug,
  volcano: animateVolcano,
  fish: animateFish,
};

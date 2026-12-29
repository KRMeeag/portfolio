import type { PropName } from '../models';

/** How a prop is turned while it floats, in radians, so its best side shows, and its size. */
type Pose = { turn: [x: number, y: number, z: number]; size: number };

export const poses: Record<PropName, Pose> = {
  code: { turn: [0.16, 0.42, 0], size: 0.98 },
  crt: { turn: [0.1, -0.44, 0], size: 1.02 },
  keycap: { turn: [0.68, -0.5, 0], size: 0.96 },
  duck: { turn: [0.14, -0.6, 0], size: 0.94 },
  loop: { turn: [0.2, 0.26, 0.07], size: 0.96 },
  cloud: { turn: [0.1, -0.3, 0], size: 0.98 },
  rack: { turn: [0.12, 0.5, 0], size: 0.9 },
  container: { turn: [0.28, -0.62, 0.06], size: 0.98 },
  spool: { turn: [0.16, -0.62, 0.04], size: 0.88 },
  printer: { turn: [0.24, 0.52, 0], size: 0.86 },
  calipers: { turn: [0.12, -0.34, 0.3], size: 0.8 },
  gluegun: { turn: [0.1, 0.46, 0], size: 0.83 },
  iron: { turn: [0.2, 0.2, -1.05], size: 0.8 },
  breadboard: { turn: [0.92, -0.3, 0], size: 0.9 },
  board: { turn: [0.92, 0.42, -0.2], size: 0.96 },
  bulb: { turn: [0.1, 0, -0.12], size: 0.86 },
  trophy: { turn: [0.2, 0.3, 0], size: 0.84 },
  laptop: { turn: [0.3, -0.46, 0], size: 0.8 },
  pizza: { turn: [-0.3, -0.36, -0.36], size: 0.98 },
  can: { turn: [0.34, 0.12, 0.2], size: 0.98 },
  mug: { turn: [0.32, -0.36, 0], size: 0.98 },
  volcano: { turn: [0.62, 0, 0], size: 0.98 },
  lomi: { turn: [0.62, 0.16, 0], size: 0.95 },
  fish: { turn: [0.16, -0.35, 0.12], size: 0.96 },
};

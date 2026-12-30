import type { Object3D } from 'three';
import { progress, smooth } from '../../lib/math';
import { parts } from './parts';

type SteamOptions = {
  from: [x: number, y: number, z: number];
  /** The way it rises. */
  up?: [x: number, y: number];
  height: number;
  /** Puffs that finish their way per second. */
  speed: number;
  sway: number;
  /** How far the wind takes it to the side. */
  drift?: number;
};

/** Solid little clouds that swell as they climb, then shrink away. */
export function createSteam(prop: Object3D, options: SteamOptions) {
  const { from, up = [0, 1], height, speed, sway, drift = 0 } = options;
  const puffs = parts(prop, 'steam');
  return (time: number) => {
    puffs.forEach((puff, index) => {
      const way = (time * speed + index / puffs.length) % 1;
      const side = Math.sin(way * 7 + index * 2.3) * sway * (0.4 + way) + way * way * drift;
      puff.position.set(
        from[0] + up[0] * way * height + up[1] * side,
        from[1] + up[1] * way * height - up[0] * side,
        from[2],
      );
      const size = 0.45 + 0.85 * way + 0.18 * Math.sin(index * 2.9);
      const shown = smooth(progress(way, 0, 0.16)) * (1 - smooth(progress(way, 0.6, 1)));
      puff.scale.setScalar(Math.max(1e-4, size * shown));
    });
  };
}

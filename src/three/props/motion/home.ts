import type { Object3D } from 'three';
import type { Motion } from '.';
import { part } from './parts';
import { createSteam } from './steam';

const LAKE_RADIUS = 0.735;

export function animateMug(prop: Object3D): Motion {
  return createSteam(prop, {
    from: [0, 0.42, 0],
    up: [0.12, 0.99],
    height: 0.62,
    speed: 0.17,
    sway: 0.09,
  });
}

/** Taal: the crater steams and a small boat goes round the lake. */
export function animateVolcano(prop: Object3D): Motion {
  const boat = part(prop, 'boat');
  const steam = createSteam(prop, {
    from: [-0.06, 0.42, -0.1],
    height: 0.66,
    speed: 0.16,
    sway: 0.05,
    drift: 0.34,
  });
  return (time) => {
    steam(time);
    const angle = 0.9 - time * 0.12;
    boat.position.set(
      Math.cos(angle) * LAKE_RADIUS,
      0.004 + Math.sin(time * 2.1) * 0.004,
      Math.sin(angle) * LAKE_RADIUS,
    );
    boat.rotation.set(Math.sin(time * 1.7) * 0.06, Math.PI / 2 - angle, 0);
  };
}

export function animateFish(prop: Object3D): Motion {
  const tail = part(prop, 'tail');
  const fins = [part(prop, 'fin-left'), part(prop, 'fin-right')];
  return (time) => {
    tail.rotation.y = Math.sin(time * 5) * 0.36;
    fins.forEach((fin, index) => {
      fin.rotation.y = (-0.45 + 0.2 * Math.sin(time * 3.4)) * (index === 0 ? -1 : 1);
    });
  };
}

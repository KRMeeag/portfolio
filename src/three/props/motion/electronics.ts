import type { Object3D } from 'three';
import type { Motion } from '.';
import { ownMaterial, part, parts } from './parts';
import { createSteam } from './steam';

/** How far the iron is tilted when it floats, so its smoke still goes straight up. */
const IRON_TILT = -1.05;

export function animateIron(prop: Object3D): Motion {
  return createSteam(prop, {
    from: [0, -1, 0],
    up: [Math.sin(IRON_TILT), Math.cos(IRON_TILT)],
    height: 0.62,
    speed: 0.24,
    sway: 0.06,
  });
}

function animateLight(prop: Object3D, isOn: (time: number) => boolean, on: number, off: number) {
  const light = ownMaterial(part(prop, 'light'));
  return (time: number) => {
    light.emissiveIntensity = isOn(time) ? on : off;
  };
}

export function animateBreadboard(prop: Object3D): Motion {
  return animateLight(prop, (time) => Math.sin(time * 5) > 0, 1.7, 0.05);
}

export function animateBoard(prop: Object3D): Motion {
  return animateLight(prop, (time) => Math.sin(time * 2.3) > 0.2, 2.2, 0.15);
}

/** The bulb glows, and its Wi-Fi waves light up one after another. */
export function animateBulb(prop: Object3D): Motion {
  const glow = ownMaterial(part(prop, 'glow'));
  const waves = parts(prop, 'wave').map((wave) => {
    const material = ownMaterial(wave);
    material.transparent = true;
    return material;
  });
  return (time) => {
    glow.emissiveIntensity = 0.48 + 0.14 * Math.sin(time * 1.6);
    waves.forEach((wave, index) => {
      wave.opacity = 0.3 + 0.7 * Math.max(0, Math.sin(time * 3 - index * 0.9));
    });
  };
}

import { CatmullRomCurve3, Vector3, type Object3D } from 'three';
import { clamp, progress, TAU } from '../../lib/math';
import type { Motion } from '.';
import { ownMaterial, part, parts } from './parts';

const TRACK = { size: 0.8, depth: 0.17, thickness: 0.135, laps: 0.045 };

/** A point on the track: a figure of eight that crosses itself. */
function trackPoint(angle: number) {
  const sine = Math.sin(angle);
  const divide = 1 + sine * sine;
  return new Vector3(
    (TRACK.size * Math.cos(angle)) / divide,
    (1.06 * TRACK.size * sine * Math.cos(angle)) / divide,
    TRACK.depth * sine,
  );
}

/** Build, ship, run: arrows that go round the track. */
export function animateLoop(prop: Object3D): Motion {
  const arrows = parts(prop, 'arrow');
  const points = Array.from({ length: 120 }, (_, index) => trackPoint((index / 120) * TAU));
  const track = new CatmullRomCurve3(points, true);
  const point = new Vector3();
  const direction = new Vector3();
  return (time) => {
    arrows.forEach((arrow, index) => {
      const at = (index / arrows.length + time * TRACK.laps) % 1;
      track.getPointAt(at, point);
      track.getTangentAt(at, direction);
      arrow.position.set(point.x, point.y, point.z + TRACK.thickness - 0.006);
      arrow.rotation.set(
        0,
        -Math.asin(clamp(direction.z, -1, 1)),
        Math.atan2(direction.y, direction.x),
      );
    });
  };
}

/** The deploy went through: the tick on the cloud's badge jumps now and then. */
export function animateBadge(prop: Object3D): Motion {
  const small = part(prop, 'small');
  const badge = part(prop, 'badge');
  const check = part(prop, 'check');
  return (time) => {
    const beat = progress(time % 5, 0, 0.5);
    small.position.x = -0.68 + 0.05 * Math.sin(time * 0.7);
    badge.scale.setScalar(1 + 0.12 * Math.sin(beat * Math.PI));
    check.rotation.z = 0.16 * Math.sin(beat * TAU) * (1 - beat);
  };
}

/** The lights on the server blink, each at its own speed. */
export function animateRack(prop: Object3D): Motion {
  const lights = parts(prop, 'light').map((light, index) => {
    const unit = Math.floor(index / 2);
    const isSecond = index % 2 === 1;
    return {
      material: ownMaterial(light),
      speed: 3 + ((unit * 7 + (isSecond ? 5 : 0)) % 6) * 1.3,
      delay: unit * 1.7 + (isSecond ? 2.3 : 0),
      level: isSecond ? 0.55 : -0.2,
    };
  });
  return (time) => {
    for (const { material, speed, delay, level } of lights) {
      material.emissiveIntensity = Math.sin(time * speed + delay) > level ? 2.4 : 0.15;
    }
  };
}

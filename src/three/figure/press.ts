import { Vector3, type Camera, type Object3D } from 'three';
import { easeOutCubic, progress, TAU } from '../lib/math';
import type { ShaderPatch } from '../lib/patch-material';
import { createBurst } from './burst';

const RADIUS = 0.3;
const PRESS_TIME = 0.08;
const TOTAL_TIME = 1.1;
const LINES = {
  count: 9,
  widths: [0.065, 0.05],
  color: '#fff8ec',
  turn: 0.2,
  segments: 6,
  onTop: true,
} satisfies Parameters<typeof createBurst>[0];

const UNIFORMS = `
uniform vec3 pressPoint;
uniform vec3 pressDirection;
uniform vec3 pressAmount; // depth, 1 / radius squared, pinch
`;
const DENT = `
{
	vec3 offset = mvPosition.xyz - pressPoint;
	float spread = dot( offset, offset ) * pressAmount.y;
	float weight = exp( -spread );
	float depth = pressAmount.x * ( 1.0 - 0.75 * spread ) * weight;
	vec3 sideways = offset - pressDirection * dot( offset, pressDirection );
	mvPosition.xyz += pressDirection * depth - sideways * pressAmount.z * weight;
	#ifndef FLAT_SHADED
	vec3 slope = pressAmount.x * ( 0.75 * spread - 1.75 ) * weight * 2.0 * pressAmount.y * offset;
	vNormal = normalize( vNormal - slope * dot( pressDirection, vNormal ) );
	#endif
	gl_Position = projectionMatrix * mvPosition;
}
`;

/** A click pushes the mini-me in where it was clicked, and only there. It springs back like rubber. */
export function createPress(figure: Object3D) {
  const uniforms = {
    pressPoint: { value: new Vector3() },
    pressDirection: { value: new Vector3(0, 0, -1) },
    pressAmount: { value: new Vector3(0, 1, 0) },
  };
  const patch: ShaderPatch = {
    key: 'press',
    apply(shader) {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `${UNIFORMS}${shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>\n${DENT}`,
      )}`;
    },
  };
  const burst = createBurst(LINES);
  const spot = new Vector3();
  const world = new Vector3();
  let startedAt: number | null = null;

  const clear = () => {
    startedAt = null;
    uniforms.pressAmount.value.set(0, 1, 0);
    burst.group.visible = false;
  };

  return {
    patch,
    group: burst.group,
    clear,
    dispose: burst.dispose,
    /** `point` is where the click landed, in the scene. */
    start(point: Vector3, now: number) {
      spot.copy(point);
      figure.worldToLocal(spot);
      startedAt = now;
    },
    update(now: number, camera: Camera, size: number) {
      if (startedAt === null) return;
      const age = now - startedAt;
      if (age > TOTAL_TIME) {
        clear();
        return;
      }
      const radius = RADIUS * size;
      const after = age - PRESS_TIME;
      const depth =
        after < 0
          ? easeOutCubic(age / PRESS_TIME)
          : Math.exp(-4.6 * after) * Math.cos((after * TAU) / 0.3);

      figure.localToWorld(world.copy(spot));
      uniforms.pressPoint.value.copy(world).applyMatrix4(camera.matrixWorldInverse);
      uniforms.pressDirection.value.copy(uniforms.pressPoint.value).normalize();
      uniforms.pressAmount.value.set(
        0.5 * radius * depth,
        1 / radius ** 2,
        (depth > 0 ? 0.46 : 0.62) * depth,
      );

      const out = progress(age, 0.02, 0.4);
      burst.group.visible = out > 0 && out < 1;
      burst.group.position.copy(world);
      burst.group.quaternion.copy(camera.quaternion);
      for (const { line, long } of burst.lines) {
        const length = (long ? 0.6 : 0.42) * Math.sin(Math.PI * (0.2 + out * 0.8));
        line.position.y = radius * (0.72 + 0.72 * easeOutCubic(out));
        line.scale.set(radius * 1.5 * (1 - 0.4 * out), Math.max(1e-4, radius * length), 1);
      }
    },
  };
}

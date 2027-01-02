import { Vector3 } from 'three';
import type { ShaderPatch } from './patch-material';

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

/** A soft round dent in everything that has the patch. There is none until the first `push`. */
export function createDent() {
  const uniforms = {
    pressPoint: { value: new Vector3() },
    pressDirection: { value: new Vector3(0, 0, -1) },
    pressAmount: { value: new Vector3(0, 1, 0) },
  };
  const patch: ShaderPatch = {
    key: 'dent',
    apply(shader) {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `${UNIFORMS}${shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>\n${DENT}`,
      )}`;
    },
  };
  return {
    patch,
    /** `point` is where it is from the camera. It goes in the way the camera looks at it. */
    push(
      point: Vector3,
      { depth, radius, pinch }: { depth: number; radius: number; pinch: number },
    ) {
      uniforms.pressPoint.value.copy(point);
      uniforms.pressDirection.value.copy(point).normalize();
      uniforms.pressAmount.value.set(depth, 1 / radius ** 2, pinch);
    },
    clear() {
      uniforms.pressAmount.value.set(0, 1, 0);
    },
  };
}

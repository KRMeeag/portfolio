import type { Material, WebGLProgramParametersWithUniforms } from 'three';

/** A small change to a material's shader. `key` tells three.js which materials can share a program. */
export type ShaderPatch = {
  key: string;
  apply: (shader: WebGLProgramParametersWithUniforms) => void;
};

/** Copies a material and changes the copy's shader. */
export function patchMaterial<T extends Material>(source: T, patches: ShaderPatch[]): T {
  const material = source.clone();
  material.onBeforeCompile = (shader) => patches.forEach((patch) => patch.apply(shader));
  material.customProgramCacheKey = () => patches.map((patch) => patch.key).join('+');
  return material;
}

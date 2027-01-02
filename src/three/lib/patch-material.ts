import type { Material, WebGLProgramParametersWithUniforms } from 'three';

/** A small change to a material's shader. `key` tells three.js which materials can share a program. */
export type ShaderPatch = {
  key: string;
  apply: (shader: WebGLProgramParametersWithUniforms) => void;
};

/** Changes a material's shader. It has to happen before the material is drawn. */
export function patchInPlace(material: Material, patches: ShaderPatch[]) {
  material.onBeforeCompile = (shader) => patches.forEach((patch) => patch.apply(shader));
  material.customProgramCacheKey = () => patches.map((patch) => patch.key).join('+');
}

/** Copies a material and changes the copy's shader. */
export function patchMaterial<T extends Material>(source: T, patches: ShaderPatch[]): T {
  const material = source.clone();
  patchInPlace(material, patches);
  return material;
}

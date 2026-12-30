import { Mesh, MeshDepthMaterial, RGBADepthPacking, type Object3D, type SpotLight } from 'three';
import { patchMaterial, type ShaderPatch } from './patch-material';

type Caster = 'figure' | 'prop';

/**
 * Decides which light casts whose shadow: the flash for floating objects, the key light for the
 * mini-me. three.js can't do this by itself, so each kind gets a depth material that skips drawing
 * in the other light's shadow map.
 */
export function createShadowSplit(flash: SpotLight) {
  const skip = { figure: { value: false }, prop: { value: false } };

  const skipPatch = (caster: Caster): ShaderPatch => ({
    key: `skip-${caster}`,
    apply(shader) {
      shader.uniforms.skipShadow = skip[caster];
      shader.fragmentShader = `uniform bool skipShadow;\n${shader.fragmentShader.replace(
        'void main() {',
        'void main() {\n\tif ( skipShadow ) discard;',
      )}`;
    },
  });
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  const materials = new Map<string, MeshDepthMaterial>();

  return {
    /** `patches` are the changes to the object's own shape, so its shadow has the same shape. */
    assign(object: Object3D, caster: Caster, patches: (part: Mesh) => ShaderPatch[] = () => []) {
      object.traverse((part) => {
        if (!(part instanceof Mesh) || !part.castShadow) return;
        const all = [skipPatch(caster), ...patches(part)];
        const key = all.map((patch) => patch.key).join('+');
        const material = materials.get(key) ?? patchMaterial(depth, all);
        materials.set(key, material);
        part.customDepthMaterial = material;
        part.onBeforeShadow = (_renderer, _object, _camera, shadowCamera) => {
          const isFlash = shadowCamera === flash.shadow.camera;
          skip.prop.value = !isFlash;
          skip.figure.value = isFlash;
        };
      });
    },
    dispose() {
      materials.forEach((material) => material.dispose());
    },
  };
}

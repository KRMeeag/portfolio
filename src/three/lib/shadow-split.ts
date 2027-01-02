import { Mesh, type Object3D, type SpotLight } from 'three';

type Caster = 'figure' | 'prop';

/**
 * Decides which light casts whose shadow: the flash for floating objects, the key light for the
 * mini-me. three.js can't do this by itself, so an object leaves no mark in the other light's
 * shadow map.
 */
export function createShadowSplit(flash: SpotLight) {
  return {
    assign(object: Object3D, caster: Caster) {
      object.traverse((part) => {
        if (!(part instanceof Mesh) || !part.castShadow) return;
        part.onBeforeShadow = (_renderer, _object, _camera, shadowCamera, _geometry, depth) => {
          const isFlash = shadowCamera === flash.shadow.camera;
          depth.depthWrite = isFlash === (caster === 'prop');
        };
        // Other objects use the same material.
        part.onAfterShadow = (_renderer, _object, _camera, _shadowCamera, _geometry, depth) => {
          depth.depthWrite = true;
        };
      });
    },
  };
}

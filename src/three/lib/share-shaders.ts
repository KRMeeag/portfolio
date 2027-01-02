import {
  DataTexture,
  Material,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Mesh,
  type Sprite,
} from 'three';
import { createDent } from './dent';
import { patchInPlace } from './patch-material';

/** One white pixel. As the picture on a surface, it changes nothing. */
const white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.needsUpdate = true;
const noDent = createDent().patch;

/**
 * Each mix of settings needs its own shader, and building one takes a phone a moment. So a surface
 * without a picture gets a white one, and what can't be dented gets a dent of nothing: it looks the
 * same, and it uses a shader that something else needs too. Call this before the first draw.
 */
export function shareShaders({ material: own }: Mesh | Sprite) {
  for (const material of [own].flat()) {
    const isLit = material instanceof MeshStandardMaterial;
    if (!isLit && !(material instanceof MeshBasicMaterial)) continue;
    material.map ??= white;
    const isPatched = material.customProgramCacheKey !== Material.prototype.customProgramCacheKey;
    if (isLit && !isPatched) patchInPlace(material, [noDent]);
  }
}

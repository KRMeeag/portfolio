import {
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PlaneGeometry,
  ShadowMaterial,
  SpotLight,
  type PerspectiveCamera,
  type Scene,
  type Texture,
} from 'three';
import { approach } from './math';
import { HALF_VIEW, WALL_Z } from './view';

const ROOM_STRENGTH = 0.55;
const KEY_OFFSET = [-2.6, 8.5, 9] as const;
const KEY_REACH = 9;
const RIM_STRENGTH = 0.9;
const FLASH_OFFSET = { x: -0.071, y: 0.104 };
const COLOR_CHANGE_RATE = 6;
const SHADOW_OPACITY = 0.34;

type LightOptions = {
  room: Texture;
  /** Leave it out when this light should cast no shadows. */
  shadowSize?: number;
  /** How far from the middle the shadows go. A smaller reach makes sharper shadows. */
  reach?: number;
  /** The depth of the things to light. */
  z?: number;
  rim?: number;
};

/**
 * The light every scene shares: a soft room, a warm key light from the upper left that casts the
 * shadows, and a cool light from behind.
 */
export function createLights(scene: Scene, options: LightOptions) {
  const { room, shadowSize, reach = KEY_REACH, z = 0, rim: strength = RIM_STRENGTH } = options;
  scene.environment = room;
  scene.environmentIntensity = ROOM_STRENGTH;

  const key = new DirectionalLight('#fff6ea', 2.4);
  key.position.set(KEY_OFFSET[0], KEY_OFFSET[1], KEY_OFFSET[2] + z);
  key.target.position.z = z;
  // Without shadows it still has an empty shadow map. Scenes with the same kinds of light share shaders.
  key.castShadow = true;
  key.shadow.autoUpdate = shadowSize !== undefined;
  key.shadow.needsUpdate = true;
  key.shadow.mapSize.setScalar(shadowSize ?? 1);
  Object.assign(key.shadow.camera, {
    left: -reach,
    right: reach,
    top: reach,
    bottom: -reach,
    near: 1,
    far: shadowSize ? 40 : 1.01,
  });
  key.shadow.radius = 2;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;

  const rim = new DirectionalLight('#ffffff', strength);
  rim.position.set(6, 3, -6);
  scene.add(new HemisphereLight('#ffffff', '#6b5a48', 0.85), key, key.target, rim);
  return { dispose: () => key.dispose() };
}

/** A floor that only shows the shadows on it. */
export function createFloorShadow(scene: Scene, { y, opacity }: { y: number; opacity: number }) {
  const shadows = new ShadowMaterial({ color: '#000000', opacity });
  const floor = new Mesh(new PlaneGeometry(60, 40), shadows);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = y;
  floor.receiveShadow = true;
  scene.add(floor);
  return {
    dispose() {
      floor.geometry.dispose();
      shadows.dispose();
    },
  };
}

type StudioOptions = LightOptions & { shadowColor: string; shadowOpacity?: number };

/**
 * The lights, and a paper wall that only shows shadows. The colour of the paper is the page's own
 * background.
 */
export function createStudio(scene: Scene, options: StudioOptions) {
  const { shadowColor, shadowOpacity = SHADOW_OPACITY } = options;
  const lights = createLights(scene, options);

  const paper = new ShadowMaterial({ color: shadowColor, opacity: shadowOpacity });
  const wall = new Mesh(new PlaneGeometry(80, 60), paper);
  wall.position.z = WALL_Z;
  wall.receiveShadow = true;
  scene.add(wall);

  const target = new Color(shadowColor);
  return {
    wall,
    paper,
    setShadowColor(color: string) {
      target.set(color);
    },
    update(dt: number) {
      paper.color.lerp(target, approach(COLOR_CHANGE_RATE, dt));
    },
    dispose() {
      lights.dispose();
      wall.geometry.dispose();
      paper.dispose();
    },
  };
}

/**
 * A flash just above and left of the camera. It adds no light: it only drops the shadow of each
 * floating object on the wall, a short and even distance away wherever the object floats.
 */
export function createFlash(scene: Scene, shadowSize: number) {
  const flash = new SpotLight('#ffffff', 0, 0, 0.55, 0, 0);
  flash.castShadow = true;
  flash.shadow.mapSize.set(shadowSize, shadowSize);
  flash.shadow.camera.near = 2;
  flash.shadow.camera.far = 45;
  flash.shadow.bias = -0.0008;
  flash.shadow.normalBias = 0.02;
  flash.target.position.set(0, 0, WALL_Z);
  scene.add(flash, flash.target);
  return {
    light: flash,
    /** Keeps the flash next to the camera and wide enough for the whole picture. */
    follow(camera: PerspectiveCamera) {
      const distance = camera.position.z;
      const toWall = distance - WALL_Z;
      const half = HALF_VIEW * toWall;
      flash.position.set(FLASH_OFFSET.x * distance, FLASH_OFFSET.y * distance, distance);
      flash.angle = Math.min(
        1.1,
        Math.atan(Math.hypot(half * camera.aspect, half) / toWall) + 0.08,
      );
    },
  };
}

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
const KEY_POSITION = [-2.6, 8.5, 9] as const;
const KEY_REACH = 9;
const FLASH_OFFSET = { x: -0.071, y: 0.104 };
const COLOR_CHANGE_RATE = 6;

type StudioOptions = {
  room: Texture;
  shadowColor: string;
  shadowSize: number;
  shadowOpacity?: number;
};

/**
 * The light every scene shares: a soft room, a warm key light from the upper left that casts the
 * mini-me's shadow, a cool light from behind, and a paper wall that only shows shadows. The colour
 * of the paper is the page's own background.
 */
export function createStudio(scene: Scene, options: StudioOptions) {
  const { room, shadowColor, shadowSize, shadowOpacity = 0.34 } = options;
  scene.environment = room;
  scene.environmentIntensity = ROOM_STRENGTH;
  scene.add(new HemisphereLight('#ffffff', '#6b5a48', 0.85));

  const key = new DirectionalLight('#fff6ea', 2.4);
  key.position.set(...KEY_POSITION);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(key.shadow.camera, {
    left: -KEY_REACH,
    right: KEY_REACH,
    top: KEY_REACH,
    bottom: -KEY_REACH,
    near: 1,
    far: 40,
  });
  key.shadow.radius = 2;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const rim = new DirectionalLight('#ffffff', 0.9);
  rim.position.set(6, 3, -6);
  scene.add(rim);

  const paper = new ShadowMaterial({ color: shadowColor, opacity: shadowOpacity });
  const wall = new Mesh(new PlaneGeometry(80, 60), paper);
  wall.position.z = WALL_Z;
  wall.receiveShadow = true;
  scene.add(wall);

  const target = new Color(shadowColor);
  return {
    key,
    wall,
    paper,
    setShadowColor(color: string) {
      target.set(color);
    },
    update(dt: number) {
      paper.color.lerp(target, approach(COLOR_CHANGE_RATE, dt));
    },
    dispose() {
      key.dispose();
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

import { NeutralToneMapping, PCFShadowMap, PMREMGenerator, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const EXPOSURE = 1.05;

/** Returns null when the browser can't draw 3D: the page then keeps its words and colours. */
export function createRenderer(canvas: HTMLCanvasElement) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
  // Asking for error messages makes the browser wait for each shader.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

/** The soft light of a room, for every surface in a scene to reflect. */
export function createRoomLight(renderer: WebGLRenderer) {
  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const light = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  return light;
}

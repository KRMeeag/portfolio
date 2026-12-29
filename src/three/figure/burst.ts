import { Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three';
import { TAU } from '../lib/math';

type BurstOptions = {
  count: number;
  /** Line widths, thick and thin in turns. Every line is one unit long. */
  widths: [number, number];
  color: string;
  turn: number;
  segments: number;
  onTop?: boolean;
};

/** Short rounded lines around a point, like the ones a comic draws when something pops. */
export function createBurst(options: BurstOptions) {
  const { count, widths, color, turn, segments, onTop = false } = options;
  const group = new Group();
  const material = new MeshBasicMaterial({
    color,
    transparent: true,
    depthTest: !onTop,
    depthWrite: false,
    toneMapped: false,
  });
  const lines = Array.from({ length: count }, (_, index) => {
    const long = index % 2 === 0;
    const radius = widths[long ? 0 : 1] / 2;
    const outline = new Shape();
    outline.absarc(0, radius, radius, Math.PI, 0, false);
    outline.absarc(0, 1 - radius, radius, 0, Math.PI, false);
    outline.closePath();
    const line = new Mesh(new ShapeGeometry(outline, segments), material);
    line.renderOrder = onTop ? 28 : 0;
    const arm = new Group();
    const angle = (index / count) * TAU + turn;
    arm.rotation.z = angle;
    arm.add(line);
    group.add(arm);
    return { line, long, angle };
  });
  group.visible = false;
  return {
    group,
    lines,
    dispose() {
      lines.forEach(({ line }) => line.geometry.dispose());
      material.dispose();
    },
  };
}

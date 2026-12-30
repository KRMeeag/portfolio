import { Box3, Matrix4, Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { boxObjects } from '@/lib/content/options';
import { shelfModels } from '@/three/models';
import { lidAngle, objectPose, RISES_AT } from '@/three/shelf/opening';
import { readShapes } from './model-file';

/** The box without its lid. An object that is lower than the rim has to be inside the opening. */
const BODY = new Box3(new Vector3(-0.51, -0.6, -0.41), new Vector3(0.51, 0.4, 0.41));
const OPENING = new Box3(new Vector3(-0.47, -0.57, -0.36), new Vector3(0.47, 0.4, 0.36));

const STEP = 0.0125;
const ends = [-1, 0, 1];
const sways = ends.flatMap((lift) => ends.map((turn) => ({ lift, turn })));

describe.each(boxObjects)('%s', (name) => {
  it('leaves its box, and turns above it, without touching it', async () => {
    const { scene: box } = await readShapes(shelfModels.box);
    const lid = box.getObjectByName('lid')!;
    const closed = new Box3().setFromObject(lid);
    const closedLid = lid.matrixWorld.clone();
    const { points } = await readShapes(shelfModels[name]);
    const object = new Object3D();

    const touches: string[] = [];
    for (let open = RISES_AT + STEP; open <= 1; open += STEP) {
      lid.rotation.x = lidAngle(open);
      lid.updateMatrixWorld(true);
      const toClosedLid = new Matrix4().multiplyMatrices(
        closedLid,
        lid.matrixWorld.clone().invert(),
      );
      for (const sway of sways) {
        const { y, z, scale, turn } = objectPose(open, sway, name);
        object.position.set(0, y, z);
        object.scale.setScalar(scale);
        object.rotation.y = turn;
        object.updateMatrix();
        const isTouching = points.some((point) => {
          const place = point.clone().applyMatrix4(object.matrix);
          if (BODY.containsPoint(place) && !OPENING.containsPoint(place)) return true;
          return closed.containsPoint(place.applyMatrix4(toClosedLid));
        });
        if (isTouching) touches.push(open.toFixed(2));
      }
    }
    expect([...new Set(touches)]).toEqual([]);
  });
});

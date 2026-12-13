import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { modules, models, dist } from '../tools/paths.mjs';
import { settings, catalog, direction } from '../src/catalog.js';
import { prepareRig, courier, radians } from '../src/rig.js';
import { projectedFrame, project } from '../src/frame.js';

const lib = name => import(pathToFileURL(join(modules, 'three', name)));
const T = await lib('build/three.module.js');
const { GLTFLoader } = await lib('examples/jsm/loaders/GLTFLoader.js');

const expected = {
  pip: [25, 20, 19266, 19485],
  tram: [25, 15, 15588, 27036],
  tug: [12, 12, 5548, 9324],
  lark: [11, 11, 5552, 13159],
};
const close = (x, y, delta = 1e-7) => assert(Math.abs(x - y) < delta, x + ' ≠ ' + y);
const load = async id => {
  const bytes = await readFile(join(dist, id + '.glb'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), models[id][1]);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
};

test('Only known subjects and languages can affect a request', () => {
  assert.deepEqual(settings('?model=tram&lang=en'), { id: 'tram', item: catalog.tram, lang: 'en' });
  assert.equal(settings('?model=lark&lang=sk').id, 'lark');
  for (const query of ['', '?model=other', '?model=toString&lang=xx']) {
    assert.deepEqual(settings(query), settings('?model=pip&lang=sk'));
  }
});

for (const id of Object.keys(models)) {
  test(id + ' has the pinned geometry, physical surfaces and an accurate fit', async () => {
    const { scene, parser } = await load(id);
    const json = parser.json, item = catalog[id];
    let triangles = 0, vertices = 0;
    const surfaces = [], finishes = new Set();
    scene.traverse(m => {
      if (!m.isMesh) return;
      assert(m.material.isMeshStandardMaterial);
      surfaces.push(m);
      finishes.add(m.material.name);
      triangles += m.geometry.index.count / 3;
      vertices += m.geometry.attributes.position.count;
    });
    assert(finishes.has(item.material));
    assert.deepEqual([json.meshes.length, finishes.size, triangles, vertices], expected[id]);

    const pose = prepareRig(id, scene, json.nodes);
    const box = new T.Box3().setFromObject(scene, true);
    const center = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3());
    const distance = Math.max(size.x, size.y, size.z) * 2.45;
    const camera = new T.PerspectiveCamera(20, 1, distance * .05, distance * 3);
    const point = new T.Vector3();
    const transform = new T.Matrix4();
    for (const value of [item.min, item.initial, item.max]) {
      pose(value, .7);
      scene.updateMatrixWorld(true);
      for (const [width, height] of [[284, 294], [942, 372]]) {
        const { yaw, pitch } = direction(item.views[0], width / height);
        camera.position.setFromSphericalCoords(distance, (90 - pitch) * radians, yaw * radians).add(center);
        camera.lookAt(center);
        camera.updateMatrixWorld();
        const bounds = projectedFrame();
        for (const mesh of surfaces) {
          bounds.add(mesh.geometry, transform.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld));
        }
        project(camera, bounds.fit(width, height, .95), width, height, 1);
        // Independent clip-space check on every unmerged vertex via Three.js.
        const clipped = new T.Box3();
        for (const m of surfaces) {
          const attr = m.geometry.getAttribute('position');
          for (let i = 0; i < attr.count; i++) {
            clipped.expandByPoint(point.fromBufferAttribute(attr, i).applyMatrix4(m.matrixWorld).project(camera));
          }
        }
        close(clipped.min.x, -clipped.max.x);
        close(clipped.min.y, -clipped.max.y);
        close(Math.max(clipped.max.x, clipped.max.y), .95);
        assert(clipped.min.z > -1 && clipped.max.z < 1);
      }
    }
  });
}

test('Both mirrored courier hinges, blink timing and absolute transforms', async () => {
  close(courier('Wing_R', 0, 0).z, -86 * radians);
  close(courier('Wing_L', 0, 0).z, 86 * radians);
  close(courier('Wing_R', 1, 0).z, 9 * radians);
  close(courier('Wing_L', 1, 0).z, -9 * radians);
  close(courier('WingTip_L', 0, 0).z, -154 * radians);
  close(courier('Eye_R', 0, 1.81).stretch, .06);
  close(courier('Eye_R', 0, 2.1).stretch, 1);
  const { scene, parser } = await load('pip');
  const pose = prepareRig('pip', scene, parser.json.nodes);
  const span = g => {
    pose(g, 0);
    return new T.Box3().setFromObject(scene, true).getSize(new T.Vector3()).x;
  };
  const closed = span(0);
  assert(span(100) > closed * 1.9);
  close(span(0), closed);
  for (const side of ['L', 'R']) {
    const foot = scene.getObjectByName('Foot_' + side);
    const sole = foot.localToWorld(new T.Vector3(0, -.075, 0));
    close(sole.y, 0, .00001);
  }
});

test('All ten tram door meshes open in opposing groups, then return to rest', async () => {
  const { scene, parser } = await load('tram');
  const pose = prepareRig('tram', scene, parser.json.nodes);
  for (const value of [100, 50, 0, 75, 0]) {
    pose(value, 0);
    let doors = 0;
    scene.traverse(node => {
      if (!node.isMesh) return;
      if (node.name.startsWith('Cabin_')) return close(node.position.z, 0);
      assert.match(node.name, /^Leaf[AB]_/);
      doors++;
      const sign = node.name[4] === 'A' ? 1 : -1;
      close(node.position.z, sign * .00487 * value);
    });
    assert.equal(doors, 10);
  }
});

test('Port and starboard heel and glider bank rotate about the correct local axes', async () => {
  for (const [id, axis, degrees] of [['tug', 'x', 10], ['lark', 'z', 45]]) {
    const { scene, parser } = await load(id);
    const pose = prepareRig(id, scene, parser.json.nodes);
    for (const angle of [degrees, -degrees, 0]) {
      pose(angle, 0);
      close(scene.rotation[axis], angle * radians);
    }
  }
});

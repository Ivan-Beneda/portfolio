// Join each rigid Blender assembly once. The meshes share a single material;
// individual machined finishes stay attached to their own vertices.
import * as T from 'three';
import model from '../models/bench.sbz';

const rad = Math.PI / 180;
function geometry(position, normal, color, finish, index) {
  const g = new T.BufferGeometry();
  for (const [name, value, size] of [
    ['position', position, 3],
    ['normal', normal, 3],
    ['color', color, 3],
    ['finish', finish, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(value, size));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}
export function serviceFinish() {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1 });
  mat.onBeforeCompile = (shader) => {
    const common = 'varying vec2 vFinish;\n';
    shader.vertexShader =
      common +
      'attribute vec2 finish;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish=finish;');
    shader.fragmentShader =
      common +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor*=vFinish.x;',
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\nmetalnessFactor*=vFinish.y;',
        );
  };
  mat.customProgramCacheKey = () => 'service-alloy-07';
  return mat;
}
let cached;
async function decode() {
  const stream = new Blob([model]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data = await new Response(stream).json();
  if (data.version !== 1) throw Error('Incorrect part library');
  return data;
}
export async function machine(scene, finish) {
  const raw = await (cached ??= decode());
  const palette = Object.fromEntries(
    Object.entries(raw.palette).map(([id, [hex, r, m]]) => [id, [new T.Color('#' + hex), r, m]]),
  );
  const out = {};
  const v = new T.Vector3(),
    n = new T.Vector3(),
    quaternion = new T.Quaternion(),
    euler = new T.Euler();
  for (const [name, [origin, parts]] of Object.entries(raw.assemblies)) {
    const points = [],
      normals = [],
      colors = [],
      pbr = [],
      triangles = [];
    for (const [key, material, x, y, z, rx = 0, ry = 0, rz = 0] of parts) {
      const [tint, r, m] = palette[material],
        [verts, idx] = raw.geometry[key];
      quaternion.setFromEuler(euler.set(rx * rad, ry * rad, rz * rad, 'ZYX'));
      const first = points.length / 3;
      for (let i = 0; i < verts.length; i += 6) {
        v.fromArray(verts, i).multiplyScalar(0.001).applyQuaternion(quaternion);
        n.fromArray(verts, i + 3)
          .normalize()
          .applyQuaternion(quaternion);
        points.push(x + v.x - origin[0], y + v.y - origin[1], z + v.z - origin[2]);
        normals.push(n.x, n.y, n.z);
        const dark = (name === 'board' && z < 6 ? 0.88 : 1) * (n.z < -0.4 ? 0.68 : 1);
        colors.push(tint.r * dark, tint.g * dark, tint.b * dark);
        pbr.push(r, m);
      }
      for (const i of idx) triangles.push(first + i);
    }
    const shape = new T.Mesh(geometry(points, normals, colors, pbr, triangles), finish);
    shape.name = name;
    shape.position.fromArray(origin);
    shape.userData.base = shape.position.clone();
    shape.castShadow = shape.receiveShadow = true;
    scene.add(shape);
    out[name] = shape;
  }
  return out;
}

const cable = {
  ink: 0x171b1c,
  graphite: 0x343a3d,
  apricot: 0xee8f36,
  yellow: 0xd9a442,
  red: 0xdd3c29,
  alabaster: 0xe1dcc8,
  sea: 0x298882,
  ivory: 0xbec5b9,
};
const ribbon = ['ink', 'graphite', 'yellow', 'apricot', 'ink', 'alabaster', 'ink', 'graphite'];
const a = new T.Vector3(),
  b = new T.Vector3(),
  c = new T.Vector3(),
  point = new T.Vector3();
const axis = new T.Vector3(0, 0, 1),
  side = new T.Vector3(1, 0, 0);
const samples = 23,
  sides = 7;

export class Loom {
  constructor(scene, finish) {
    this.scene = scene;
    this.finish = finish;
    this.routes = [];
  }
  strand(key, coords, diameter, hue, ribbed = false) {
    const curve = new T.CatmullRomCurve3(coords.map((vec) => new T.Vector3(...vec)));
    const points = curve.getPoints(samples);
    const color = new T.Color(cable[hue]),
      first = this.pos.length / 3;
    this.routes.push(key);
    for (let i = 0; i <= samples; i++) {
      a.subVectors(points[Math.min(i + 1, samples)], points[Math.max(0, i - 1)]).normalize();
      if (!i) b.copy(Math.abs(a.dot(axis)) > 0.9 ? side : axis);
      b.addScaledVector(a, -a.dot(b)).normalize();
      c.crossVectors(a, b);
      for (let j = 0; j < sides; j++) {
        const angle = (2 * Math.PI * j) / sides;
        point.copy(b).multiplyScalar(Math.cos(angle)).addScaledVector(c, Math.sin(angle));
        this.norm.push(point.x, point.y, point.z);
        point.multiplyScalar(0.5 * diameter).add(points[i]);
        this.pos.push(point.x, point.y, point.z);
        const s = ribbed && i % 2 ? 0.8 : 1;
        this.color.push(color.r * s, color.g * s, color.b * s);
        this.finishData.push(0.53, 0.07);
        if (i !== samples) {
          const u = first + i * sides + j,
            v = first + i * sides + ((j + 1) % sides);
          this.index.push(u, v, u + sides, v, v + sides, u + sides);
        }
      }
    }
  }
  port(face) {
    return this.routes[Math.floor(face / (sides * samples * 2))];
  }
  update(o) {
    this.pos = [];
    this.norm = [];
    this.color = [];
    this.finishData = [];
    this.index = [];
    this.routes = [];
    const p = {};
    for (const k in o) p[k] = o[k].position;
    for (let idx = 0; idx < 24; idx++) {
      const i = idx % 12,
        s = idx < 12 ? -1 : 1,
        offset = i - 5.5;
      this.strand(
        null,
        [
          [106 + s * 2.08, 69 + offset * 4.2, 18.9],
          [106 + s * 2.24, 69 + offset * 4.2, 36],
          [112 + s * 2, 94 + offset * 3.21, 52 + offset * 0.3],
          [130 + s * 1.65, 137 + offset * 2.4, 29 + offset],
          [167 + s * 1.55, 171 + offset * 2.6, 6 + offset],
          [224 + s * 1.7, 210 + offset * 2.6, 6 + offset],
          [520 + s * 1.7, 399 + offset * 2.6, 8 + offset],
        ],
        2.85,
        ribbon[(i + 2) % 8],
        true,
      );
    }
    for (let j = 0; j < 8; j++) {
      const d = (j % 4) - 1.5,
        s = j < 4 ? -1 : 1;
      let { x, y, z } = p.eps;
      this.strand(
        'eps',
        [
          [x + d * 4.2, y + s * 2, z + 5],
          [x + d * 3.32, y + s * 2.1, z + 21],
          [-84 + d * 3, 146 + s * 2.5, 35 + d * 1.25],
          [-130 + d * 3, 165 + s * 1.7, 8 + d * 1.5],
          [-201 + d * 3, 200 + s * 2, 7],
          [-470 + d * 3, 381 + s * 2, 5],
        ],
        2.54,
        ribbon[j],
        true,
      );
      ({ x, y, z } = p.gpuPlug);
      this.strand(
        'gpu',
        [
          [x + d * 4.2, y + s * 2, z + 5.1],
          [x + d * 4, y + s * 2, z + 19],
          [108 + d * 3.4, y - 15 + s * 2.1, z + 31 + d * 1.81],
          [132 + d * 2.85, y - 58 + s * 2.15, 59],
          [142 + d * 2.77, y - 100 + s * 1.77, 9],
          [183 + d * 3, y - 161 + s * 1.8, 5],
          [336 + d * 3, y - 478 + s * 2, 5],
        ],
        2.64,
        ribbon[j],
        true,
      );
    }
    for (let i = 0; i < 4; i++) {
      let { x, y, z } = p.fanPlug;
      this.strand(
        'cooler',
        [
          [x + i * 2.54 - 3.8, y, z + 4],
          [x + i * 2 - 3, 103, z + 17],
          [29 + i * 1.23, 91, 36],
          [23 + i * 0.9, 71, p.cooler.z + 11],
          [19, 70, p.cooler.z + 3],
        ],
        1.16,
        ['ink', 'sea', 'ivory', 'ink'][i],
      );
      this.strand(
        'air',
        [
          [86 + i * 2.5, 110, 7],
          [86 + i * 2, 117, 18],
          [118 + i, 124, 13 + i * 1.7],
          [146 + i * 1.2, 119, 5],
          [151 + i * 1.2, 102, 2],
        ],
        1.25,
        ['ink', 'graphite', 'sea', 'ink'][i],
      );
    }
    const power = p.sataPower,
      data = p.sataData,
      port = p.sataPort;
    for (let i = 0; i < 5; i++) {
      this.strand(
        'sata',
        [
          [power.x + 4 * (i - 2), power.y + 5, power.z],
          [207 + 3 * i, 16, 5 + i * 1.5],
          [228, 19 + i * 2.8, 6 + i * 1.4],
          [255, 10 + i * 2.6, 5],
          [309, -3 + i * 2, 2],
          [670, 8 + i * 2, 3],
        ],
        2.22,
        ['apricot', 'ink', 'red', 'ink', 'yellow'][i],
      );
    }
    for (let i = -4; i <= 4; i++) {
      this.strand(
        'sata',
        [
          [port.x + 5, port.y + i * 1.2, port.z],
          [151, port.y + i * 1.2, port.z + 14],
          [145 + i * 0.75, port.y + 20, port.z + 24],
          [138 + i * 1.14, -9, 16],
          [149 + i, 14, 9],
          [data.x + i * 1.3, data.y + 5, data.z],
        ],
        1.9,
        i === -4 ? 'ink' : 'red',
      );
    }
    const g = geometry(this.pos, this.norm, this.color, this.finishData, this.index);
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.geometry = g;
    } else {
      this.mesh = new T.Mesh(g, this.finish);
      this.mesh.name = 'harness';
      this.mesh.castShadow = this.mesh.receiveShadow = true;
      this.scene.add(this.mesh);
    }
  }
}

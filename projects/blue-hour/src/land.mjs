import * as T from 'three';
const { floor, min, max, cos, sin, abs, pow, hypot, exp, sqrt } = Math;
import { clamp, mix, smooth, seed } from './math.mjs';
export { clamp, mix, smooth, seed };
function hash(a, b) {
  let h = Math.imul(a, 1619) + Math.imul(b, 31337);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
export function noise(x, z) {
  const a = floor(x),
    b = floor(z),
    u = smooth(0, 1, x - a),
    v = smooth(0, 1, z - b);
  return mix(mix(hash(a, b), hash(a + 1, b), u), mix(hash(a, b + 1), hash(a + 1, b + 1), u), v);
}
function octave(x, z, iterations = 5) {
  let result = 0,
    a = 0.5;
  for (let i = 0; i < iterations; i++) {
    result += noise(x, z) * a;
    const tmp = x;
    x = x * 1.72 - z * 1.18 + 13.8;
    z = z * 1.72 + tmp * 1.18 + 0.58;
    a *= 0.49;
  }
  return result;
}
const sq = (a) => a * a;
export function pathX(z) {
  const d = z - 6;
  return 1.59 - 0.12 * d - 0.097 * d * d + 0.0162 * d * d * d;
}
export function ground(x, z) {
  const r = hypot(x * 0.94, z * 0.91);
  const ledge = smooth(9, 24, r) * (-1.7 + 4 * (octave(x * 0.07, z * 0.061) - 0.5));
  const rise = smooth(1, 7, x - 5) * 0.8 + smooth(0, 6, -z - 4) * 0.79;
  const verge = smooth(4.4, 8, r);
  const path = abs(x - pathX(z));
  const side = smooth(0.74, 1.67, path) * smooth(3.2, 6.12, z);
  const main = octave(x * 0.319, z * 0.29) - 0.5;
  const track = exp(-sq((path - 0.234) / 0.49)) * smooth(3.9, 6.1, z);
  const drifts = 0.295 * exp(-sq((z - 5.74) / 0.62)) * smooth(0.91, 1.67, path);
  return (
    -0.074 +
    ledge +
    rise +
    drifts +
    0.34 * verge * side +
    0.12 * verge * (1 - side) -
    0.051 * track +
    main * (0.153 + 0.31 * verge + 0.5 * side) +
    0.018 * sin(z * 9 + 0.93 * x) * (0.16 + 0.48 * side) +
    0.095 * exp(-sq((x + 3.3) / 1.62) - sq((z - 6.57) / 3.2))
  );
}
function sheet(w, h, point) {
  const positions = new Float32Array((w + 1) * (h + 1) * 3),
    indices = [];
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const k = j * (w + 1) + i;
      positions.set(point(i / w, j / h), k * 3);
      if (i && j) indices.push(k - w - 2, k - 1, k, k - w - 2, k, k - w - 1);
    }
  const mesh = new T.BufferGeometry();
  mesh.setIndex(indices);
  mesh.setAttribute('position', new T.BufferAttribute(positions, 3));
  mesh.computeVertexNormals();
  return mesh;
}
export function field(detail = 1) {
  const n = detail ? 217 : 105;
  const map = (t) => {
    const a = 2 * t - 1;
    return 15 * a + 49 * pow(a, 9);
  };
  return sheet(n, n, (a, b) => {
    const x = map(a) + 0.77,
      z = map(b) + 4;
    return [x, ground(x, z), z];
  });
}
export function mountain(layer = 0, detail = true) {
  const width = detail ? 619 : 281,
    depth = detail ? 69 : 33;
  const front = layer === 0,
    offset = layer * 71;
  const ridge = front ? 275 : 781;
  return sheet(width, depth, (ax, az) => {
    const a = -1.41 + ax * 3.93;
    const relief =
      noise(a * 3 + offset, 3) * 0.51 +
      noise(a * 17, 13 + offset) * 0.31 +
      noise(a * 49 + offset, 9) * 0.18;
    const peak = (b, w) => max(0, 1 - abs(a - b) / w);
    const one = peak(0.931, 0.181) + peak(1.134, 0.135) * 0.51;
    const two = peak(0.769, 0.153) * 0.65 + peak(0.177, 0.311) * 0.65;
    const sill = front ? 0.042 : 0.114;
    const summit =
      sill + max(one, two) * (front ? 0.036 : 0.096) + (front ? 0.077 : 0.094) * (relief - 0.25);
    const crest = 0.57 + 0.113 * sin(a * 15.46 + offset) + 0.087 * noise(17 * a, offset);
    const axx = a + 0.086 * (az - crest) + 0.052 * noise(a * 17, az * 6 + 19);
    const fold = 1 - abs(2 * octave(axx * 19 + offset, az * 2.7, 6) - 1);
    const chips = abs(octave(a * 47 + offset, az * 14, 5) - 0.55) * 2;
    const face = max(0, 1 - abs(crest - az) * 1.69);
    const h =
      summit * face +
      0.058 * (fold - 0.645) * face -
      (front ? 0.023 : 0.033) * chips * face -
      0.104 * pow(1 - az, 2);
    const r = ridge * (0.782 + 0.51 * az);
    return [-sin(a) * r, r * h, -cos(a) * r];
  });
}
export function woodland(detail = true) {
  const r = seed(319947),
    points = [];
  const add = (x, z, h, kind, yaw = 0.4) => points.push({ x, y: ground(x, z), z, h, kind, yaw });
  for (let i = 0; i < (detail ? 800 : 430); i++) {
    const a = (r() - 0.423) * 3.58,
      d = 14.1 + sqrt(r()) * 42;
    const x = -sin(a) * d,
      z = -cos(a) * d;
    const view = smooth(1.7, 0.34, abs(a - 1.11));
    add(x, z, 3.8 + r() ** 1.5 * 8.77 - 3 * view, floor(r() * 4), a + (r() - 0.5) * 0.27);
  }
  for (let i = 0; i < 51; i++) {
    const a = (r() - 0.42) * 3.94,
      d = 12 + r() * 13;
    const x = -sin(a) * d,
      z = -cos(a) * d;
    if (z < -8 || x < -10 || x > 10) add(x, z, 3.8 + r() * 7.2, floor(r() * 4), 0.39);
  }
  for (const p of [
    [-5.65, 2.52, 8.19, 2],
    [-7.6, -1.47, 11.1, 1],
    [-6.3, -4.32, 6.82, 0],
    [-10.8, 3.764, 3.41, 3],
    [8.52, -2.337, 8.86, 1],
    [9.69, 3.48, 10.76, 2],
    [8.014, 2.37, 5.25, 0],
    [7.218, 3.876, 2.247, 3],
    [5.98, 3.76, 1.77, 1],
    [10.33, 6.234, 8.802, 0],
    [-4.663, 5.474, 2.09, 3],
    [-0.88, -9.41, 7.246, 2],
    [7.912, -10.65, 8.981, 1],
  ])
    add(...p);
  for (let m = 0; m < 84; m++) {
    const a = 1.63 + r() * 3.24,
      d = 49 + r() * 13;
    add(-sin(a) * d, -cos(a) * d, 5 + r() * 11, floor(r() * 4), a);
  }
  return points.filter((p) => !(p.x > -7 && p.x < 19 && p.z > 6.55 && p.z < 42));
}
export function distantPines(points) {
  const base = new T.PlaneGeometry(1, 1, 1, 3);
  const instanced = new T.InstancedBufferGeometry().copy(base);
  const tree = new Float32Array(points.length * 4),
    kind = new Float32Array(points.length * 2);
  points.forEach(({ x, y, z, h, kind: k, yaw }, i) => {
    tree.set([x, y - h * 0.043, z, h], i * 4);
    kind.set([k, yaw], i * 2);
  });
  instanced.setAttribute('tree', new T.InstancedBufferAttribute(tree, 4));
  instanced.setAttribute('kind', new T.InstancedBufferAttribute(kind, 2));
  instanced.instanceCount = points.length;
  return instanced;
}

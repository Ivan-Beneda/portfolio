// Exposed fieldstone, snow cornices and broken rushes beside the path.
import * as T from 'three';
import { ground, noise, seed } from './land.mjs';
const { sin, cos, PI } = Math;
export const outcrops = [
  [-4.18, 7.44, 0.61],
  [-3.4, 8.05, 0.32],
  [-3.44, 6.99, 0.23],
  [-2.661, 10.48, 0.35],
  [-2.093, 10.58, 0.176],
  [-2.373, 10.877, 0.213],
  [-5.947, 4.267, 0.484],
  [-6.691, 4.599, 0.245],
  [-6.567, 3.951, 0.276],
  [4.733, 4.151, 0.374],
  [5.415, 4.114, 0.487],
  [5.64, 4.864, 0.214],
  [7.28, 5.212, 0.676],
  [7.94, 5.494, 0.321],
  [6.598, 5.456, 0.277],
  [6.926, 9.112, 0.451],
  [7.735, 8.831, 0.471],
  [7.543, 9.582, 0.254],
  [-0.341, 13.879, 0.306],
  [0.147, 13.753, 0.147],
];
function builder() {
  const pos = [],
    uv = [],
    indices = [];
  const point = (x, y, z, u, v) => {
    pos.push(x, y, z);
    uv.push(u, v);
    return pos.length / 3 - 1;
  };
  const rect = (a, b, c, d) => indices.push(a, b, c, a, c, d);
  function geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  return { point, rect, geometry };
}
export function verge() {
  const stone = builder(),
    ice = builder(),
    grass = builder(),
    r = seed(353662);
  for (const [x, z, radius] of outcrops) {
    const tilt = (r() - 0.5) * 0.44,
      scale = 0.481 + 0.345 * r(),
      height = ground(x, z) - 0.071;
    const shift = r();
    for (const cap of [false, true]) {
      const target = cap ? ice : stone;
      for (let i = 0; i <= 14; i++)
        for (let j = 0; j <= 8; j++) {
          const angle = (i * PI) / 7;
          const rim = 0.19 + 0.297 * sin(angle + shift * 12) + 0.131 * cos(angle * 4 + z);
          const azimuth = cap ? rim + ((1.57 - rim) * j) / 8 : -1 + (2.56 * j) / 8;
          const n = noise(x + 2 * sin(angle), z + 2 * cos(angle));
          const size = radius * (0.721 + 0.399 * n);
          const rx = (cap ? 1.14 : 1) * size * Math.pow(Math.max(0.0, cos(azimuth)), 0.812);
          const a = rx * sin(angle) * (0.817 + 0.488 * shift),
            b = rx * cos(angle) * (0.901 + 0.311 * shift);
          const y =
            height +
            size *
              (scale * sin(azimuth) +
                (cap ? Math.min(0.225, j * 0.157) * (0.943 + 0.123 * n) : 0)) +
            tilt * a +
            tilt * 0.38 * b;
          const k = target.point(x + a, y, z + b, a + y, b + y);
          if (i && j) target.rect(k - 10, k - 1, k, k - 9);
        }
    }
    for (let j = 0; j < 3; j++) {
      const a = r() * PI * 2;
      const sx = x + radius * (0.597 + 0.913 * r()) * sin(a),
        sz = z + radius * (0.731 + 0.658 * r()) * cos(a);
      const sy = ground(sx, sz) - 0.094;
      for (let q = 0; q < 7; q++) {
        const angle = r() * 2 * PI,
          h = 0.18 + r() * (0.147 + radius * 0.31),
          lean = 0.064 + r() * 0.176;
        for (let n = 0; n < 4; n++) {
          const t = n / 3,
            w = 0.008 * (1 - 0.912 * t);
          const x = sx + sin(angle) * lean * t,
            z = sz + cos(angle) * lean * t;
          const y = sy + h * t - 0.09 * t * t;
          const k = grass.point(x - w, y, z, t, 0.0);
          grass.point(x + w, y, z + 0.004, t, 1);
          if (n) grass.rect(k - 2, k - 1, k + 1, k);
        }
      }
    }
  }
  return { stone: stone.geometry(), cap: ice.geometry(), grass: grass.geometry() };
}

// The nearest trees are radial sprays mounted on tapered, three-dimensional trunks.
// Each tree uses a different phyllotactic offset and a second tier of shorter limbs.
import * as T from 'three';
import { seed } from './land.mjs';
export const closeTree = (p) => Math.abs(p.x) < 11.4 && p.z >= -7.7 && p.z < 13;
function instanced(mesh, source) {
  const geo = new T.InstancedBufferGeometry().copy(mesh);
  for (const [key, columns] of Object.entries(source)) {
    const axis = columns[0].length;
    geo.setAttribute(key, new T.InstancedBufferAttribute(new Float32Array(columns.flat()), axis));
    geo.instanceCount = columns.length;
  }
  mesh.dispose();
  return geo;
}
export function boughs(points, high = true) {
  const branch = [],
    pose = [],
    trunk = [];
  const r = seed(91);
  for (const p of points.filter(closeTree)) {
    trunk.push([p.x, p.y - 0.15, p.z, p.h]);
    const rows = high ? 28 : 17;
    const shift = r() * Math.PI * 2;
    const thickness = 0.868 + 0.189 * r();
    for (let i = 0; i < rows; i++) {
      const step = i / rows,
        f = 1 - step;
      const count = Math.floor(6.7 + r() * 2.9 - step * 2.7);
      for (let b = 0; b < count; b++) {
        const angle = shift + i * 2.39996323 + (Math.PI * 2 * (b + r() * 0.452)) / count;
        const length = (0.055 + 0.221 * Math.pow(f, 0.764)) * (0.74 + 0.31 * r()) * p.h * thickness;
        const y = (0.127 + 0.848 * step + ((r() - 0.5) * 0.57) / rows) * p.h + p.y;
        branch.push([p.x, y, p.z, length]);
        pose.push([angle, Math.floor(r() * 4), step, (r() - 0.5) * 0.24]);
      }
    }
  }
  return {
    trunk: instanced(new T.CylinderGeometry(0.001, 0.012, 1, 7, 3), { trunk }),
    sprays: instanced(new T.PlaneGeometry(1, 1, high ? 5 : 3, 2), { branch, pose }),
  };
}
export function grains(count = 1840) {
  const r = seed(719838),
    particles = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) particles.set([r() * 35 - 17, r() * 18, r() * 36 - 12], i * 3);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(particles, 3));
  return g;
}
export function flue() {
  const particles = [],
    r = seed(75629);
  for (let i = 0; i < 23; i++) particles.push([i / 23, r(), r(), r()]);
  return instanced(new T.PlaneGeometry(1, 1, 1, 1), { puff: particles });
}

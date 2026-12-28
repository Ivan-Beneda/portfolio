// Static ground occlusion and imprints for the current model in world metres.
// These compact, transient textures contain no photographs or session history.
import * as T from 'three';
import { pathX, seed } from './land.mjs';
import { outcrops } from './verge.mjs';
function sheet(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d', { alpha: false });
  c.fillStyle = '#fff';
  c.fillRect(0, 0, width, height);
  return c;
}
function texture(c) {
  const map = new T.CanvasTexture(c.canvas);
  map.flipY = false;
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  map.anisotropy = 4;
  return map;
}
function shadow(c, x, z, w, d, strength, angle = 0) {
  c.save();
  c.translate(x, z);
  c.rotate(angle);
  c.scale(w, d);
  const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, 'rgba(0,0,0,' + strength + ')');
  grad.addColorStop(0.52, 'rgba(0,0,0,' + strength * 0.48 + ')');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = grad;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
export function contacts(points) {
  const c = sheet(768, 768);
  c.scale(24, 24);
  c.translate(16, 16);
  for (const p of points) {
    if (Math.abs(p.x) > 17 || Math.abs(p.z) > 17) continue;
    const rad = p.h * 0.247;
    shadow(c, p.x, p.z, rad, rad, 0.77);
    shadow(c, p.x, p.z - 0.2, rad * 1.72, rad * 1.56, 0.34);
    shadow(c, p.x, p.z, 0.24, 0.22, 0.93);
  }
  for (const [x, z, r] of outcrops) shadow(c, x, z, r * 1.72, r * 1.57, 0.685);
  for (const [x, z, w, d] of [
    [0, -0.116, 7.36, 9.79],
    [5.16, -1.89, 3.55, 5.51],
    [1.61, 5.49, 2.1, 1.223],
  ]) {
    c.save();
    c.fillStyle = '#202020';
    c.fillRect(x - w * 0.5, z - d * 0.5, w, d);
    for (let i = 0; i < 38; i++) {
      const t = 0.019 * i;
      c.lineWidth = 0.014 + 0.052 * Math.sqrt(i);
      c.strokeStyle = 'rgba(0,0,0,' + 0.156 * Math.exp(-i * 0.076) + ')';
      c.strokeRect(x - w * 0.5 - t, z - d * 0.5 - t, w + 2 * t, d + 2 * t);
    }
    c.restore();
    shadow(c, x, z, w * 0.83, d * 0.87, 0.56);
  }
  for (const [x, z] of [
    [3.956, 7.244],
    [4.791, 10.468],
    [-7.12, 4.24],
    [-5.85, 6.22],
    [-4.327, 8.114],
    [-2.686, 9.971],
  ]) {
    shadow(c, x, z, 0.594, 0.631, 0.46);
    shadow(c, x, z, 0.222, 0.242, 0.79);
  }
  shadow(c, -5.631, 6.538, 4.27, 0.629, 0.41, 0.904);
  return texture(c);
}
export function tread() {
  const r = seed(421435);
  const c = sheet(768, 1024);
  c.scale(64, 64);
  c.translate(3, -3);
  const sole = new Path2D(
    'M-.058 .15 Q-.08 .09 -.053 .036 Q-.078 -.031 -.067 -.101 Q-.061 -.178 .001 -.175 Q.078 -.166 .068 -.043 L.048 .041 Q.078 .088 .054 .151 Z'
  );
  for (let i = 0; i < 37; i++) {
    const track = +(i >= 20);
    const step = i % 20,
      side = step % 2 ? 1 : -1,
      z = 6.379 + step * 0.537 + 0.112 * r() + 0.239 * track;
    const x = pathX(z) + side * 0.129 + 0.037 * r() - 0.206 * track;
    const angle = Math.atan2(pathX(z - 0.02) - pathX(z + 0.02), 0.04) + side * 0.156;
    if (z > 16.12) continue;
    c.save();
    c.translate(x, z);
    c.rotate(angle);
    c.scale(side, 1);
    c.globalAlpha = track ? 0.45 : 0.91;
    c.strokeStyle = '#b9b9b9';
    c.lineWidth = 0.089;
    c.stroke(sole);
    c.fillStyle = '#707070';
    c.fill(sole);
    c.lineWidth = 0.027;
    c.strokeStyle = '#848484';
    c.stroke(sole);
    c.fillStyle = '#353535';
    c.fillRect(-0.04, 0.081, 0.086, 0.061);
    c.strokeStyle = '#333';
    c.lineWidth = 0.017;
    for (let j = 0; j < 5; j++) {
      const y = -0.119 + j * 0.031;
      c.beginPath();
      c.moveTo(-0.044, y);
      c.lineTo(0, y + 0.016);
      c.lineTo(0.048, y * 0.979);
      c.stroke();
    }
    for (let j = 0; j < 28; j++) {
      const m = r() * 0.03;
      c.fillStyle = r() < 0.5 ? '#bcbcbc' : '#dfdfdf';
      c.fillRect((r() - 0.47) * 0.253, (r() - 0.52) * 0.44, m, m);
    }
    c.restore();
  }
  // Two short groups of hare prints cross the hollow beside the lamp.
  for (let step = 0; step < 7; step++) {
    const x = 2.618 + step * 0.643,
      z = 10.76 - 0.391 * step + 0.117 * Math.cos(step * 1.28);
    for (const [dx, dz, w] of [
      [0, 0, 0.082],
      [0.058, 0.113, 0.084],
      [-0.12, 0.156, 0.049],
      [-0.203, 0.192, 0.041],
    ]) {
      shadow(c, x + dx, z + dz, w, w * 0.568, 0.81, -0.363);
    }
  }
  return texture(c);
}

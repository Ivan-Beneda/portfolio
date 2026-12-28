// Four real camera positions. Width compensation preserves the subject on phones.
// The tour traverses the same site, smoothly interpolating metres and field of view.
import { clamp } from './math.mjs';
export const poses = [
  [10.51, 3.713, 20.06, -2.084, 3.708, 0.151, 37.75],
  [1.052, 2.72, 16.744, 0.438, 3.773, 0.481, 42.2],
  [7.346, 2.414, 10.368, 1.396, 2.62, 2.55, 43.53],
  [1.733, 1.91, 6.293, -0.283, 2.057, 1.49, 40.44],
];
const route = [
  poses[0],
  [7.54, 3.05, 19.15, -1.03, 3.53, 0.39, 37.5],
  poses[1],
  [-1.238, 2.15, 10.337, 0.546, 2.815, 1.49, 43.5],
  [0.743, 1.98, 7.218, -0.16, 2.21, 1.63, 42.1],
  poses[3],
  [2.415, 2.047, 6.842, 0.013, 2.17, 1.74, 41.45],
  [4.1, 2.254, 8.35, 0.93, 2.354, 2.39, 42.97],
  poses[2],
  [10.174, 3.02, 16.37, -0.69, 3.24, 1.18, 38.2],
];
export const tourSeconds = 104;
function tourAt(seconds) {
  const t = ((seconds / tourSeconds) % 1) * route.length,
    k = Math.floor(t),
    u = t - k;
  const curve = (d) => route[(k + d + route.length) % route.length];
  return curve(0).map((b, i) => {
    const a = curve(-1)[i],
      c = curve(1)[i],
      d = curve(2)[i];
    return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * b - 3 * c + d - a)));
  });
}
// Ease the last metre at both ends of the portrait pullback. This preserves
// the four fixed viewpoints but keeps the travelling camera velocity continuous.
function pullback(z) {
  const x = clamp((z - 9) / 10);
  const ease = (t) => t * t * (20 - 100 * t);
  if (x < 0.1) return ease(x);
  if (x > 0.9) return 1 - ease(1 - x);
  return x;
}
export function cameraPose(state, aspect) {
  const { view = 0, tour = -1, yaw = 0, pitch = 0, zoom = 1 } = state;
  const base = tour >= 0 ? tourAt(tour) : poses[view];
  let [x, y, z, tx, ty, tz, fov] = base;
  const width = clamp((1.42 - aspect) / 1.01);
  const distant = pullback(z);
  const offset = clamp((0.9 - aspect) / 0.618);
  const scale = 1 + offset * (0.54 * distant + 0.17 * (1 - distant));
  tx += width * (distant * 1.67 - 0.18);
  const dx = x - tx,
    dz = z - tz;
  const angle = (yaw * Math.PI) / 180,
    rad = Math.hypot(dx, dz);
  const travel = Math.atan2(dx, dz) + angle;
  x = tx + Math.sin(travel) * rad * scale;
  z = tz + Math.cos(travel) * rad * scale;
  ty += Math.tan((pitch * Math.PI) / 180) * rad;
  const span = ((fov + width * 4) * Math.PI) / 360;
  const lens = (Math.atan(Math.tan(span) / zoom) * 360) / Math.PI;
  return { x, y, z, tx, ty, tz, fov: lens };
}
export function hourAt(t) {
  const normal = clamp(t);
  const minute = Math.round(15 * 60 + 38 + normal * 124);
  return (
    String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
  );
}

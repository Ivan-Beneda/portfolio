import { runner, runTick, flyTick, terrain, finish, runnerX, track } from './arcade.ts';
import type { Runner, Lander } from './arcade.ts';
// Cut points lie on the flat ground between spikes. Reuse the exact summation
// from the score simulation to avoid a sub-pixel shift at a practice restart.
export const sections = [0, 840, 1680, 2340, finish];
export const sectionAt = (tick: number) => sections.slice(1, -1).filter((t) => t <= tick).length;
export function distanceAt(tick: number) {
  let x = 0;
  for (let n = 1; n <= tick; n++) x += 4.5 + (3 * n) / finish;
  return x;
}
export const markers = sections.map((t) => distanceAt(t) + runnerX);
export function practiceStart(index: number) {
  if (!Number.isInteger(index) || index < 0 || index >= sections.length - 1) throw Error('section');
  const s = runner();
  s.tick = sections[index];
  s.scroll = distanceAt(s.tick);
  return s;
}
export function runSection(s: Runner, jump: boolean, index: number) {
  runTick(s, jump);
  if (s.tick >= sections[index + 1] && !s.done) s.done = s.win = true;
}
export function runnerTarget(s: Runner, end: number) {
  const next = track.hazards.find((h) => h.x + h.w >= s.scroll + runnerX && h.x < end);
  return next ? next.x - s.scroll - runnerX : null;
}
export function trajectory(s: Runner) {
  const ghost = { ...s, taken: new Set(s.taken) };
  const points = [];
  for (let i = 0; i < 60 && !ghost.done; i++) {
    runTick(ghost, i === 0);
    if (i % 3 === 0 || ghost.done)
      points.push({
        x: runnerX + ghost.scroll - s.scroll,
        y: ghost.y,
        hit: ghost.done && !ghost.win,
      });
    if (ghost.jumps === 0) break;
  }
  return points;
}
export function flightTrace(s: Lander, mask: number) {
  const ghost = { ...s },
    points = [];
  for (let i = 0; i < 90 && !ghost.done; i++) {
    flyTick(ghost, mask);
    if (i % 6 === 5 || ghost.done)
      points.push({ x: ghost.x, y: ghost.y, hit: ghost.done && !ghost.win, safe: ghost.win });
  }
  return points;
}
export function approach(s: Lander) {
  const { x, y, vx, vy, site } = s;
  const above = Math.min(terrain(s, x - 15), terrain(s, x + 15)) - y - 18;
  const delta = site.pad - x;
  const inRange = Math.abs(delta) <= site.width / 2 - 15;
  const vertical = vy <= site.limit,
    lateral = Math.abs(vx) <= 1.2;
  const reason = s.win
    ? 'safe'
    : s.tick >= 3600
      ? 'timeout'
      : x < 18 || x > 942
        ? 'drift'
        : !inRange
          ? 'target'
          : !vertical
            ? 'fall'
            : !lateral
              ? 'side'
              : 'aligned';
  return { height: Math.max(0, above), delta, inRange, vertical, lateral, reason };
}
export function rewindIndex(ticks: number, seconds = 2) {
  return Math.max(0, ticks - Math.round(60 * seconds));
}

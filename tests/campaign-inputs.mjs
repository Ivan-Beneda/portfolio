import { paths, samplingStart, sampleTick } from '../lib/campaigns.ts';

// Build reference inputs from the route book. They go through the public
// control masks only. No level is completed by assigning to game state.
export function postTape(chapter) {
  const path = paths[chapter];
  const presses = new Uint8Array(path.end + 1);
  for (const [i, b] of path.hazards.entries()) {
    if (b.kind === 'beam') presses.fill(2, b.at - 18, b.at + 19);
    else if (b.kind === 'gap' || path.gems[i].wick) {
      presses[b.at - 31] = 1;
      presses[b.at - 15] = 1;
    } else presses[b.at - 21] = 1;
  }
  return presses.slice(1);
}
function command(s) {
  const ring = s.survey.rings[s.signals];
  const x = ring ? ring[0] : s.site.pad;
  const dx = x - s.x;
  const y = ring ? ring[1] : Math.abs(dx) > 44 ? 280 : 385;
  const clamp = (a, b, c) => Math.min(c, Math.max(a, b));
  const vy = clamp(0.042 * (y - s.y), -1.6, 1.83);
  const vx = clamp(0.05 * dx, -3.45, 3.45);
  return (s.vy > vy ? 1 : 0) | (s.vx < vx - 0.05 ? 4 : s.vx > vx + 0.05 ? 2 : 0);
}
export function approachTape(chapter) {
  const s = samplingStart(chapter);
  const controls = [];
  while (!s.done) {
    const key = command(s);
    sampleTick(s, key);
    controls.push(key);
  }
  return controls;
}

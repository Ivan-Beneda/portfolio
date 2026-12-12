/** The same fixed-step rules run in the browser and on the score server.
 * World coordinates and velocities are per 1/60 s tick. Drawing never mutates them.
 */
export const finish = 60 * 55;
export const floorY = 388;
export const runnerX = 134;

export function makeTrack() {
  const hazards: { x: number; w: number; h: number }[] = [];
  const gems: { x: number; y: number }[] = [];
  let x = 740,
    seed = 175;
  const next = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296;
  while (x < 21100) {
    const w = 36 + Math.floor(next() * Math.min(66, 15 + x / 180));
    const h = 32 + Math.floor(next() * Math.min(45, 10 + x / 240));
    hazards.push({ x, w, h });
    gems.push({ x: x + w / 2, y: floorY - (next() > 0.66 ? 195 : 111) });
    if (next() > 0.4) gems.push({ x: x - 194, y: floorY - 27 });
    x += Math.floor(460 + next() * 290);
  }
  return { hazards, gems };
}
export const track = makeTrack();
export function runner() {
  return {
    tick: 0,
    y: floorY,
    vy: 0,
    jumps: 0,
    scroll: 0,
    taken: new Set<number>(),
    score: 0,
    done: false,
    win: false,
  };
}
export type Runner = ReturnType<typeof runner>;
export function runTick(s: Runner, jump: boolean) {
  if (s.done) return;
  s.tick++;
  if (jump && s.jumps < 2) {
    s.vy = -12.8;
    s.jumps++;
  }
  s.scroll += 4.5 + (3 * s.tick) / finish;
  s.vy += 0.595;
  s.y += s.vy;
  if (s.y >= floorY) {
    s.y = floorY;
    s.vy = 0;
    s.jumps = 0;
  }
  const x = s.scroll + runnerX;
  for (const block of track.hazards) {
    if (block.x > x + 10) break;
    if (x - 10 < block.x + block.w && s.y > floorY - block.h + 5) {
      s.done = true;
      break;
    }
  }
  track.gems.forEach((g, i) => {
    if (Math.abs(x - g.x) < 23 && Math.abs(s.y - 21 - g.y) < 31) s.taken.add(i);
  });
  if (!s.done && s.tick >= finish) s.win = s.done = true;
  s.score = Math.floor(s.scroll / 10) + s.taken.size * 25 + (s.win ? 500 : 0);
}
export const sites = [
  { x: 480, pad: 480, width: 166, gravity: 0.034, fuel: 330, limit: 2.1 },
  { x: 318, pad: 583, width: 155, gravity: 0.036, fuel: 315, limit: 1.9 },
  { x: 725, pad: 314, width: 144, gravity: 0.04, fuel: 306, limit: 1.8 },
  { x: 260, pad: 790, width: 126, gravity: 0.043, fuel: 278, limit: 1.65 },
  { x: 820, pad: 130, width: 108, gravity: 0.048, fuel: 285, limit: 1.55 },
];
export const padY = 398;
export function lander(stage: number) {
  const site = sites[stage];
  return {
    tick: 0,
    x: site.x,
    y: 54,
    vx: 0,
    vy: 0,
    site,
    fuel: site.fuel,
    done: false,
    win: false,
    score: 0,
  };
}
export type Lander = ReturnType<typeof lander>;
export function terrain(s: Lander, x: number) {
  const d = Math.abs(x - s.site.pad) - s.site.width / 2;
  if (d < 5) return padY;
  return (
    padY -
    Math.min(1, d / 96) * (40 + 16 * Math.sin(x / 47) + 11 * Math.cos(x / 27) + 10 * Math.sin(x / 18))
  );
}
// Horizontal jets have some damping. A fuel unit powers a main burn or 3 side burns.
export function flyTick(s: Lander, mask: number) {
  if (s.done) return;
  s.tick++;
  const burn = mask & 1 && s.fuel >= 1;
  const steer = s.fuel >= 0.34 ? Number(Boolean(mask & 4)) - Number(Boolean(mask & 2)) : 0;
  s.vx = s.vx * 0.978 + steer * 0.104;
  s.vy += s.site.gravity - (burn ? 0.104 : 0);
  s.fuel = Math.max(0, s.fuel - (burn ? 1 : 0) - Math.abs(steer) / 3);
  s.x += s.vx;
  s.y += s.vy;
  if (s.y < 25) {
    s.vy = Math.abs(s.vy) * 0.25;
    s.y = 25;
  }
  if (s.x < 18 || s.x > 942 || s.tick >= 3600) {
    s.done = true;
    return;
  }
  const top = Math.min(terrain(s, s.x - 15), terrain(s, s.x + 15));
  if (s.y + 18 >= top) {
    s.y = top - 18;
    s.done = true;
    s.win =
      Math.abs(s.x - s.site.pad) <= s.site.width / 2 - 15 &&
      s.vy <= s.site.limit &&
      Math.abs(s.vx) <= 1.2;
    if (s.win)
      s.score =
        100 +
        Math.floor(s.fuel * 3) +
        Math.round((s.site.limit - s.vy) * 50) +
        Math.round(1.2 - Math.abs(s.vx)) * 10;
  }
}

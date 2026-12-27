import { floorY, runnerX, track, finish } from '../lib/arcade.ts';
import { trajectory, sections } from '../lib/training.ts';
export { drawLander } from './landing.js';
import { fireHeight } from '../lib/campaigns.ts';
import { dusk } from './scenery.js';

export const hood = [
  '....44444....',
  '...4333334...',
  '..433222224..',
  '..4322222224.',
  '..4222111111.',
  '..4211161161.',
  '..4211161161.',
  '..4211111111.',
  '...45555554..',
  '..532244433..',
  '..5423444234.',
  '.15233444231.',
  '.15533111331.',
  '...41111111..',
  '....11..11...',
  '....55..55...',
];
export const palette = [
  '#00000000',
  '#211938',
  '#ef5520',
  '#ff9926',
  '#ffd26a',
  '#893332',
  '#fffbe7',
  '#a58bff',
  '#5de4be',
  '#109a87',
  '#3c5a85',
  '#bedbff',
  '#f66986',
  '#aba3b9',
  '#ffffff',
  '#111320',
];
export function sprite(ctx, rows, pal, x, y, size, step = false) {
  for (const [j, row] of rows.entries()) {
    for (const [i, char] of [...row].entries()) {
      if (char === '.' || char === '0') continue;
      ctx.fillStyle = pal[parseInt(char, 16)];
      ctx.fillRect(
        Math.round(x + i * size + (step && j >= 14 ? (i < 7 ? -size : size) : 0)),
        Math.round(y + j * size - (step && j >= 14 && i > 7 ? size : 0)),
        size,
        size,
      );
    }
  }
}
function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function halo(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,215,140,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function flare(c, x, y, t, n, color) {
  if (t <= 0 || t >= 22) return;
  const time = t / 22;
  c.save();
  c.globalAlpha = 1 - time;
  for (let i = 0; i < n; i++) {
    const k = (2 * Math.PI * i) / n;
    const a = t * (1.9 + (i % 3) * 1.5);
    rect(
      c,
      x + Math.cos(k) * a,
      y + Math.sin(k) * a + time * time * 36,
      6,
      5,
      i % 3 === 0 ? '#fff' : color,
    );
  }
  c.restore();
}
export function drawRunner(c, s, opts = {}) {
  const { model, reduced, guide, frames = [], frame = 0 } = opts;
  c.clearRect(0, 0, 960, 480);
  dusk(c, s, reduced);
  const time = reduced ? 0 : s.tick;
  if (!reduced)
    for (let i = 0; i < 34; i++) {
      const x = (i * 173 - ((s.scroll * 0.34) % 990) + 990) % 990,
        y = 120 + ((i * 71 + s.tick / 2) % 255);
      rect(c, x, y, 3, 3, '#ffe4959e');
    }
  const course = s.path ?? track;
  for (const q of course.hazards) {
    const x = q.x - s.scroll;
    if (x > 960 || x + q.w < 0) continue;
    if (q.kind && obstacles(c, q, x, time, s.tick)) continue;
    const n = Math.max(2, Math.round(q.w / 23)),
      w = q.w / n;
    // A solid base and corner studs visibly bound the collision area.
    rect(c, x, floorY - q.h + 12, q.w, q.h - 12, '#250d24');
    rect(c, x, floorY - 7, q.w, 7, '#c02a49');
    for (let i = 0; i < n; i++) {
      const left = x + i * w;
      for (let y = 0; y < q.h - 4; y += 3) {
        const edge = Math.max(0, Math.floor(((1 - y / 26) * w) / 2));
        rect(c, left + edge - 1, floorY - q.h + y, w - 2 * edge + 3, 3, '#ffd7bc');
        if (w > 2 * edge + 2)
          rect(c, left + edge + 2, floorY - q.h + y, w - 2 * edge - 2, 3, '#7b1136');
        if (y > 6) rect(c, left + w / 2, floorY - q.h + y, w / 2 - edge, 3, '#ed3551');
        if (y > 26) rect(c, left + 4, floorY - q.h + y, 4, 3, '#47112d');
      }
    }
    for (const a of [x, x + q.w - 4]) rect(c, a, floorY - q.h + 6, 4, q.h - 5, '#ffb9a2');
    rect(c, x - 2, floorY - 7, q.w + 4, 7, '#2d1226');
  }
  course.gems.forEach((g, i) => {
    const x = g.x - s.scroll,
      y = g.y + Math.sin(time / 9 + i) * 3;
    if (x > 980 || x < -20) return;
    if (s.taken.has(i)) {
      if (!reduced && frames.length) {
        let t = frame;
        while (t > frame - 22 && t >= 0 && frames[t]?.s.taken.has(i)) t--;
        flare(c, x, y, frame - t, 9, '#ffe271');
      }
      return;
    }
    if (g.wick) {
      lantern(c, x, y, g.wick, time);
      return;
    }
    halo(c, x, y, 29, '#ffe854b0');
    for (let j = -4; j <= 4; j++) {
      const width = 14 - 3 * Math.abs(j);
      rect(c, x - width - 1, y + j * 4, 2 * width + 2, 4, '#592a38');
      if (Math.abs(j) < 4) {
        rect(c, x - width + 1, y + j * 4, 2 * width - 2, 4, '#ffed71');
        rect(c, x, y + j * 4, width - 2, 4, '#ffa22d');
      }
    }
    rect(c, x - 4, y - 8, 5, 9, '#fff');
  });
  const y = s.y - 47;
  rect(c, runnerX - 18, floorY - 3, 36, 3, '#160d2bbc');
  if (!reduced) {
    for (let i = 0; i < 6; i++)
      rect(
        c,
        runnerX - 26 - i * 11,
        (s.jumps ? y + 42 + s.vy * -0.7 * i : floorY - 3) - i * 2 * Math.sin(0.25 * s.tick + i),
        6 - i * 0.6,
        3,
        i % 2 === 0 ? '#ffd18b' : '#ffa146',
      );
    if (frame > 0) {
      let t = frame;
      while (t > frame - 21 && t > 0 && frames[t]?.s.jumps === 2) t--;
      if (t && frames[t + 1]?.s.jumps === 2)
        flare(c, runnerX - (frame - t) * 5, frames[t].s.y, frame - t, 10, '#ffc347');
    }
  }
  if (!s.done && guide) {
    for (const p of trajectory(s)) {
      rect(c, p.x - 4, p.y - 5, 8, 7, '#190f31');
      rect(c, p.x - 2, p.y - 4, 4, 4, p.hit ? '#ff5361' : '#fffbd9');
    }
  }
  c.save();
  if (s.slide) {
    c.translate(0, floorY * 0.48);
    c.scale(1, 0.52);
  }
  if (model?.length) {
    const f = model[Math.floor(time / 8) % model.length];
    sprite(c, f.match(/.{16}/g), palette, runnerX - 24, y - 1, 3);
  } else {
    const pose = (!s.jumps && s.tick % 14 < 7) || s.vy < 0;
    for (let j = 0; j < 7; j++) {
      const ty = y + 24 + Math.sin(j * 0.7 + time * 0.32) * 3 + s.vy * 0.14 * j;
      rect(c, runnerX - 13 - j * 5, ty - 1, 6, 8, '#711436');
      rect(c, runnerX - 13 - j * 5, ty, 6, 5, j > 3 ? '#ff8b21' : '#f8352d');
    }
    sprite(c, hood, palette, runnerX - 20, y, 3, pose);
  }
  c.restore();
  trailMark(c, s, opts);
}

function lantern(c, x, y, lit, time) {
  const sway = Math.round(Math.sin(time * 0.047 + x * 0.003) * 2);
  halo(c, x, y, 49, '#ffb61ca9');
  rect(c, x - 4, y - 24, 9, 5, '#2b1327');
  rect(c, x - 9, y - 19, 19, 7, '#2b1327');
  rect(c, x - 14, y - 15, 29, 30, '#36172b');
  rect(c, x - 10, y - 12, 21, 24, '#ed4e23');
  rect(c, x - 7, y - 12, 15, 24, '#ffb124');
  rect(c, x - 3 + sway, y - 7, 6, 16, '#fff6b8');
  rect(c, x - 15, y - 16, 31, 3, '#fddb7f');
  rect(c, x - 15, y + 12, 31, 3, '#ffdd8e');
  rect(c, x - 9, y + 15, 19, 4, '#59212d');
  for (let i = 0; i < lit; i++) rect(c, x - lit * 4 + i * 8 + 2, y + 20, 4, 7, '#ffdf95');
}
function obstacles(c, b, x, t, tick) {
  const w = b.w,
    h = fireHeight(b, tick),
    y = floorY;
  if (b.kind === 'beam') {
    for (let k = 0; k < 8; k++) {
      const left = x + (k * w) / 8;
      rect(c, left, y - 137, w / 8, 97, k % 2 ? '#49223c' : '#331635');
      rect(c, left + 4, y - 129, 3, 68, '#613344');
    }
    for (const level of [139, 66, 47]) {
      rect(c, x - 2, y - level, w + 4, 16, '#23122a');
      rect(c, x - 2, y - level, w + 4, 3, '#f4af60');
      rect(c, x + 2, y - level + 4, w - 2, 7, '#974535');
      for (let j = 6; j < w; j += 30) rect(c, x + j, y - level + 6, 3, 4, '#ffd191');
    }
    for (const d of [1, -1])
      for (let i = 0; i < 6; i++) {
        rect(c, x + w / 2 + d * i * 4 - 2, y - 82 - i * 4, 5, 7, '#ffe690');
        rect(c, x + w / 2 + d * i * 4 - 2, y - 98 - i * 4, 5, 7, '#ef6e29');
      }
    for (let j = 0; j < w - 15; j += 19) rect(c, x + j, y - 31, 10, 3, '#ffe9b0');
    return true;
  }
  if (b.kind === 'fire') {
    rect(c, x - 1, y - 14, w + 2, 15, '#2a0e25');
    halo(c, x + w / 2, y - h * 0.46, 85, '#f851209f');
    for (let k = 0; k < 7; k++) {
      const tx = x + 6 + (k * (w - 11)) / 6,
        sz = k === 3 ? h : h * (0.45 + 0.27 * Math.sin(t * 0.21 + k));
      for (let i = 0; i < sz; i += 4) {
        const xx = tx + Math.round(3 * Math.sin(i * 0.14 + k + t * 0.24));
        rect(c, xx - 7, y - i - 4, 14, 4, i > sz * 0.67 ? '#ff8b23' : '#d62c1e');
        if (i < sz * 0.68) rect(c, xx - 4, y - i - 4, 7, 4, i > sz * 0.32 ? '#ffda48' : '#fff4b6');
      }
    }
    for (let k = 0; k < 4; k++) rect(c, x - 3 + (k * (w - 5)) / 3, y - 8, 11, 8, '#412036');
    return true;
  }
  if (b.kind === 'gap') {
    const fade = c.createLinearGradient(0, y, 0, 480);
    fade.addColorStop(0, '#150c24');
    fade.addColorStop(0.58, '#54213e');
    fade.addColorStop(1, '#e95628');
    rect(c, x, y, w + 0.5, 480 - y, fade);
    for (let i = 0; i < 19; i++)
      rect(c, x + ((i * 37) % w), y + 90 - ((i * 13 + t * 0.64) % 77), 3, 3, '#ffcd7696');
    for (const side of [-1, 1]) {
      const wall = side < 0 ? x : x + w;
      rect(c, wall - 3, y + 1, 6, 89, '#ef562e');
      for (let i = 0; i < 5; i++) {
        rect(c, wall + side * (4 + i * 8) - 4, y, 7, 9, i % 2 ? '#43182e' : '#ffce60');
        rect(c, wall + side * 7 - 3, y + 16 + i * 13, 5, 4, '#ff9779');
      }
    }
    return true;
  }
  return false;
}
function trailMark(c, s, opts) {
  const end = s.path?.end ?? finish;
  const start = 0;
  const flags = s.path?.ticks ?? sections;
  // The spanning bridge carries both remaining distance and the next post.
  const part = (s.tick - start) / (end - start);
  for (let i = 1; i <= 27; i++) {
    const x = i * 27 + 104;
    c.fillStyle = i / 27 <= part ? '#ffd77b' : '#78425c';
    c.fillRect(x, 449, 7, 5);
  }
  rect(c, 110 + 709 * part, 444, 4, 15, '#fff3bd');
  for (const k of flags) {
    const x = 110 + (709 * k) / end;
    const col = s.tick >= k ? '#ffbd50' : '#985670';
    rect(c, x - 2, 425, 5, 29, '#341533');
    rect(c, x - 1, 424, 3, 27, '#edb573');
    for (let i = 0; i < 4; i++) rect(c, x + i * 4, 424 + i, 4, 13 - i * 2, col);
  }
  if (opts.mode === 'ready') return;
  // Two feather shapes follow the courier. An empty outline means that
  // a jump has been spent. No text covers the approaching obstacle.
  for (let j = 0; j < 2; j++) {
    const x = runnerX - 45 - j * 14,
      y = s.y - 37;
    const live = j < 2 - s.jumps;
    for (let k = 0; k < 5; k++) rect(c, x - k * 3, y - k * 3, 5 + k, 8, '#381e32');
    if (live)
      for (let k = 0; k < 5; k++) rect(c, x - k * 3 + 1, y - k * 3 + 1, 4 + k, 4, '#ffe79d');
  }
}

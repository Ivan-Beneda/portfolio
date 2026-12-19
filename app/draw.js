import { floorY, runnerX, track, finish, terrain, padY, sites } from '../lib/arcade.ts';
import { approach, trajectory, flightTrace, sections } from '../lib/training.ts';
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
  for (const q of track.hazards) {
    const x = q.x - s.scroll;
    if (x > 960 || x + q.w < 0) continue;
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
  track.gems.forEach((g, i) => {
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
  const w = (960 * s.tick) / finish;
  rect(c, 0, 472, 960, 8, '#38233d');
  rect(c, 0, 472, w, 8, '#ffc25e');
  for (const k of sections.slice(1, -1)) rect(c, (960 * k) / finish - 1, 470, 3, 10, '#fff7dd');
}

const vessel = [
  '...........k...........',
  '...........k...........',
  '...........y...........',
  '.........fffff.........',
  '........ffhhhff........',
  '.......fhwhhhhhf.......',
  '......fhwwwwwhhhf......',
  '.....fhvvvvvvvvvhf.....',
  '.....fhvaaaaaabvhf.....',
  '...oofhvaabbvvbvhfoo...',
  '..oyofhvbbbvvvvvhfoyo..',
  '.vooofhvvvvvvvvvhfooov.',
  '.vbbbfhhhhhhhhhhhfbbbv.',
  '..vvvfooooyyyoooofvvv..',
  '....vkbbhhhhhhbbkv.....',
  '....vv..mvvvvvm..vv....',
  '...vwh..vmvvvmv..hwv...',
  '...vh....vvvvv....hv...',
  '..vh...............hv..',
  '.fyyhf...........fhyyf.',
];
const metals = {
  a: '#a2f8f6',
  b: '#248ab3',
  v: '#0b1830',
  w: '#ffffff',
  h: '#cadceb',
  y: '#ffdc80',
  o: '#ed803e',
  f: '#182d47',
  m: '#637a8f',
  k: '#ff653b',
};
function shuttle(c, s, mask) {
  const { x, y, tick, fuel } = s;
  if (!s.done && fuel > 0) {
    if (mask & 1) {
      const len = 23 + 2 * Math.round(Math.sin(tick * 2) * 4);
      halo(c, x, y + 23, 37, '#ffbb59aa');
      for (let i = 0; i < len; i += 2) {
        const n = 7 - (i * 6) / len;
        rect(c, x - n, y + 14 + i, n * 2, 2, i > len * 0.68 ? '#ff702a' : '#ffc751');
        if (i < len * 0.57) rect(c, x - n * 0.64, y + 14 + i, n * 1.28, 2, '#fffde6');
      }
    }
    for (const dir of [1, -1])
      if (mask & (dir === 1 ? 2 : 4)) {
        for (let i = 0; i < 6; i++)
          rect(
            c,
            x + (21 + i * 3) * dir,
            y - 2 + i * 0.45,
            3,
            5 - i * 0.6,
            i > 2 ? '#ff9541' : '#fff3b1',
          );
      }
  }
  for (const [j, row] of vessel.entries())
    for (let i = 0; i < row.length; i++) {
      const color = metals[row[i]];
      if (color) rect(c, x + i * 2 - 23, y + j * 2 - 22, 2, 2, color);
    }
  rect(c, x - 1, y - 22, 2, 4, tick % 100 < 45 ? '#ffeada' : '#db6445');
}
function ice(c, s) {
  for (let x = 0; x < 960; x += 4) {
    const y = terrain(s, x);
    rect(c, x, y, 4, 480 - y, '#09162e');
    rect(c, x, y, 4, 5, '#93e4eb');
    rect(c, x, y + 5, 4, 17 + Math.sin(x * 0.15) * 9, '#297295');
    rect(c, x, y + 12, 4, 11 + Math.sin(x * 0.32) * 8, '#153e62');
    if (x % 24 === 0) {
      rect(c, x, y + 34 + 14 * Math.sin(x), 7, 4, '#164066');
      rect(c, x + 7, y + 49, 4, 12, '#102949');
    }
  }
  for (let i = 0; i < 15; i++) {
    const x = (i * 1937 + 111) % 960,
      y = terrain(s, x);
    if (Math.abs(s.site.pad - x) < s.site.width / 2 + 40) continue;
    for (let j = 0; j < 4; j++) rect(c, x + 5 * j, y - 2 - 2 * j, 5, 7 + 2 * j, '#5295bb');
  }
}
export function drawLander(c, s, mask, opts = {}) {
  const { guide, reduced, frames = [], frame = 0 } = opts;
  c.clearRect(0, 0, 960, 480);
  const stage = sites.indexOf(s.site);
  c.fillStyle =
    ['#06234839', '#30165a50', '#210a1e47', '#16333328', '#08133770'][stage] || '#06234839';
  c.fillRect(0, 0, 960, 480);
  const t = reduced ? 0 : s.tick;
  for (let i = 0; i < 70; i++) {
    const x = ((37 + t * 0.22) * i) % 960,
      y = (i * 937 + Math.sin(i) * 43) % 330;
    if (i < 58) rect(c, (i * 643) % 960, y, 2, 2, '#c0f1ff88');
    else if (!reduced)
      rect(
        c,
        (x * 0.02 + 950 + i * 483 - t * 0.23) % 960,
        30 + ((i * 59 + t * 0.43) % 410),
        2,
        2,
        '#d7f0ffb3',
      );
  }
  const { pad, width } = s.site;
  const a = approach(s);
  const target = a.inRange && a.vertical && a.lateral;
  if (!reduced && s.y > 305 && mask & 1) {
    for (let i = 0; i < 30; i++) {
      const x = s.x + (((i * 479 + t * 3) % 142) - 71);
      if (x > 0 && x < 960) rect(c, x, terrain(s, x) - 6 - ((i * 28 + t) % 22), 3, 3, '#99d6efa8');
    }
  }
  ice(c, s);
  // Physical contact is measured under both landing feet, 15 units either side.
  rect(c, pad - width / 2, padY, width, 6, target ? '#a6ffe4' : '#ffd78b');
  rect(c, pad - width / 2, padY + 7, width, 9, '#184053');
  for (let i = 0; i < width - 10; i += 16) rect(c, pad - width / 2 + i, padY + 7, 9, 7, '#338b88');
  for (const d of [-1, 1]) {
    const x = pad + (d * width) / 2;
    rect(c, x - 2, padY - 23, 4, 23, '#d7efff');
    halo(c, x, padY - 23, 20, '#ffbd519e');
    rect(c, x - 4, padY - 28, 8, 7, t % 80 < 35 ? '#fffac9' : '#ffb137');
    for (let i = 0; i < 5; i++) {
      rect(c, pad + d * (i * 5 + 5), padY - 10 + i * 2, 4, 3, '#ddfff7');
      rect(c, pad + d * (i * 5 + 5), padY + 31 + i * 2, 4, 3, '#62b3bc');
    }
  }
  for (let j = frame % 4; j < frame; j += 4) {
    const p = frames[j].s;
    rect(c, p.x - 1, p.y, 3, 3, frames[j].key & 1 ? '#ffb875' : '#bbf9ff93');
  }
  if (!s.done) {
    for (let j = s.y + 32; j < terrain(s, s.x); j += 12) rect(c, s.x - 1, j, 2, 4, '#f4fcff9a');
    if (guide) {
      for (const p of flightTrace(s, mask)) {
        rect(c, p.x - 3, p.y - 3, 7, 7, '#111f37');
        rect(c, p.x - 2, p.y - 2, 5, 5, p.hit ? '#ff8c69' : '#f8ffda');
      }
    }
  }
  if (guide || s.done) {
    c.font = '700 18px Plex, monospace';
    c.textAlign = 'center';
    c.fillStyle = '#b9ffef';
    c.fillText('L – 0' + (stage + 1), pad, padY + 61);
  }
  shuttle(c, s, mask);
}

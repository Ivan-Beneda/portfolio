// Four feet with the same two horizontal contact points as the simulator.
// Blender bakes the vehicle and each view of one valley. The collision
// ridge, instrument symbology, vehicle and plume stay separate at runtime.
import { padY, terrain, sites } from '../lib/arcade.ts';
import { approach, flightTrace } from '../lib/training.ts';

const views = ['ridge', 'basin', 'eclipse', 'outpost', 'glacier'];
const files = new Map();
function read(name) {
  if (files.has(name)) return files.get(name);
  const task = new Promise((resolve) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => resolve(im);
    im.onerror = () => {
      files.delete(name);
      resolve(null);
    };
    im.src = '/luna/' + name + '.webp';
  });
  files.set(name, task);
  return task;
}
export async function loadFlightArt(view) {
  const [back, craft] = await Promise.all([read(views[view] || views[0]), read('ornis')]);
  return { back, craft };
}

function line(c, x, y, u, v, color, w = 1) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.stroke();
}
function bulb(c, x, y, r, color) {
  const glow = c.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, color);
  glow.addColorStop(1, '#00000000');
  c.fillStyle = glow;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function label(c, x, y, txt, color, align = 'center', size = 14) {
  c.font = '700 ' + size + 'px Plex, monospace';
  c.textAlign = align;
  c.lineWidth = 3.5;
  c.lineJoin = 'round';
  c.strokeStyle = '#071014';
  c.strokeText(txt, x, y);
  c.fillStyle = color;
  c.fillText(txt, x, y);
}
const seed = (i) => {
  const a = Math.sin(i * 12.388 + 5.41) * 44389.601;
  return a - Math.floor(a);
};
// The foreground is fixed in world coordinates. Cache it independently
// of the lander to avoid rasterising thousands of stones every frame.
const plates = new WeakMap();
function landscape(s, art, detail) {
  const n = s.survey?.view ?? sites.indexOf(s.site);
  const layer = document.createElement('canvas'),
    scale = detail ? 2 : 1;
  layer.width = 960 * scale;
  layer.height = 480 * scale;
  const c = layer.getContext('2d', { alpha: false });
  c.scale(scale, scale);
  const sky = c.createLinearGradient(0, 0, 0, 384);
  sky.addColorStop(0, '#03060a');
  sky.addColorStop(0.5, n === 2 ? '#211718' : '#0d161c');
  sky.addColorStop(0.9, '#35424c');
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 480);
  for (let i = 0; i < 320; i++) {
    c.fillStyle = 'rgba(225,243,255,' + (0.22 + 0.63 * seed(i + 226)) + ')';
    c.fillRect(seed(i) * 960, seed(i * 7 + 4) * 281, 0.4 + seed(i * 6), 0.5 + seed(i * 6));
  }
  if (art?.back) c.drawImage(art.back, 0, 0, 960, 480);
  else {
    c.fillStyle = '#192832';
    c.beginPath();
    c.moveTo(0, 480);
    for (let i = 0; i < 975; i += 16) c.lineTo(i, 256 + 26 * Math.sin(i / 68) + seed(i) * 27);
    c.lineTo(960, 480);
    c.fill();
  }
  const shade = c.createLinearGradient(0, 0, 0, 380);
  shade.addColorStop(0, '#00142115');
  shade.addColorStop(0.5, '#02080c20');
  shade.addColorStop(1, '#00050c80');
  c.fillStyle = shade;
  c.fillRect(0, 0, 960, 480);
  const bed = c.createLinearGradient(0, 300, 0, 480);
  bed.addColorStop(0, '#7c7261');
  bed.addColorStop(0.44, '#4b4844');
  bed.addColorStop(0.94, '#0e1114');
  c.beginPath();
  c.moveTo(0, 480);
  for (let i = 0; i <= 960; i += 2) c.lineTo(i, terrain(s, i));
  c.lineTo(960, 480);
  c.closePath();
  c.fillStyle = bed;
  c.fill();
  c.save();
  c.clip();
  const grain = detail ? 6400 : 1900;
  for (let j = 0; j < grain; j++) {
    const x = seed(j) * 961,
      y = terrain(s, x) + seed(22 + j) * 145,
      k = 0.55 + 7 * seed(7 * j + 127) ** 5;
    const edge = n === 1 || n === 4;
    c.fillStyle = j % 3 === 0 ? '#cbc4b133' : '#11151c78';
    c.beginPath();
    c.moveTo(x - k * 2, y);
    c.lineTo(x, y - k * 0.68);
    c.lineTo(x + k * (edge ? 2 : 4), y + k * 0.44);
    c.closePath();
    c.fill();
    line(c, x - k, y, x, y - k * 0.65, edge ? '#88bad161' : '#eec89266', 0.55);
  }
  c.restore();
  for (let i = 0; i < 960; i += 3) {
    const y = terrain(s, i),
      z = terrain(s, i + 3);
    const lit = n === 1 || n === 4 ? z > y : y > z;
    line(c, i, y, i + 3, z, lit ? '#dbd2b6' : '#827969', lit ? 1.7 : 1);
  }
  const { pad, width } = s.site;
  c.fillStyle = '#222a2e';
  c.fillRect(pad - width / 2 - 2, padY, width + 4, 18);
  for (let i = pad - width / 2 + 2; i < pad + width / 2 - 8; i += 13) {
    line(c, i, padY + 13, i + 7, padY + 4, '#e6a544', 5);
  }
  for (const d of [-1, 1]) {
    const x = pad + (d * width) / 2;
    line(c, x, padY - 25, x, padY, '#e4d7b6', 3);
    for (let j = 0; j < 4; j++) line(c, x - 2, padY - j * 6, x + 2, padY - j * 6, '#a84121', 2);
    line(c, x + 2 * d, padY - 11, x + 10 * d, padY, '#94908d', 2);
  }
  c.fillStyle = '#080e10';
  c.fillRect(pad - width / 2 + 6, padY + 16, width - 12, 7);
  for (let k = 0; k < 8; k++) line(c, pad - 32 + 9 * k, 418, pad - 29 + 9 * k, 418, '#8b9291', 1.5);
  label(
    c,
    pad,
    446,
    (s.survey ? 'RX' : 'L') + ' 0' + (1 + (s.survey ? s.chapter : n)),
    '#fff4d8',
    'center',
    18,
  );
  return { layer, art, detail };
}
function reticle(c, s, d, t, compact, plotting) {
  const { pad, width } = s.site;
  const color = d.inRange && d.vertical && d.lateral ? '#9dfaca' : '#ffb554';
  line(c, pad - width / 2, padY, pad + width / 2, padY, color, 3);
  for (const dir of [-1, 1]) {
    const x = pad + (dir * width) / 2;
    bulb(c, x, padY - 25, 18, color + 'b5');
    c.fillStyle = t % 66 < 34 ? '#fff5dc' : color;
    c.fillRect(x - 4, padY - 28, 8, 6);
    for (let n = 0; n < 3; n++) {
      const px = pad + dir * (n * 6 + 5),
        py = padY - 10 + n * 2;
      line(c, px, py, px + dir * 4, py - 4, color, 1.5);
      line(c, px, py, px + dir * 4, py + 4, color, 1.5);
    }
  }
  if (s.survey && plotting) {
    for (let i = 0; i < s.survey.rings.length; i++) {
      const [x, y] = s.survey.rings[i];
      const active = i === s.signals,
        done = i < s.signals;
      const col = active ? '#ffe784' : done ? '#81ffdc' : '#c6d3db';
      const r = done ? 13 : 35;
      c.save();
      c.globalAlpha = active ? 1 : done ? 0.6 : 0.5;
      c.translate(x, y);
      const focus = active ? (t / 94) % Math.PI : 0;
      c.strokeStyle = col;
      c.lineWidth = compact ? (active ? 4 : 2.5) : active ? 2.3 : 1.55;
      if (!active && !done) c.setLineDash([6, 5]);
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.arc(0, 0, r, focus + (j * Math.PI) / 2 + 0.065, focus + ((j + 1) * Math.PI) / 2 - 0.16);
        c.stroke();
      }
      if (active) {
        c.rotate(focus);
        for (let j = 0; j < 4; j++) {
          c.rotate(Math.PI / 2);
          line(c, r + 9, 0, r - 3, 0, col, 2);
        }
        c.rotate(-focus);
      }
      c.setLineDash([]);
      if (done) {
        line(c, -7, 0, -1, 6, col, 2);
        line(c, -1, 6, 8, -6, col, 2);
      } else label(c, 0, compact ? 9 : 5, '0' + (i + 1), col, 'center', compact ? 26 : 16);
      c.restore();
    }
  }
}
function drawBoat(c, s, mask, art, d, t) {
  const { x, y } = s;
  const floor = Math.min(terrain(s, x - 15), terrain(s, x + 15));
  const size = 20 + Math.min(14, d.height * 0.13);
  c.fillStyle = 'rgba(0,0,0,' + (0.82 - Math.min(0.67, d.height / 225)) + ')';
  c.beginPath();
  c.ellipse(x, floor + 1, size, 3.8, 0, 0, 2 * Math.PI);
  c.fill();
  if (!s.done && s.fuel > 0) {
    if (mask & 1) {
      const h = 12 + Math.sin(t * 1.03) * 2 + Math.min(35, d.height * 1.4);
      const flame = c.createLinearGradient(0, y + 7, 0, y + h);
      flame.addColorStop(0, '#f8feff');
      flame.addColorStop(0.24, '#57d8ff');
      flame.addColorStop(0.7, '#ef8b3399');
      flame.addColorStop(1, '#ffb84400');
      c.beginPath();
      c.moveTo(x - 3, y + 9);
      c.lineTo(x - 8, y + 18);
      c.lineTo(x - 3, y + h);
      c.lineTo(x + 4, y + h - 1);
      c.lineTo(x + 7, y + 16);
      c.lineTo(x + 3, y + 9);
      c.closePath();
      c.fillStyle = flame;
      c.fill();
      bulb(c, x, y + 12, 21, '#88cdefff');
      if (d.height < 50 && t) {
        for (let j = 0; j < 39; j++) {
          const frac = (j / 39 + t * 0.036) % 1;
          const xo = x + (j % 2 ? 1 : -1) * frac * 68;
          c.fillStyle = 'rgba(230,213,181,' + (1 - frac) * 0.68 + ')';
          c.fillRect(xo, terrain(s, xo) - 2 - seed(j) * 22 * frac, 4, 1.45);
        }
      }
    }
    const direction = (mask & 2 ? 1 : 0) - (mask & 4 ? 1 : 0);
    if (direction) {
      for (let k = 0; k < 6; k++)
        line(
          c,
          x + direction * 14,
          y,
          x + direction * (22 + seed(k + t) * 14),
          y + k - 3,
          k % 2 ? '#ffcd8995' : '#e7f2ffb0',
          1.25,
        );
    }
  }
  c.save();
  c.translate(x, y);
  if (!s.done) c.rotate(Math.max(-0.1, Math.min(0.1, s.vx * 0.028)) * Math.min(1, d.height / 36));
  if (art?.craft) c.drawImage(art.craft, -21.5, -21.1, 43, 43);
  else {
    c.fillStyle = '#f0e2c1';
    c.fillRect(-10, -13, 20, 20);
    c.fillStyle = '#e65326';
    c.fillRect(-11, -1, 22, 6);
    for (let k of [-1, 1]) line(c, k * 9, 3, k * 15, 18, '#dae9fa', 2);
  }
  if (!s.done && t % 89 < 32) bulb(c, -2.5, -18, 6, '#ff8324');
  c.restore();
}

// The arrow shares the target's altitude. It stays lit until the target is
// visible on a portrait instrument display.
function bearing(c, s, viewport, english) {
  const ring = s.survey?.rings[s.signals];
  const target = ring || [s.site.pad, padY - 14];
  const { offset, width } = viewport;
  if (target[0] > offset + 24 && target[0] < offset + width - 24) return;
  const dir = target[0] < offset + 24 ? -1 : 1;
  const x = dir < 0 ? offset + 17 : offset + width - 17;
  const y = target[1];
  const hue = ring ? '#ffe784' : '#9dfaca';
  c.save();
  c.translate(x, y);
  c.fillStyle = hue;
  c.strokeStyle = '#0a1520';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-dir * 19, 16);
  c.lineTo(-dir * 19, -16);
  c.closePath();
  c.stroke();
  c.fill();
  label(
    c,
    -dir * 32,
    9,
    ring ? '0' + (s.signals + 1) : english ? 'PAD' : 'CIEĽ',
    hue,
    dir < 0 ? 'left' : 'right',
    25,
  );
  c.restore();
}
export function drawLander(c, s, mask, opts = {}) {
  const { art, detail = true, reduced, frames = [], frame = 0, guide, mode } = opts;
  let cache = plates.get(s.site);
  if (cache?.art !== art || cache?.detail !== detail || !cache) {
    cache = landscape(s, art, detail);
    plates.set(s.site, cache);
  }
  const t = reduced ? 0 : s.tick;
  const d = approach(s);
  c.save();
  c.clearRect(0, 0, 960, 480);
  c.drawImage(cache.layer, 0, 0, 960, 480);
  const compact = opts.viewport?.width < 960;
  const plotting = mode === 'playing' || mode === 'movie' || mode === 'review';
  reticle(c, s, d, t, compact, plotting);
  if (compact && !s.done && plotting) bearing(c, s, opts.viewport, opts.english);
  const replay = mode === 'review' || mode === 'movie';
  if (mode !== 'ready' && !s.done && frame > 2) {
    const lead = Math.min(470, Math.max(-470, s.vx * 72));
    const danger = d.height < 82 && (!d.inRange || !d.vertical || !d.lateral);
    const tint = danger ? '#ff9850' : '#bdebe5';
    c.save();
    c.setLineDash([4, 6]);
    line(c, s.x, s.y + 25, s.x, s.y + d.height + 17, tint + '88', 1.2);
    c.restore();
    if (Math.abs(lead) > 9) line(c, s.x, s.y + 27, s.x + lead * 0.34, s.y + 27, tint, 2);
    if (d.height < 175) {
      const sign = s.x > 820 ? -1 : 1,
        x = s.x + sign * 50;
      line(c, x - 4, s.y, x + 4, s.y, tint, 1.6);
      line(c, x, s.y - 19, x, s.y + 19, tint, 1.1);
      const yy = s.y + Math.max(-22, Math.min(22, s.vy * 7));
      line(c, x - 5, yy, x + 5, yy, tint, 3);
      label(
        c,
        x + sign * 9,
        s.y + 5,
        (s.vy > 0 ? '↓' : '↑') + Math.abs(s.vy).toFixed(1),
        tint,
        sign > 0 ? 'left' : 'right',
        compact ? 26 : 17,
      );
    }
    if (guide)
      for (const q of flightTrace(s, mask)) {
        bulb(c, q.x, q.y, 5, q.hit ? '#ff773388' : '#0b1115cc');
        c.fillStyle = q.hit ? '#ff985f' : '#e3f6e1';
        c.fillRect(q.x - 1.6, q.y - 1.6, 3.2, 3.2);
      }
  }
  for (let j = replay || s.done ? 0 : Math.max(0, frame - 68); j < frame; j += 5) {
    const p = frames[j].s;
    c.fillStyle = frames[j].key & 1 ? '#ffd69796' : '#c9efef91';
    c.fillRect(p.x - 1, p.y - 1, 2.4, 2.4);
  }
  drawBoat(c, s, mask, art, d, t);
  c.restore();
}

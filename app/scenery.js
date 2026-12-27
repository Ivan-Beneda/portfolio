// Ember Run · silhouettes, roadside structures and nearer trees are drawn on
// separate planes. Only the local part of the track is painted each frame.
import { floorY, finish } from '../lib/arcade.ts';
import { markers } from '../lib/training.ts';

function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}
const stamp = new Map();
function pattern(name, w, h, fn) {
  if (!stamp.has(name)) {
    const tile = document.createElement('canvas');
    tile.width = w;
    tile.height = h;
    fn(tile.getContext('2d'));
    stamp.set(name, tile);
  }
  return stamp.get(name);
}
function fir(c, x, y, height, seed, pine, glint) {
  rect(c, x - 2, y - height, 4, height, pine);
  for (let i = 3; i < height * 0.9; i += 4) {
    const n = Math.ceil(
      (i * 0.25 + 4 * Math.sin(seed + i * 0.14)) * (0.97 + 0.19 * Math.cos(i * 0.41)),
    );
    rect(c, x - n, y - height + i, n * 2 + 1, 4, pine);
    if (i % 20 < 9) {
      rect(c, x + n - 2, y - height + i, 3, 3, glint);
      rect(c, x - n - 2, y - height + i + 4, 3, 3, pine);
    }
  }
}
function forest(c, x, near) {
  const src = pattern(near ? 'thicket' : 'ridge', 1216, 179, (ctx) => {
    for (let i = 0; i < 38; i++) {
      const length =
        (near ? 40 : 27) + (near ? 98 : 56) * Math.pow(0.5 + 0.5 * Math.sin(i * 1.04 + 4), 2);
      fir(
        ctx,
        16 + 32 * i,
        179,
        length,
        i + 2,
        near ? '#271539' : '#422044',
        near ? '#743253' : '#a44b69',
      );
    }
  });
  const local = -(Math.floor(x) % 1216);
  c.drawImage(src, local, 209);
  if (local < -256) c.drawImage(src, local + 1216, 209);
}
function arches(c, x) {
  for (let i = 0; i < 9; i++) {
    const left = x + i * 106;
    if (left < -112 || left > 960) continue;
    rect(c, left, 256, 106, 11, '#6f314c');
    rect(c, left, 256, 106, 2, '#ffb070');
    rect(c, left + 4, 267, 13, 121, '#542747');
    for (let n = 0; n < 10; n++) {
      const w = 46 - Math.round(Math.sqrt(46 * 46 - (46 - 4 * n) ** 2));
      rect(c, left + 17, 267 + n * 4, w, 4, '#542747');
      rect(c, left + 110 - w, 267 + n * 4, w, 4, '#542747');
    }
    rect(c, left + 4, 269, 3, 113, '#92455e');
    rect(c, left + 1, 300, 18, 6, '#562945');
    rect(c, left + 4, 245, 4, 11, '#69314a');
    rect(c, left, 247, 106, 2, '#69314a');
  }
}
function train(c, x, t) {
  const left = x + 105 + ((t * 1.7) % 810);
  for (let k = 0; k < 4; k++) {
    const a = left - k * 61;
    if (a < x || a > 940) continue;
    rect(c, a, 234, 58, 18, '#5b2641');
    rect(c, a, 234, 53, 2, '#ffc177');
    if (k === 0) {
      rect(c, a + 38, 226, 8, 13, '#5b2641');
      rect(c, a + 52, 243, 6, 5, '#fff2a1');
      for (let i = 0; i < 7; i++)
        rect(
          c,
          a + 35 - i * 10,
          215 - i * 6 - Math.sin(i + t / 17) * 3,
          7 + i * 2,
          8 + i,
          '#f5aaa16b',
        );
    }
    for (let j = 0; j < (k === 0 ? 2 : 5); j++) rect(c, a + 4 + j * 10, 239, 7, 5, '#ffce67');
    for (let j = 0; j < 3; j++) rect(c, a + 5 + j * 18, 252, 11, 4, '#2d1731');
  }
}
function tower(c, x, kind, t) {
  const dark = '#2a1538',
    wall = '#54203d',
    edge = '#8f3651';
  let y = kind === 2 ? 164 : 207;
  for (let j = 0; j < 3; j++) {
    rect(c, x - 23 + j * 3, y + 50 * j, 49 - 6 * j, 55, wall);
    rect(c, x + 10, y + 50 * j, 14, 54, dark);
    rect(c, x - 23, y + 50 * j, 4, 46, edge);
    for (let b = 0; b < 3; b++)
      rect(c, x - 17 + b * 9, y + 50 * j + 5, 5, 12, b === 0 ? '#ffcd70' : '#ba4a48');
    rect(c, x - 25, y + 50 * j + 37, 53, 5, dark);
  }
  rect(c, x - 31, y - 4, 63, 8, dark);
  rect(c, x - 28, y - 27, 55, 23, wall);
  for (let i = -2; i <= 2; i++)
    rect(c, x + i * 10 - 3, y - 24, 6, 14, i === 2 ? '#fd8950' : '#ffce68');
  if (kind === 1 || kind === 3) {
    for (let i = 0; i < 4; i++) {
      rect(c, x - 33 + i * 18, y - 38, 10, 12, dark);
    }
    for (let k = 0; k < 12; k++) {
      const drift = Math.sin(k * 0.7 + t / 6) * 3;
      rect(
        c,
        x - 9 + drift + k * 0.7,
        y - 54 - k * 2.7,
        18 - k,
        12,
        k < 4 ? '#ec4433' : k < 8 ? '#fb762f' : '#ffc258',
      );
    }
  } else {
    for (let i = 0; i < 13; i++)
      rect(c, x - 37 + i * 3, y - 29 - i * 3, 74 - i * 6, 3, i % 4 === 0 ? edge : dark);
    rect(c, x - 1, y - 98, 3, 38, dark);
    for (let i = 0; i < 10; i++)
      rect(c, x - i * 4, y - 98 + Math.sin(i - t * 0.1) * 3, 5, 14 - i * 0.6, '#f4483f');
  }
  if (kind === 2) {
    // Clock face with a short hour hand and a long minute hand.
    for (let i = -4; i <= 4; i++) {
      const width = Math.floor(Math.sqrt(23 ** 2 - (i * 5) ** 2));
      rect(c, x - width, y - 16 + i * 5, width * 2, 5, '#401432');
    }
    for (let i = -4; i <= 4; i++) {
      const width = Math.floor(Math.sqrt(18 ** 2 - (i * 4) ** 2));
      rect(c, x - width, y - 16 + i * 4, width * 2, 4, '#ffbf6a');
    }
    rect(c, x - 1, y - 27, 3, 15, dark);
    for (let i = 0; i < 4; i++) rect(c, x + i * 2, y - 14 + i, 3, 3, dark);
  }
}
export function dusk(c, s, reduced) {
  const t = reduced ? 0 : s.tick,
    distance = reduced ? 0 : s.scroll;
  const marks = s.path?.marks ?? markers;
  const progress = s.tick / (s.path?.end ?? finish);
  const darkness = s.path
    ? s.chapter === 6
      ? 0.73 - 0.67 * progress
      : s.path.night + 0.1 * progress
    : 0.08 + 0.6 * progress;
  c.fillStyle = 'rgba(25,17,75,' + darkness + ')';
  c.fillRect(0, 0, 960, 388);
  for (let n = 0; n < 95; n++) {
    let x = (n * 317) % 960,
      y = (n * n * 21 + 73 * n) % 188;
    c.globalAlpha = Math.max(0, darkness - 0.15) * (0.78 + 0.18 * Math.cos(n + t * 0.025));
    rect(c, x, y, n % 5 ? 2 : 3, 2, '#fffbd9');
  }
  c.globalAlpha = 1;
  for (let k = 0; k < 7; k++) {
    const x = ((1400 + ((193 * k) % 110) - ((t * 0.36) % 1200) + 1200) % 1200) - 110;
    const y = 95 + 19 * Math.sin(k * 1.4 + t * 0.024) + k * 5;
    for (let i = -2; i <= 2; i++)
      rect(c, x + i * 4, y - Math.sin(t * 0.2 + k) * Math.abs(i) * 2, 4, 3, '#5a244a');
  }
  if (!reduced) {
    const x = 1120 - s.scroll * 0.19;
    if (x > -994 && x < 960) {
      arches(c, x);
      train(c, x, t);
    }
  }
  forest(c, distance * 0.25, false);
  for (let k = 0; k < Math.min(4, marks.length); k++) {
    const x = (k ? 425 : 1160) + (marks[k] - 134 - distance) * 0.34;
    if (x >= -225 && x < 1100) tower(c, x, k, t);
  }
  forest(c, distance * 0.53, true);
  const pulse = pattern('roll', 256, 92, (ctx) => {
    rect(ctx, 0, 0, 256, 92, '#160d2b');
    for (let i = 0; i < 4; i++) {
      let x = i * 64;
      rect(ctx, x, 0, 64, 5, '#ffbb6d');
      rect(ctx, x, 5, 64, 5, '#b74542');
      rect(ctx, x + 1, 10, 62, 12, '#632d4d');
      rect(ctx, x + 7, 11, 27, 3, '#984360');
      rect(ctx, x + 5, 22, 18, 3, '#371837');
      rect(ctx, x + 42, 13, 12, 4, '#843855');
    }
    for (let i = 0; i < 9; i++) {
      const w = 77 - 8 * i;
      rect(ctx, 0, 25 + i * 7, w, 7, '#3c1b3d');
      rect(ctx, 256 - w, 25 + i * 7, w, 7, '#3c1b3d');
      rect(ctx, w, 25 + i * 7, 4, 7, '#6f2d4d');
      rect(ctx, 256 - w - 4, 25 + i * 7, 4, 7, '#6f2d4d');
    }
    for (let j = 0; j < 3; j++) {
      rect(ctx, 2, 28 + 22 * j, 37 - j * 10, 13, '#522042');
      rect(ctx, 234, 29 + 21 * j, 16, 11, '#522042');
    }
  });
  for (let x = -Math.round(s.scroll % 256); x < 960; x += 256) c.drawImage(pulse, x, floorY);
  for (const [k, mark] of marks.entries()) {
    const x = mark - s.scroll;
    if (x < -40 || x > 980) continue;
    const last = k === marks.length - 1;
    rect(c, x - 13, 269, 7, 119, '#23122f');
    rect(c, x - 13, 269, 2, 119, '#ad6545');
    for (let i = 0; i < 14; i++) {
      let y = 273 + 2 * Math.floor(Math.sin(i * 0.47 - t * 0.09) * 2);
      rect(c, x - 6 + i * 4, y, 4, 31 - Math.max(0, i * 3 - 24), last ? '#fffbd5' : '#e13936');
      if (last)
        for (let j = 0; j < 3; j++)
          if (i < 10)
            rect(c, x - 6 + i * 4, y + (j * 2 + (Math.floor(i / 2) % 2)) * 5, 4, 5, '#2a163a');
    }
    if (!last) {
      for (let j = 0; j <= k; j++) rect(c, x + 5 + j * 8, 282, 4, 11, '#fff8c2');
    }
  }
}

import { floorY, runnerX, track, finish, terrain, padY } from '../lib/arcade.ts';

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
export function drawRunner(c, s) {
  c.clearRect(0, 0, 960, 480);
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 - ((s.scroll * 0.34) % 990) + 990) % 990,
      y = 120 + ((i * 71 + s.tick / 2) % 255);
    rect(c, x, y, 3, 3, '#ffe4959e');
  }
  rect(c, 0, floorY, 960, 92, '#160d2b');
  for (let x = -(s.scroll % 64); x < 960; x += 64) {
    rect(c, x, floorY, 64, 5, '#ffb057');
    rect(c, x, floorY + 5, 64, 6, '#a84447');
    rect(c, x + 2, floorY + 11, 60, 14, '#5e284d');
    rect(c, x + 7, floorY + 25, 31, 6, '#482044');
    rect(c, x + 35, floorY + 31, 20, 8, '#2c163c');
    rect(c, x + 18, floorY + 13, 17, 3, '#783355');
    rect(c, x + 52, floorY - 5, 4, 5, '#ffa253');
  }
  for (const q of track.hazards) {
    const x = q.x - s.scroll;
    if (x > 960 || x + q.w < 0) continue;
    const n = Math.max(1, Math.round(q.w / 26)),
      w = q.w / n;
    for (let i = 0; i < n; i++) {
      const left = x + i * w;
      for (let y = 0; y < q.h; y += 4) {
        const edge = Math.floor(((1 - y / q.h) * w) / 2);
        rect(c, left + edge - 1, floorY - q.h + y, w - 2 * edge + 3, 4, '#ffbdd0');
        rect(c, left + edge + 2, floorY - q.h + y, w - 2 * edge - 2, 4, '#401448');
        if (y > 12) rect(c, left + w / 2, floorY - q.h + y, w / 2 - edge - 1, 4, '#ae2453');
      }
    }
  }
  track.gems.forEach((g, i) => {
    const x = g.x - s.scroll,
      y = g.y + Math.sin(s.tick / 9 + i) * 3;
    if (s.taken.has(i) || x > 970 || x < -15) return;
    c.shadowBlur = 18;
    c.shadowColor = '#ffe254';
    for (let j = -3; j <= 3; j++)
      rect(c, x - 10 + Math.abs(j) * 3, y + j * 4, 20 - Math.abs(j) * 6, 4, '#ffed71');
    c.shadowBlur = 0;
    rect(c, x - 4, y - 8, 5, 9, '#fff');
  });
  const y = s.y - 47;
  for (let j = 0; j < 4; j++)
    rect(
      c,
      runnerX - 18 - j * 5,
      y + 24 + Math.sin(j * 0.7 + s.tick * 0.32) * 3,
      6,
      6,
      j > 2 ? '#ff8b21' : '#f8352d',
    );
  sprite(c, hood, palette, runnerX - 20, y, 3, !s.jumps && s.tick % 14 < 7);
  rect(c, 0, 475, (960 * s.tick) / finish, 5, '#ffc25e');
}
export function drawLander(c, s, mask) {
  c.clearRect(0, 0, 960, 480);
  for (let x = 0; x < 960; x += 4) {
    const y = terrain(s, x);
    rect(c, x, y, 4, 480 - y, '#0b102c');
    rect(c, x, y, 4, 5, '#5aa5bc');
    rect(c, x, y + 5, 4, 13 + Math.sin(x * 0.15) * 9, '#225374');
    if (x % 24 === 0) rect(c, x, y + 28 + 14 * Math.sin(x), 7, 4, '#17324f');
  }
  const { pad, width } = s.site;
  rect(c, pad - width / 2, padY, width, 6, '#80ffe1');
  for (let i = 0; i < width - 10; i += 16) rect(c, pad - width / 2 + i, padY + 7, 9, 7, '#338b88');
  for (const x of [pad - width / 2, pad + width / 2]) {
    rect(c, x - 2, padY - 23, 4, 23, '#d7efff');
    rect(c, x - 4, padY - 28, 8, 7, '#ffb137');
    c.shadowBlur = 15;
    c.shadowColor = '#ffbf2f';
    rect(c, x - 4, padY - 28, 8, 7, '#fff79c');
    c.shadowBlur = 0;
  }
  const x = s.x,
    y = s.y;
  if (!s.done && s.fuel > 0) {
    if (mask & 1) {
      rect(c, x - 7, y + 11, 14, 16 + (s.tick % 5), '#ff7839');
      rect(c, x - 3, y + 11, 6, 23 + (s.tick % 5), '#ffe485');
    }
    if (mask & 2) rect(c, x + 15, y, 15, 4, '#ffae46');
    if (mask & 4) rect(c, x - 30, y, 15, 4, '#ffae46');
  }
  for (const d of [-1, 1]) {
    rect(c, x + 12 * d - 2, y + 7, 4, 9, '#d0e7f1');
    rect(c, x + 14 * d - 5, y + 14, 10, 4, '#ffe488');
    rect(c, x + 15 * d - 3, y - 3, 6, 11, '#eb7737');
  }
  rect(c, x - 13, y - 8, 26, 18, '#aac1db');
  rect(c, x - 10, y - 15, 20, 25, '#efffff');
  rect(c, x - 7, y - 10, 14, 10, '#15455f');
  rect(c, x - 4, y - 10, 8, 4, '#67faff');
  rect(c, x - 8, y + 7, 16, 5, '#ed9245');
  for (let j = y + 32; j < terrain(s, x); j += 12) rect(c, x - 1, j, 2, 4, '#f4fcff9a');
}

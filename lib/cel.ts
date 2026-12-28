import { stroke } from './pixels.ts';

export type Rect = { x: number; y: number; w: number; h: number };

export function bounds(a: number, b: number): Rect {
  const x = Math.min(a % 16, b % 16),
    y = Math.min(a >> 4, b >> 4);
  return { x, y, w: Math.abs((a % 16) - (b % 16)) + 1, h: Math.abs((a >> 4) - (b >> 4)) + 1 };
}

export const inRect = (at: number, b: Rect) =>
  at % 16 >= b.x && at % 16 < b.x + b.w && at >> 4 >= b.y && at >> 4 < b.y + b.h;
export const offsetRect = (b: Rect, x: number, y: number): Rect => ({
  ...b,
  x: Math.max(0, Math.min(16 - b.w, b.x + x)),
  y: Math.max(0, Math.min(16 - b.h, b.y + y)),
});

export function excerpt(src: string, b: Rect) {
  return Array.from({ length: b.h }, (_, y) =>
    src.slice((y + b.y) * 16 + b.x, (y + b.y) * 16 + b.x + b.w),
  );
}

export function lift(src: string, b: Rect) {
  return [...src].map((c, i) => (inRect(i, b) ? '0' : c)).join('');
}

export function stamp(src: string, rows: string[], x: number, y: number, opaque = false) {
  const box = offsetRect({ x: 0, y: 0, w: rows[0].length, h: rows.length }, x, y);
  const bytes = [...src];
  rows.forEach((s, j) =>
    [...s].forEach((value, i) => {
      if (value !== '0' || opaque) bytes[16 * (j + box.y) + i + box.x] = value;
    }),
  );
  return { frame: bytes.join(''), box };
}

// Rebuild every intermediate preview from the start state. A drag over
// differently coloured ink should never leave a trail in the finished cel.
export function translate(src: string, b: Rect, x: number, y: number, duplicate = false) {
  return stamp(duplicate ? src : lift(src, b), excerpt(src, b), b.x + x, b.y + y);
}
export function transform(src: string, b: Rect, turn: boolean) {
  const rows = excerpt(src, b);
  const pixels = turn
    ? Array.from({ length: b.w }, (_, x) =>
        rows
          .map((s) => s[x])
          .reverse()
          .join(''),
      )
    : rows.map((r) => [...r].reverse().join(''));
  return stamp(
    lift(src, b),
    pixels,
    b.x + Math.floor((b.w - pixels[0].length) / 2),
    b.y + Math.floor((b.h - pixels.length) / 2),
  );
}

type Figure = 'line' | 'box' | 'oval';
export function figure(
  src: string,
  kind: Figure,
  from: number,
  to: number,
  color: number,
  mirror = false,
) {
  const { x, y, w, h } = bounds(from, to);
  if (kind === 'line' || w === 1 || h === 1) return stroke(src, from, to, color, mirror);
  const value = color.toString(16);
  const data = [...src];
  const mark = (i: number, j: number) => {
    data[(j + y) * 16 + x + i] = value;
    if (mirror) data[(j + y) * 16 + 15 - x - i] = value;
  };
  if (kind === 'box') {
    for (let i = 0; i < w; i++) {
      mark(i, 0);
      mark(i, h - 1);
    }
    for (let j = 1; j < h - 1; j++) {
      mark(0, j);
      mark(w - 1, j);
    }
  } else {
    // Trace both halves from their outside edge to keep the axis reflections
    // exact for even widths, narrow ovals and reversed pointer directions.
    const rx = (w - 1) / 2,
      ry = (h - 1) / 2;
    const edge = (x: number, r: number, s: number) =>
      Math.round(s * (1 - Math.sqrt(Math.max(0, 1 - ((x - r) / r) ** 2))));
    for (let i = 0; i <= rx; i++) {
      const j = edge(i, rx, ry);
      for (const row of [j, h - 1 - j]) {
        mark(i, row);
        mark(w - 1 - i, row);
      }
    }
    for (let j = 0; j <= ry; j++) {
      const i = edge(j, ry, rx);
      for (const col of [i, w - 1 - i]) {
        mark(col, j);
        mark(col, h - 1 - j);
      }
    }
  }
  return data.join('');
}

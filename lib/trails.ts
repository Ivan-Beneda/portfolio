import type { Board } from './crates.ts';
import { decode, move, offsets, encode } from './crates.ts';
const xsb: Record<string, string> = { X: '#', _: ' ', p: '@', P: '+', o: '.', b: '$', B: '*' };
export function toXSB(code: string) {
  if (!decode(code)) throw Error('map');
  return (
    [...code]
      .map((c) => xsb[c])
      .join('')
      .match(/.{7}/g)!
      .join('\n') + '\n'
  );
}
export function fromXSB(text: string) {
  if (typeof text !== 'string' || text.length > 2048) return null;
  const rows = text
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/);
  if (rows.length !== 7 || rows.some((row) => row.length !== 7)) return null;
  const symbols: Record<string, string> = { '-': '_', _: '_' };
  for (const [k, v] of Object.entries(xsb)) symbols[v] = k;
  const code = rows
    .join('')
    .split('')
    .map((v) => symbols[v] ?? '?')
    .join('');
  return decode(code) ? code : null;
}
export function rotateMap(code: string) {
  return Array.from({ length: 49 }, (_, i) => code[(6 - (i % 7)) * 7 + Math.floor(i / 7)]).join('');
}
export function reflect(code: string) {
  return Array.from({ length: 49 }, (_, i) => code[i + 6 - 2 * (i % 7)]).join('');
}
export function paintCells(code: string, cells: number[], tile: string) {
  if (!Object.hasOwn(xsb, tile)) return code;
  const tiles = [...code];
  for (const k of cells) {
    if (!Number.isInteger(k) || k <= 7 || k >= 41 || k % 7 === 0 || k % 7 === 6) continue;
    if (tile === 'p' || tile === 'P') {
      const actor = tiles.findIndex((c) => c === 'p' || c === 'P');
      if (actor !== -1) tiles[actor] = tiles[actor] === 'P' ? 'o' : '_';
    }
    tiles[k] = tile;
  }
  return tiles.join('');
}
// Reverse the pushes that could enter a target. Every potential move must have
// a free square behind the box for the porter. Ignoring other crates yields a
// conservative list, not a proof of solvability.
export function deadCells(code: string) {
  if (code.length !== 49) return new Set<number>();
  const free = (k: number) => k >= 0 && k < 49 && code[k] !== 'X';
  const queue = Array.from(code).flatMap((c, k) => ('oPB'.includes(c) ? [k] : []));
  const good = new Set(queue);
  for (let i = 0; i < queue.length; i++)
    for (const d of offsets) {
      const next = queue[i] + d;
      if (!good.has(next) && free(next) && free(next + d)) {
        good.add(next);
        queue.push(next);
      }
    }
  return new Set([...code].flatMap((_, k) => (free(k) && !good.has(k) ? [k] : [])));
}
// Walking to a distant tile cannot accidentally move a box.
export function walk(b: Board, target: number) {
  const seen = new Set([b.player]),
    queue = [{ pos: b.player, path: '' }];
  for (let i = 0; i < queue.length; i++) {
    const { pos, path } = queue[i];
    if (pos === target) return path;
    for (let d = 0; d < 4; d++) {
      const p = pos + offsets[d];
      if (seen.has(p) || b.map[p] === 'X' || b.boxes.includes(p)) continue;
      queue.push({ pos: p, path: path + d });
      seen.add(p);
    }
  }
  return null;
}
export function trace(b: Board, path: string) {
  let board = b,
    solution = '',
    pushes = 0;
  const frames = [encode(b)];
  for (const step of path) {
    const d = Number(step),
      next = move(board, d);
    if (!next) throw Error('invalid path');
    const pushed = next.boxes !== board.boxes;
    solution += (pushed ? 'URDL' : 'urdl')[d];
    if (pushed) pushes++;
    board = next;
    frames.push(encode(board));
  }
  return { solution, board, pushes, frames };
}

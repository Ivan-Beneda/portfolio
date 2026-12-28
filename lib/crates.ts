/** A 7×7 tile map is encoded as 49 URL-safe characters. X wall, _ floor,
 * o target, b box, B filled target, p player, P player on target. */
export const levels = [
  'XXXXXXX/X_____X/X_____X/X_pb_oX/X_____X/X_____X/XXXXXXX',
  'XXXXXXX/X____oX/X_____X/X___b_X/Xp____X/X_____X/XXXXXXX',
  'XXXXXXX/X_____X/X__o__X/X_X_b_X/X_o_b_X/X__p__X/XXXXXXX',
  'XXXXXXX/Xo_X__X/X_____X/X_b_b_X/X__X_pX/X__X_oX/XXXXXXX',
  'XXXXXXX/X__o__X/X_X_X_X/X_bop_X/X__b__X/X__X__X/XXXXXXX',
  'XXXXXXX/X___o_X/X_b__XX/X_X___X/Xp_b__X/XX__o_X/XXXXXXX',
  'XXXXXXX/Xo__X_X/X__b__X/X_X_b_X/X_pX__X/X____oX/XXXXXXX',
  'XXXXXXX/XX__o_X/X_p___X/X_Xbb_X/X___X_X/Xo____X/XXXXXXX',
  // Upper yard, stages 9–16. Both crates must move several times.
  'XXXXXXX/X_X___X/X____XX/X__bb_X/X___p_X/Xo___oX/XXXXXXX',
  'XXXXXXX/X__X_pX/X__Xb_X/X____oX/XobX__X/X_____X/XXXXXXX',
  'XXXXXXX/XX___oX/XXbbX_X/X_____X/X_____X/Xp_Xo_X/XXXXXXX',
  'XXXXXXX/Xo_pX_X/X___oXX/X__bb_X/X_X___X/XX___XX/XXXXXXX',
  'XXXXXXX/X_____X/X_o_o_X/X_Xb__X/X__b__X/XXp_X_X/XXXXXXX',
  'XXXXXXX/Xo___XX/XX_bb_X/X__X__X/X__o_XX/X__p__X/XXXXXXX',
  'XXXXXXX/X_____X/XXbX__X/Xp__b_X/X____XX/Xo_o_XX/XXXXXXX',
  'XXXXXXX/XXX__oX/X____oX/X__b_XX/XpXbX_X/X_____X/XXXXXXX',
].map((x) => x.replaceAll('/', ''));
export type Board = { map: string; player: number; boxes: number[]; targets: number[] };
export const offsets = [-7, 1, 7, -1];
export function decode(code: string): Board | null {
  if (typeof code !== 'string' || !/^[X_obBpP]{49}$/.test(code)) return null;
  let player = -1;
  const boxes: number[] = [],
    targets: number[] = [];
  for (let i = 0; i < 49; i++) {
    const c = code[i];
    if ((i < 7 || i >= 42 || i % 7 === 0 || i % 7 === 6) && c !== 'X') return null;
    if (c === 'p' || c === 'P') {
      if (player >= 0) return null;
      player = i;
    }
    if (c === 'o' || c === 'B' || c === 'P') targets.push(i);
    if (c === 'b' || c === 'B') boxes.push(i);
  }
  if (player < 0 || !boxes.length || boxes.length !== targets.length || boxes.length > 3)
    return null;
  return { map: code, player, boxes, targets };
}
export function solved(b: Board) {
  return b.boxes.every((k) => b.targets.includes(k));
}
export function move(b: Board, dir: number): Board | null {
  const d = offsets[dir],
    k = b.player + d;
  if (!d || b.map[k] === 'X') return null;
  let boxes = b.boxes;
  if (boxes.includes(k)) {
    if (b.map[k + d] === 'X' || boxes.includes(k + d)) return null;
    boxes = boxes.map((i) => (i === k ? k + d : i));
  }
  return { ...b, player: k, boxes };
}
export function encode(b: Board) {
  return [...b.map]
    .map((c, k) => {
      if (c === 'X') return c;
      const goal = b.targets.includes(k);
      return b.player === k
        ? goal
          ? 'P'
          : 'p'
        : b.boxes.includes(k)
          ? goal
            ? 'B'
            : 'b'
          : goal
            ? 'o'
            : '_';
    })
    .join('');
}
// A box may enter a cell only if its pusher can stand one step behind it.
// Valid levels have a closed border, so every candidate start is in bounds.
export function reverseDistances(map: string, target: number): number[] {
  const dist = Array<number>(49).fill(-1);
  if (!Number.isInteger(target) || !(target >= 0 && target < 49 && map[target] !== 'X'))
    return dist;
  const visit = [target];
  dist[target] = 0;
  for (let i = 0; i < visit.length; i++) {
    const end = visit[i];
    for (const d of offsets) {
      const start = end - d;
      if (dist[start] === -1 && map[start] !== 'X' && map[start - d] !== 'X') {
        dist[start] = dist[end] + 1;
        visit.push(start);
      }
    }
  }
  return dist;
}

function key(b: Board) {
  const [a, z = 0, c = 0] = b.boxes;
  const lo = Math.min(a, z, c),
    hi = Math.max(a, z, c),
    mid = a + z + c - lo - hi;
  return ((lo * 49 + mid) * 49 + hi) * 49 + b.player;
}
// Up to 25 * C(24,3) = 50,600 positions. Discard crate destinations that
// cannot reach any target even in the absence of all other crates.
export function shortest(b: Board): string | null {
  const reverse = b.targets.map((goal) => reverseDistances(b.map, goal));
  const live = Array.from({ length: 49 }, (_, k) => reverse.some((row) => row[k] !== -1));
  if (b.boxes.some((box) => !live[box])) return null;
  const queue = [{ board: b, path: '' }];
  const seen = new Set([key(b)]);
  for (let i = 0; i < queue.length; i++) {
    const { board, path } = queue[i];
    if (solved(board)) return path;
    for (let d = 0; d < 4; d++) {
      const next = move(board, d);
      if (!next || (next.boxes !== board.boxes && !live[next.player + offsets[d]])) continue;
      const id = key(next);
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push({ board: next, path: path + d });
    }
  }
  return null;
}

// Route analysis for a bounded, walled 7x7 Crate Trail level.
// The ordinary game and server use step BFS. This independent search expands
// whole pushes. Every walk segment to the next push may safely be shortened.
import type { Board } from './crates.ts';
import { offsets, solved, reverseDistances } from './crates.ts';

export const exercises = [
  {
    key: 'lifts',
    sk: 'Rozcestie',
    en: 'Crossroads',
    map: 'XXXXXXXX_ob__XXpbo__XXob_X_XX____XXX_____XXXXXXXX',
  },
  {
    key: 'turn',
    sk: 'Za rohom',
    en: 'Round the bend',
    map: 'XXXXXXXX____XXX__b__XX___o_XX_bXXpXXo__boXXXXXXXX',
  },
  {
    key: 'siding',
    sk: 'Na vedľajšej koľaji',
    en: 'Siding',
    map: 'XXXXXXXX_o__pXX__bX_XX___b_XX_____XX_X__oXXXXXXXX',
  },
  {
    key: 'tie',
    sk: 'Spor o cieľ',
    en: 'Contested target',
    map: 'XXXXXXXX_____XX__p__XXo__b_XX___o_XX_bb_oXXXXXXXX',
  },
  {
    key: 'jam',
    sk: 'Zovretie',
    en: 'Pinned pair',
    map: 'XXXXXXXXo____XXo___pXXb____XXb____XX_____XXXXXXXX',
  },
  {
    key: 'corner',
    sk: 'V kúte',
    en: 'In a corner',
    map: 'XXXXXXXXbo___XXpbo__XXob_X_XX____XXX_____XXXXXXXX',
  },
];

const floor = (map: string, i: number) => i >= 0 && i < 49 && map[i] !== 'X';
const pairings = [
  [],
  [[0]],
  [
    [0, 1],
    [1, 0],
  ],
  [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ],
];
function lowerBound(dist: number[][], boxes: number[]) {
  let cost = Infinity;
  let assignment: number[] = [];
  for (const candidate of pairings[boxes.length]) {
    let sum = 0;
    for (let i = 0; i < boxes.length; i++) {
      const n = dist[candidate[i]][boxes[i]];
      if (n < 0) {
        sum = Infinity;
        break;
      }
      sum += n;
    }
    if (sum < cost) {
      cost = sum;
      assignment = candidate;
    }
  }
  return { cost, assignment };
}

export function blueprint(b: Board) {
  const zones = b.targets.map((i) => reverseDistances(b.map, i));
  const table = b.boxes.map((box) => zones.map((dist) => dist[box]));
  const dead = table.flatMap((row, i) => (row.every((n) => n < 0) ? [b.boxes[i]] : []));
  const { cost, assignment } = lowerBound(zones, b.boxes);
  return { zones, table, dead, assignment, minimum: Number.isFinite(cost) ? cost : null };
}

function walks(map: string, player: number, boxes: number[]) {
  const route = Array<string | undefined>(49),
    queue = [player];
  route[player] = '';
  for (let i = 0; i < queue.length; i++) {
    const pos = queue[i];
    for (let d = 0; d < 4; d++) {
      const next = pos + offsets[d];
      if (route[next] !== undefined || !floor(map, next) || boxes.includes(next)) continue;
      route[next] = route[pos] + String(d);
      queue.push(next);
    }
  }
  return route;
}

type Visit = { player: number; boxes: number[]; path: string };
type Choice = { path: string; pushes: number };
const key = ({ player, boxes }: Visit) => boxes.reduce((n, cell) => n * 49 + cell, player);

// For a fixed number of pushes retain only the shortest route to a given
// position. A later layer can revisit it only by spending fewer total moves.
// Therefore all retained solutions are Pareto-optimal (moves, pushes).
export function alternatives(b: Board) {
  const survey = blueprint(b);
  const routes: Choice[] = [];
  const fail = survey.dead.length ? 'dead' : survey.minimum === null ? 'conflict' : '';
  if (fail) return { survey, routes, reason: fail, expanded: 0 };
  const root = { player: b.player, boxes: b.boxes.slice().sort((x, y) => x - y), path: '' };
  let layer = new Map([[key(root), root]]);
  const distance = new Map([[key(root), 0]]);
  let best = Infinity,
    expanded = 0;
  for (let pushes = 0; layer.size; pushes++) {
    // Every new layer has at least one more move per additional push.
    const next = new Map<number, Visit>();
    let win: Choice | null = null;
    for (const state of layer.values()) {
      const { player, boxes, path } = state;
      if (path.length >= best) continue;
      if (solved({ ...b, player, boxes })) {
        best = path.length;
        win = { path, pushes };
        continue;
      }
      const remaining = lowerBound(survey.zones, boxes).cost;
      if (path.length + remaining >= best) continue;
      const approach = walks(b.map, player, boxes);
      expanded++;
      for (const box of boxes)
        for (let d = 0; d < 4; d++) {
          const delta = offsets[d],
            dest = box + delta,
            walk = approach[box - delta];
          if (walk === undefined || !floor(b.map, dest) || boxes.includes(dest)) continue;
          const length = path.length + walk.length + 1;
          if (length >= best) continue;
          const positions = boxes.map((i) => (i === box ? dest : i)).sort((a, b) => a - b);
          const child = { player: box, boxes: positions, path: path + walk + d };
          const code = key(child);
          if ((distance.get(code) ?? Infinity) <= length) continue;
          distance.set(code, length);
          next.set(code, child);
        }
    }
    if (win) routes.push(win);
    layer = next;
  }
  routes.reverse();
  return { survey, routes, reason: routes.length ? '' : 'blocked', expanded };
}

// The lower and upper case distinction is part of the proof. A string of
// otherwise legal steps with a push written as a walk must not be accepted.
export function readMoves(b: Board, raw: string) {
  if (typeof raw !== 'string' || raw.length > 65536) return null;
  const solution = raw.replace(/\s+/g, '');
  let { player, boxes } = b;
  let path = '';
  for (const token of solution) {
    const upper = token.toUpperCase(),
      d = 'URDL'.indexOf(upper);
    if (d === -1 || solved({ ...b, player, boxes })) return null;
    const dest = player + offsets[d];
    if (!floor(b.map, dest)) return null;
    const push = boxes.includes(dest);
    if (push !== (upper === token)) return null;
    if (push) {
      const to = dest + offsets[d];
      if (!floor(b.map, to) || boxes.includes(to)) return null;
      boxes = boxes.map((i) => (i === dest ? to : i));
    }
    player = dest;
    path += d;
  }
  return solved({ ...b, player, boxes }) ? path : null;
}

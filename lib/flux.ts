/** Four in a row on a gravity board. Row zero is the TOP. */
export type Grid = number[];
export const empty = (): Grid => Array(42).fill(0);
export const order = [3, 2, 4, 1, 5, 0, 6];
const lines: number[][] = [];
for (let start = 0; start < 42; start++) {
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [-1, 1],
  ]) {
    const x = (start % 7) + dx * 3;
    const y = Math.floor(start / 7) + dy * 3;
    if (x >= 0 && x < 7 && y < 6) lines.push([0, 1, 2, 3].map((i) => start + i * (7 * dy + dx)));
  }
}
export function drop(grid: Grid, col: number, player: number) {
  if (!Number.isInteger(col) || col < 0 || col > 6 || grid[col]) return null;
  const next = grid.slice();
  let i = col;
  while (i + 7 < 42 && !next[i + 7]) i += 7;
  next[i] = player;
  return next;
}
export function winning(grid: Grid) {
  return lines.find((line) => grid[line[0]] && line.every((i) => grid[i] === grid[line[0]]));
}
function value(g: Grid) {
  let score = 0;
  for (const line of lines) {
    let a = 0,
      b = 0;
    for (const i of line) {
      if (g[i] === 1) a++;
      if (g[i] === 2) b++;
    }
    if (!a) score += [0, 1, 7, 60, 9999][b];
    if (!b) score -= [0, 1, 7, 60, 9999][a];
  }
  return score;
}
function search(g: Grid, depth: number, player: number, alpha: number, beta: number): number {
  const w = winning(g);
  if (w) return (g[w[0]] === 2 ? 1 : -1) * (10000 + depth);
  if (!g.includes(0)) return 0;
  if (!depth) return value(g);
  let result = player === 2 ? -Infinity : Infinity;
  for (const col of order) {
    const next = drop(g, col, player);
    if (!next) continue;
    const score = search(next, depth - 1, 3 - player, alpha, beta);
    if (player === 2) {
      result = Math.max(result, score);
      alpha = Math.max(alpha, result);
    } else {
      result = Math.min(result, score);
      beta = Math.min(beta, result);
    }
    if (alpha >= beta) break;
  }
  return result;
}
export function opponent(grid: Grid, depth = 3) {
  let pick = -1,
    best = -Infinity;
  for (const col of order) {
    const next = drop(grid, col, 2);
    if (!next) continue;
    const score = search(next, depth - 1, 1, best, Infinity);
    if (score > best) {
      pick = col;
      best = score;
    }
  }
  return pick;
}
// Keep the first two depths stable so existing published replays remain valid.
export const depths = [1, 2, 4];
export type Goal = 'win' | 'block' | 'fork';
export const drills: { moves: string; goal: Goal }[] = [
  { moves: '363236', goal: 'win' },
  { moves: '315166', goal: 'win' },
  { moves: '632323', goal: 'block' },
  { moves: '621503', goal: 'block' },
  { moves: '036113213432', goal: 'win' },
  { moves: '214011142322', goal: 'win' },
  { moves: '541256036566', goal: 'block' },
  { moves: '034505110120', goal: 'block' },
  { moves: '466434', goal: 'fork' },
  { moves: '51411440', goal: 'fork' },
  { moves: '450536214550', goal: 'fork' },
  { moves: '41132510026035212236', goal: 'fork' },
];
export function position(moves: string) {
  let grid = empty(),
    last = -1;
  for (let i = 0; i < moves.length; i++) {
    const x = Number(moves[i]);
    const next = drop(grid, x, 1 + (i % 2));
    if (!next || winning(grid)) throw Error('invalid sequence');
    last = next.findIndex((v, j) => v !== grid[j]);
    grid = next;
  }
  return { grid, last };
}
export function threats(g: Grid, player: number) {
  if (winning(g)) return [];
  return order.filter((c) => {
    const next = drop(g, c, player);
    return next && winning(next);
  });
}
export function evaluateMove(g: Grid, x: number) {
  const next = drop(g, x, 1);
  if (!next || winning(g)) return null;
  const line = winning(next);
  const danger = threats(next, 2),
    chances = threats(next, 1);
  const fork = !line && !danger.length && chances.length >= 2;
  return {
    next,
    win: !!line,
    block: !danger.length && !!threats(g, 2).length,
    fork,
    danger,
    chances,
  };
}
export function answers(g: Grid, goal: Goal) {
  return order.filter((x) => evaluateMove(g, x)?.[goal]);
}

/** Match league and forcing-line practice. Positions are the same as in Flux Four. */
import { drop, winning, threats, order, position, opponent } from './flux.ts';
import type { Grid } from './flux.ts';

export const halls = [
  {
    id: 'kite',
    place: ['Nábrežie', 'Riverside'],
    team: ['Šarkany', 'Kites'],
    style: [
      'Na úvod hľadajú kraje. Využi voľný stred.',
      'They open on the wings. Claim the centre.',
    ],
    seed: '',
    par: 6,
  },
  {
    id: 'wing',
    place: ['Letisko', 'Airfield'],
    team: ['Lastovičky', 'Swifts'],
    style: [
      'Skladajú vysoké stĺpce. Stráž tretí žetón.',
      'They build tall stacks. Watch for a third counter.',
    ],
    seed: '2143',
    par: 7,
  },
  {
    id: 'span',
    place: ['Starý most', 'Old Bridge'],
    team: ['Oblúky', 'Arches'],
    style: [
      'Postavia sa ti do cesty. Nechaj si druhý smer.',
      'They cut off your runs. Keep a second line open.',
    ],
    seed: '3425',
    par: 7,
  },
  {
    id: 'flash',
    place: ['Elektráreň', 'Powerhouse'],
    team: ['Iskry', 'Sparks'],
    style: [
      'Nenechajú ťa vyhrať zadarmo. Vybuduj dve hrozby.',
      'They spot every one-move finish. Build two threats.',
    ],
    seed: '214335',
    par: 9,
  },
  {
    id: 'pine',
    place: ['Pod lesom', 'Pine Hill'],
    team: ['Jedle', 'Firs'],
    style: [
      'Čítajú tvoju odpoveď aj ďalší ťah. Striedaj krídla.',
      'They read your reply and the next move. Switch wings.',
    ],
    seed: '340352',
    par: 10,
  },
  {
    id: 'sun',
    place: ['Veľká hala', 'Grand Hall'],
    team: ['Slnká', 'Suns'],
    style: [
      'Vo finále rozhodujú aj podpery. Nedvíhaj súperovi rad.',
      'In the final even a support matters. Avoid feeding their next row.',
    ],
    seed: '',
    par: 12,
  },
] as const;

export const plays: { seed: string; turns: number }[] = [
  { seed: '305031', turns: 2 },
  { seed: '4144514404', turns: 2 },
  { seed: '4123106253142655', turns: 2 },
  { seed: '61234110261114', turns: 2 },
  { seed: '124451206055134112450455', turns: 2 },
  { seed: '4306400444531565630033', turns: 2 },
  { seed: '1614612521', turns: 3 },
  { seed: '064441254210041512511436', turns: 3 },
  { seed: '255146465202555226', turns: 3 },
  { seed: '2411234656656635', turns: 3 },
  { seed: '1055665412202364311456', turns: 3 },
  { seed: '422651603641', turns: 3 },
];

export function finished(grid: Grid) {
  const line = winning(grid);
  return line ? grid[line[0]] : grid.includes(0) ? 0 : 3;
}
export function rival(hall: number, grid: Grid) {
  if (finished(grid)) return -1;
  if (hall > 2) return opponent(grid, [2, 3, 4][hall - 3] ?? 2);
  const free = order.filter((x) => !grid[x]);
  const win = threats(grid, 2)[0];
  if (win !== undefined) return win;
  const block = threats(grid, 1)[0];
  if (hall === 2 && block !== undefined) return block;
  if (hall === 0) return [0, 6, 1, 5, 2, 4, 3].find((c) => free.includes(c))!;
  if (hall === 1) {
    for (const c of free) {
      const row = grid.findIndex((v, i) => v !== 0 && i % 7 === c);
      if (row >= 0 && grid[row] === 2) return c;
    }
  }
  return opponent(grid, 1);
}

/** Can the purple player guarantee a line in at most 'turns' of their own drops?
 * A candidate must withstand EVERY legal orange answer, including a draw.
 * Even on turns 2 and 3 never treat a geometric threat as a playable win.
 */
function proves(grid: Grid, x: number, turns: number): boolean {
  const a = drop(grid, x, 1);
  if (!a) return false;
  const end = finished(a);
  if (end || turns <= 1) return end === 1;
  if (threats(a, 2).length) return false;
  const must = threats(a, 1);
  if (must.length >= 2) return true;
  for (const y of must.length ? must : order) {
    const b = drop(a, y, 2);
    if (!b) continue;
    if (finished(b)) return false;
    if (turns === 2 ? !threats(b, 1).length : !order.some((z) => proves(b, z, turns - 1)))
      return false;
  }
  return true;
}
export function paths(grid: Grid, turns: number) {
  if (!Number.isInteger(turns) || turns < 1 || turns > 3 || finished(grid)) return [];
  return order.filter((c) => proves(grid, c, turns));
}

/** Take a winning reply, escape a forced loss if possible, otherwise resist
 * for as many drops as possible. Used for play and for checking the save. */
export function defence(grid: Grid, left: number) {
  if (finished(grid)) return -1;
  const win = threats(grid, 2)[0];
  if (win !== undefined) return win;
  const tryFirst = opponent(grid, 1);
  const choices = [tryFirst, ...order.filter((c) => c !== tryFirst && !grid[c])];
  let pick = -1,
    delay = -1;
  for (const x of choices) {
    const b = drop(grid, x, 2)!;
    if (finished(b)) return x;
    let d = 1;
    while (d <= Math.min(left, 2) && !paths(b, d).length) d++;
    if (d > delay) {
      delay = d;
      pick = x;
    }
    if (d > left) break;
  }
  return pick;
}
export function proofAt(idx: number, moves: string) {
  const ex = plays[idx];
  if (!ex || typeof moves !== 'string' || !/^[0-6]{0,5}$/.test(moves)) return null;
  let grid = position(ex.seed).grid;
  for (let i = 0; i < moves.length; i++) {
    const x = Number(moves[i]);
    if (finished(grid)) return null;
    if (
      i % 2 === 0
        ? !paths(grid, ex.turns - i / 2).includes(x)
        : defence(grid, ex.turns - (i + 1) / 2) !== x
    )
      return null;
    grid = drop(grid, x, 1 + (i % 2))!;
  }
  return grid;
}
export function matchGrid(idx: number, moves: string): Grid | null {
  if (!halls[idx] || typeof moves !== 'string' || !/^[0-6]{0,42}$/.test(moves)) return null;
  let grid = position(halls[idx].seed).grid;
  for (let i = 0; i < moves.length; i++) {
    const x = Number(moves[i]);
    if (finished(grid) || grid[x] || (i % 2 && rival(idx, grid) !== x)) return null;
    grid = drop(grid, x, 1 + (i % 2))!;
  }
  return grid;
}
export type Season = { best: string[]; current: string[]; puzzles: string[]; single: string };
export function season(raw?: Partial<Season> | null): Season {
  const best: string[] = [],
    current: string[] = [];
  let allowed = true;
  for (let i = 0; i < halls.length; i++) {
    for (const saved of ['best', 'current'] as const) {
      const line = Array.isArray(raw?.[saved]) ? raw[saved][i] : '';
      const g = allowed && line && matchGrid(i, line);
      const usable = g && (saved === 'current' || finished(g) === 1);
      (saved === 'best' ? best : current).push(usable ? line : '');
    }
    if (!best[i]) allowed = false;
  }
  const puzzles = plays.map((_, i) => {
    const line = Array.isArray(raw?.puzzles) ? raw.puzzles[i] : '';
    const g = line && proofAt(i, line);
    return g && finished(g) === 1 ? line : '';
  });
  const single =
    typeof raw?.single === 'string' && /^[01]{12}$/.test(raw.single) ? raw.single : '0'.repeat(12);
  return { best, current, puzzles, single };
}

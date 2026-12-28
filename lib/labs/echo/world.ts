/** Coordinates in the level descriptions are 30-pixel grid units. */
export type Point = [number, number];
export type Phase = 0 | 1;
// Column, row, width, height, optional echo switch, optional sun (0) or moon (1).
export type Block = [number, number, number, number, number?, Phase?];
export type Stage = {
  spawn: Point;
  gate: Point;
  pads: Point[];
  blocks: Block[];
  name: [string, string];
  star?: Point;
};
export const crossingCount = 12;
export const stages: Stage[] = [
  {
    name: ['Prvá ozvena', 'First echo'],
    spawn: [3, 16],
    gate: [28, 13],
    pads: [[8, 16]],
    blocks: [
      [0, 16, 12, 2],
      [13, 13, 7, 1, 0],
      [22, 13, 10, 5],
    ],
  },
  {
    name: ['Medzi konármi', 'Branching out'],
    spawn: [15, 16],
    gate: [29, 10],
    pads: [[4, 10]],
    blocks: [
      [10, 16, 11, 2],
      [7, 13, 5, 1],
      [1, 10, 5, 1],
      [20, 13, 5, 1, 0],
      [26, 10, 6, 1],
    ],
  },
  {
    name: ['Dva hlasy', 'Two voices'],
    spawn: [3, 16],
    gate: [28, 7],
    pads: [
      [4, 10],
      [18, 13],
    ],
    blocks: [
      [0, 16, 10, 2],
      [7, 13, 5, 1],
      [1, 10, 5, 1],
      [14, 13, 6, 1],
      [21, 10, 5, 1, 0],
      [26, 7, 6, 1, 1],
    ],
  },
  {
    name: ['Vodopád', 'Waterfall'],
    spawn: [28, 16],
    gate: [3, 7],
    pads: [
      [27, 10],
      [16, 7],
    ],
    blocks: [
      [22, 16, 10, 2],
      [19, 13, 5, 1],
      [24, 10, 6, 1],
      [14, 10, 5, 1, 0],
      [13, 7, 5, 1],
      [7, 10, 5, 1, 1],
      [0, 7, 6, 1],
    ],
  },
  {
    name: ['Tri plamene', 'Three flames'],
    spawn: [16, 16],
    gate: [16, 4],
    pads: [
      [3, 10],
      [29, 10],
      [10, 7],
    ],
    blocks: [
      [10, 16, 12, 2],
      [6, 13, 6, 1],
      [1, 10, 5, 1],
      [20, 13, 6, 1],
      [26, 10, 6, 1],
      [7, 7, 5, 1, 0],
      [20, 7, 5, 1, 1],
      [13, 4, 6, 1, 2],
    ],
  },
  {
    name: ['Schodisko', 'Staircase'],
    spawn: [2, 16],
    gate: [3, 4],
    pads: [
      [10, 13],
      [25, 10],
    ],
    blocks: [
      [0, 16, 6, 2],
      [7, 13, 5, 1],
      [13, 10, 6, 1, 0],
      [20, 10, 7, 1],
      [14, 7, 6, 1, 1],
      [8, 7, 5, 1],
      [1, 4, 6, 1],
    ],
  },
  {
    name: ['Posledný most', 'The last bridge'],
    spawn: [15, 16],
    gate: [30, 4],
    pads: [
      [4, 13],
      [12, 7],
      [20, 10],
    ],
    blocks: [
      [10, 16, 11, 2],
      [1, 13, 8, 1],
      [6, 10, 5, 1, 0],
      [11, 7, 5, 1],
      [19, 13, 5, 1],
      [18, 10, 5, 1, 1],
      [23, 7, 4, 1, 2],
      [28, 4, 4, 1],
    ],
  },
  {
    name: ['Návrat k prameňu', 'Return to the spring'],
    spawn: [28, 16],
    gate: [29, 4],
    pads: [
      [18, 13],
      [4, 10],
      [11, 4],
    ],
    blocks: [
      [23, 16, 9, 2],
      [16, 13, 6, 1],
      [10, 13, 5, 1, 0],
      [1, 10, 8, 1],
      [5, 7, 5, 1, 1],
      [10, 4, 5, 1],
      [16, 7, 5, 1, 2],
      [22, 7, 4, 1],
      [27, 4, 5, 1],
    ],
  },
  {
    name: ['Orloj', 'The orrery'],
    spawn: [4, 16],
    gate: [29, 4],
    pads: [
      [11, 13],
      [5, 10],
      [18, 10],
    ],
    blocks: [
      [0, 16, 8, 2],
      [9, 13, 6, 1],
      [3, 10, 5, 1, 0],
      [16, 10, 5, 1, 1],
      [22, 7, 5, 1, 2],
      [27, 4, 5, 1],
    ],
  },
  {
    name: ['Dve krídla', 'Twin wings'],
    spawn: [16, 16],
    gate: [16, 4],
    pads: [
      [28, 13],
      [4, 13],
      [8, 7],
      [24, 7],
    ],
    blocks: [
      [9, 16, 14, 2],
      [24, 13, 7, 1],
      [1, 13, 7, 1, 0],
      [1, 10, 5, 1, 1],
      [6, 7, 6, 1],
      [26, 10, 5, 1, 2],
      [20, 7, 6, 1],
      [13, 4, 6, 1, 3],
    ],
  },
  {
    name: ['Pod kyvadlom', 'Under the pendulum'],
    spawn: [3, 7],
    gate: [16, 4],
    pads: [
      [10, 10],
      [19, 13],
      [28, 16],
      [25, 7],
    ],
    blocks: [
      [0, 7, 6, 1],
      [8, 10, 5, 1],
      [16, 13, 6, 1, 0],
      [24, 16, 8, 2, 1],
      [22, 10, 6, 1, 2],
      [22, 7, 6, 1],
      [13, 4, 7, 1, 3],
    ],
  },
  {
    name: ['Polnočný zvon', 'Midnight chime'],
    spawn: [28, 16],
    gate: [29, 4],
    pads: [
      [18, 13],
      [26, 10],
      [11, 10],
      [5, 7],
    ],
    blocks: [
      [23, 16, 9, 2],
      [16, 13, 5, 1],
      [23, 10, 6, 1, 0],
      [9, 10, 6, 1, 1],
      [2, 7, 5, 1, 2],
      [9, 4, 6, 1, 3],
      [16, 4, 5, 1, 1],
      [23, 4, 9, 1, 0],
    ],
  },
  // Three lantern districts. The final field on each ledge is its engraving.
  {
    name: ['Príliv', 'High tide'],
    spawn: [3, 16],
    gate: [29, 10],
    pads: [[12, 10]],
    star: [4, 5],
    blocks: [
      [0, 16, 7, 2],
      [9, 10, 6, 1, undefined, 1],
      [1, 5, 6, 1, undefined, 0],
      [18, 15, 6, 1, 0, 0],
      [26, 10, 6, 1, 0, 1],
    ],
  },
  {
    name: ['Mys vydier', 'Otter Point'],
    spawn: [16, 16],
    gate: [29, 5],
    pads: [[6, 10]],
    star: [14, 5],
    blocks: [
      [11, 16, 10, 2],
      [3, 10, 6, 1, undefined, 1],
      [11, 5, 6, 1, undefined, 0],
      [18, 10, 6, 1, 0, 1],
      [26, 5, 6, 1, 0, 0],
    ],
  },
  {
    name: ['Dvojitý odraz', 'Twin reflection'],
    spawn: [16, 16],
    gate: [16, 5],
    pads: [
      [5, 10],
      [27, 10],
    ],
    star: [1.8, 5],
    blocks: [
      [10, 16, 12, 2],
      [3, 10, 6, 1, undefined, 1],
      [23, 10, 7, 1, 0, 1],
      [13, 5, 6, 1, 1, 0],
      [0, 5, 4, 1, undefined, 0],
    ],
  },
  {
    name: ['Na hladine', 'Skimming the sea'],
    spawn: [3, 16],
    gate: [29, 7],
    pads: [
      [12, 10],
      [20, 5],
    ],
    star: [14, 15],
    blocks: [
      [0, 16, 7, 2],
      [9, 10, 6, 1, undefined, 1],
      [17, 5, 6, 1, 0, 0],
      [11, 15, 6, 1, undefined, 1],
      [21, 13, 5, 1, 1, 0],
      [26, 7, 6, 1, 1, 1],
    ],
  },
  {
    name: ['Za oponou', 'Veil of mist'],
    spawn: [28, 16],
    gate: [3, 5],
    pads: [
      [20, 10],
      [11, 15],
      [26, 5],
    ],
    star: [19, 5],
    blocks: [
      [24, 16, 8, 2],
      [17, 10, 6, 1, undefined, 1],
      [9, 15, 6, 1, 0, 0],
      [24, 5, 6, 1, 0, 0],
      [4, 10, 5, 1, 1, 1],
      [0, 5, 6, 1, 2, 0],
      [16.5, 5, 5, 1, undefined, 0],
    ],
  },
  {
    name: ['Biely vietor', 'White wind'],
    spawn: [16, 10],
    gate: [29, 5],
    pads: [
      [6, 16],
      [17, 5],
      [26, 16],
    ],
    star: [4, 5],
    blocks: [
      [13, 10, 6, 1],
      [2, 16, 8, 2, undefined, 0],
      [8, 10, 4, 1, 0, 1],
      [14, 5, 6, 1, 0, 0],
      [23, 16, 9, 2, 1, 0],
      [21, 10, 5, 1, 2, 1],
      [26, 5, 6, 1, 2, 0],
      [1, 5, 5, 1, undefined, 0],
    ],
  },
  {
    name: ['Polárny deň', 'Polar day'],
    spawn: [3, 16],
    gate: [28, 5],
    pads: [
      [11, 10],
      [4, 5],
      [20, 15],
    ],
    star: [27, 15],
    blocks: [
      [0, 16, 7, 2],
      [8, 10, 6, 1, undefined, 1],
      [1, 5, 6, 1, 0, 0],
      [17, 15, 6, 1, 1, 0],
      [11, 5, 5, 1, 1, 1],
      [21, 10, 5, 1, 2, 1],
      [25, 5, 7, 1, 2, 0],
      [25, 15, 6, 1, undefined, 1],
    ],
  },
  {
    name: ['Cez lávky', 'Through the gantries'],
    spawn: [28, 16],
    gate: [15, 4],
    pads: [
      [21, 10],
      [12, 15],
      [4, 9],
      [27, 5],
    ],
    star: [6, 4],
    blocks: [
      [24, 16, 8, 2],
      [18, 10, 6, 1, undefined, 1],
      [9, 15, 6, 1, 0, 0],
      [1, 9, 6, 1, 1, 1],
      [24, 5, 6, 1, 2, 0],
      [12, 4, 6, 1, 3, 0],
      [3, 4, 6, 1, undefined, 0],
    ],
  },
  {
    name: ['Posledné svetlo', 'The last light'],
    spawn: [16, 16],
    gate: [16, 4],
    pads: [
      [5, 10],
      [26, 10],
      [4, 5],
      [28, 5],
    ],
    star: [16, 10],
    blocks: [
      [10, 16, 12, 2],
      [2, 10, 6, 1, undefined, 1],
      [23, 10, 6, 1, 0, 1],
      [1, 5, 6, 1, 1, 0],
      [25, 5, 6, 1, 2, 0],
      [13, 10, 6, 1, 2, 1],
      [13, 4, 6, 1, 3, 0],
    ],
  },
];
export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ground: boolean;
  face: number;
  coyote: number;
  buffer: number;
  phase: Phase;
  spring: boolean;
  pressing: boolean;
  star: boolean;
};
export function spawn(s: Stage): Body {
  return {
    x: s.spawn[0] * 30,
    y: s.spawn[1] * 30,
    vx: 0,
    vy: 0,
    ground: true,
    face: 1,
    coyote: 5,
    buffer: 0,
    phase: 0,
    spring: !!s.star,
    pressing: false,
    star: false,
  };
}
export const on = (p: Body, d: Point) =>
  Math.abs(p.x - d[0] * 30) < 24 && Math.abs(p.y - d[1] * 30) < 1 && p.ground;
export function padsAt(level: Stage, echoes: Body[][], tick: number) {
  return level.pads.map((d) => echoes.some((path) => on(path[Math.min(tick, path.length - 1)], d)));
}
/** One-way ledges, six ticks of jump buffering and five ticks of coyote time. */
export function step(p: Body, input: number, s: Stage, active: boolean[]): Body {
  const dx = (input & 2 ? 1 : 0) - (input & 1 ? 1 : 0);
  const pressing = !!(input & 4);
  const press = pressing && (!s.star || !p.pressing);
  let phase = p.phase,
    spring = p.spring;
  let vx = dx * 4.4,
    vy = p.vy,
    buffer = press ? 6 : Math.max(0, p.buffer - 1),
    coyote = p.ground ? 5 : Math.max(0, p.coyote - 1);
  if (coyote && buffer) {
    vy = -11.6;
    buffer = 0;
    coyote = 0;
  } else if (press && spring && !p.ground) {
    // The second tap spends the airborne spring and changes which engraved
    // ledges this traveller can land on. Each recording has its own phase.
    phase = phase === 0 ? 1 : 0;
    spring = false;
    vy = -11.6;
    buffer = 0;
  }
  const x = Math.min(949, Math.max(11, p.x + vx));
  vy = Math.min(18, vy + 0.52);
  let y = p.y + vy,
    ground = false;
  if (s.star && y < 39) {
    y = 39;
    vy = 0;
  }
  if (vy >= 0)
    for (const [bx, by, bw, , lock, symbol] of s.blocks) {
      if (symbol !== undefined && phase !== symbol) continue;
      if (lock !== undefined && !active[lock]) continue;
      const floor = by * 30;
      if (p.y <= floor && y >= floor && x + 8 > bx * 30 && x - 8 < (bx + bw) * 30) {
        ground = true;
        y = floor;
        vy = 0;
      }
    }
  const actor = {
    x,
    y,
    vx,
    vy,
    ground,
    face: dx || p.face,
    buffer,
    coyote,
    phase,
    spring: !!s.star && (ground || spring),
    pressing,
    star: p.star,
  };
  if (s.star && on(actor, s.star)) actor.star = true;
  return actor;
}
export function finished(body: Body, s: Stage, pads: boolean[]) {
  return pads.every(Boolean) && on(body, s.gate);
}
export const maxTicks = 60 * 35;
/** Replay format is ASCII 0..7, one three-bit direction/jump sample per tick. */
// Re-simulate from input on every load. A checkpoint may contain any number
// of completed switch runs and never includes a partial run to the gate.
export function pathsFor(stage: number, tapes: string[], checkpoint = false) {
  const level = stages[stage];
  if (
    !Number.isInteger(stage) ||
    !level ||
    !Array.isArray(tapes) ||
    (checkpoint ? tapes.length > level.pads.length : tapes.length !== level.pads.length + 1)
  )
    throw Error('stage');
  const ghosts: Body[][] = [];
  let time = 0;
  const paths: Body[][] = [];
  for (const [i, tape] of tapes.entries()) {
    if (typeof tape !== 'string' || !tape.length || tape.length > maxTicks || /[^0-7]/.test(tape))
      throw Error('input');
    const path = [spawn(level)];
    time += tape.length;
    for (let j = 0; j < tape.length; j++) {
      const active = padsAt(level, ghosts, j);
      const next = step(path[j], Number(tape[j]), level, active);
      if (next.y > 600) throw Error('fall');
      const win = finished(next, level, padsAt(level, ghosts, j + 1));
      if (win !== (!checkpoint && i === tapes.length - 1 && j === tape.length - 1))
        throw Error('finish');
      path.push(next);
    }
    paths.push(path);
    if (checkpoint || i !== tapes.length - 1) {
      const end = path[path.length - 1];
      const pad = level.pads.findIndex((d) => on(end, d));
      if (pad < 0 || ghosts.some((g) => on(g[g.length - 1], level.pads[pad]))) throw Error('plate');
      ghosts.push(path);
    }
  }
  return { ticks: time, paths, star: paths.some((p) => p.at(-1)!.star) };
}
export function verify(stage: number, tapes: string[]) {
  const { ticks, paths } = pathsFor(stage, tapes);
  return { ticks, echoes: paths.length - 1 };
}

// The crossing uses a 7 × 7 deck, two distinguishable packages and up to two
// counterweighted shuttles. All coordinates refer to the unchanged tabletop.
// Columns A to G run west to east. Row 1 is the top edge of the board.
export type Point = number;
export type Load = { porter: Point; red: Point; blue: Point };
export type Crossing = {
  title: [string, string];
  story: [string, string];
  enter: Load;
  docks: [number, number];
  walkable: boolean[];
  stops: [Point, Point][];
  footbridge: Point[];
};
export const stride = [-7, 1, 7, -1];
export const tide = (i: Point) => i % 7 === 3;
export const coordinate = (i: Point) => String.fromCharCode(65 + (i % 7)) + (1 + Math.floor(i / 7));
const toCell = (s: string) => {
  if (!/^[A-G][1-7]$/.test(s)) throw Error('coordinate ' + s);
  return s.charCodeAt(0) - 65 + 7 * (Number(s[1]) - 1);
};
const nowhere = 49;
const all = Array.from({ length: 49 }, (_, i) => i);
const split = (list: string) => (list ? list.split(' ').map(toCell) : []);

export function mill(
  title: Crossing['title'],
  story: Crossing['story'],
  people: string,
  targets: string,
  stations: number[],
  paths: number[],
  barriers = '',
): Crossing {
  const [porter, red, blue = nowhere] = split(people);
  const [a, b = nowhere] = split(targets);
  const stops = stations.map((row) => [7 * (row - 1) + 1, 7 * (row - 1) + 5] as [number, number]);
  const footbridge = paths.map((row) => 7 * (row - 1) + 3);
  const walls = split(barriers);
  const walkable = all.map((i) => !walls.includes(i) && (!tide(i) || footbridge.includes(i)));
  if (
    stops.length < 1 ||
    stops.length > 2 ||
    split(people).length !== split(targets).length + 1 ||
    split(targets).length < 1 ||
    split(targets).length > 2 ||
    [...stations, ...paths].some((r) => !Number.isInteger(r) || r < 1 || r > 7) ||
    new Set(stations).size !== stations.length ||
    stations.some((r) => paths.includes(r)) ||
    new Set(paths).size !== paths.length ||
    (blue === nowhere) !== (b === nowhere) ||
    !walkable[porter] ||
    !walkable[red] ||
    !walkable[a] ||
    new Set([porter, red, blue]).size !== 3 ||
    a === b ||
    [a, b].some((i) => stops.flat().includes(i)) ||
    [blue, b, ...stops.flat(), ...footbridge].some((i) => i !== nowhere && !walkable[i])
  )
    throw Error('bad layout ' + title[0]);
  return { title, story, enter: { porter, red, blue }, docks: [a, b], stops, walkable, footbridge };
}
export function delivered(m: Crossing, p: Load) {
  return p.red === m.docks[0] && p.blue === m.docks[1];
}
export const loaded = (p: Load, i: Point) => i === p.red || i === p.blue;
export function carrier(p: Load, start: Point, end: Point) {
  const a = loaded(p, start) || start === p.porter;
  const b = loaded(p, end) || end === p.porter;
  return a === b ? null : a ? [start, end] : [end, start];
}
function next(i: Point, d: number) {
  return i + stride[d];
}
function adjacent(i: Point, j: Point) {
  return Math.abs((i % 7) - (j % 7)) + Math.abs(Math.floor(i / 7) - Math.floor(j / 7)) === 1;
}
export function haul(m: Crossing, p: Load, action: number): Load | null {
  if (!Number.isInteger(action) || action < 0 || action >= 4 + m.stops.length || delivered(m, p))
    return null;
  if (action >= 4) {
    const bounds = m.stops[action - 4];
    const ride = carrier(p, bounds[0], bounds[1]);
    if (!ride) return null;
    const [from, to] = ride;
    return {
      porter: p.porter === from ? to : p.porter,
      red: p.red === from ? to : p.red,
      blue: p.blue === from ? to : p.blue,
    };
  }
  const i = next(p.porter, action);
  if (!m.walkable[i] || !adjacent(p.porter, i)) return null;
  if (!loaded(p, i)) return { ...p, porter: i };
  const j = next(i, action);
  if (!m.walkable[j] || loaded(p, j) || !adjacent(i, j)) return null;
  return { porter: i, red: p.red === i ? j : p.red, blue: p.blue === i ? j : p.blue };
}
export function replay(m: Crossing, path: string) {
  if (typeof path !== 'string' || path.length > 4096 || !/^[0-5]*$/.test(path)) return null;
  let state = m.enter,
    pushes = 0,
    rings = 0,
    facing = 2;
  for (const a of path) {
    const q = haul(m, state, Number(a));
    if (!q) return null;
    if (Number(a) >= 4) rings++;
    else {
      facing = Number(a);
      if (q.red !== state.red || q.blue !== state.blue) pushes++;
    }
    state = q;
  }
  return { state, pushes, rings, facing };
}

export function approach(m: Crossing, p: Load, destination: Point): string | null {
  if (!m.walkable[destination] || loaded(p, destination)) return null;
  const queue = [p.porter],
    tracks = new Map([[p.porter, '']]);
  for (let id = 0; id < queue.length; id++) {
    const i = queue[id],
      path = tracks.get(i)!;
    if (i === destination) return path;
    for (let d = 0; d < 4; d++) {
      const n = next(i, d);
      if (!m.walkable[n] || !adjacent(i, n) || tracks.has(n) || loaded(p, n)) continue;
      queue.push(n);
      tracks.set(n, path + d);
    }
  }
  return null;
}

// Reverse a possible push from the unloading mark, ignoring the other box.
// A valid push needs a standing position *behind* its start. Each cable is
// reversible. Marking every unvisited square is therefore conservative.
export function lostGround(m: Crossing, goal: number) {
  const queue = [goal],
    reachable = new Set(queue);
  const insert = (p: number) => {
    if (!reachable.has(p)) {
      queue.push(p);
      reachable.add(p);
    }
  };
  for (let id = 0; id < queue.length; id++) {
    const i = queue[id];
    for (let d = 0; d < 4; d++) {
      const box = next(i, d),
        porter = next(box, d);
      if (m.walkable[box] && m.walkable[porter] && adjacent(i, box) && adjacent(box, porter))
        insert(box);
    }
    for (const [a, b] of m.stops) {
      if (a === i) insert(b);
      if (b === i) insert(a);
    }
  }
  return new Set(all.filter((i) => m.walkable[i] && !reachable.has(i)));
}

// Search in single button presses, including each bell. Red and blue have
// different destinations. Never sort the pair as the classic solver does.
export function dispatch(m: Crossing, initial = m.enter) {
  if (delivered(m, initial)) return '';
  const deadRed = lostGround(m, m.docks[0]);
  const deadBlue = m.docks[1] === nowhere ? null : lostGround(m, m.docks[1]);
  const stamp = (p: Load) => p.porter + 49 * (p.red + 49 * p.blue);
  const key = stamp(initial),
    cap = 49 * 49 * 50;
  const previous = new Int32Array(cap),
    moves = new Uint8Array(cap);
  const order = [initial];
  previous[key] = -1;
  for (let head = 0; head < order.length; head++) {
    const p = order[head];
    for (let a = 0; a < 4 + m.stops.length; a++) {
      const q = haul(m, p, a);
      if (!q || deadRed.has(q.red) || deadBlue?.has(q.blue)) continue;
      const code = stamp(q);
      if (previous[code] !== 0) continue;
      previous[code] = stamp(p) + 1;
      moves[code] = a;
      if (delivered(m, q)) {
        let path = '';
        for (let i = code; i !== key; i = previous[i] - 1) path = moves[i] + path;
        return path;
      }
      order.push(q);
    }
  }
  return null;
}

// A saved best route is a local, replayable solution. A corrupted entry cannot
// award a stamp. Checkpoints are independent of scores in the original yards.
export function checkRoute(m: Crossing, inputs: unknown, finished = false) {
  if (typeof inputs !== 'string') return '';
  const v = replay(m, inputs);
  return v && (!finished || delivered(m, v.state)) ? inputs : '';
}

export const crossings: Crossing[] = [
  mill(
    ['Prvý zvon', 'First call'],
    [
      'Červená debna už je na plošine. Zazvoň na I, prejdi cez lávku a dotlač ju o pole vyššie.',
      'The red crate is on a platform. Ring I, walk over the bridge and push it one square up.',
    ],
    'B4 B3',
    'F2',
    [3],
    [4],
    'A2 C5 G3 G6 F6',
  ),
  mill(
    ['Po prúde', 'Downstream'],
    [
      'V debne je plátno na prístrešok. Najprv ho dotlač na pásy lanovky.',
      'Pass the canvas along for the shelter. Push it onto the striped platform first.',
    ],
    'B6 B5',
    'F6',
    [4],
    [2],
    'A3 C6 G2 G4 A7',
  ),
  mill(
    ['Bez lávky', 'No bridge'],
    [
      'Lávku odniesla voda. Lanovka prevezie aj teba, keď stojíš na jej plošine.',
      'The bridge washed away. Stand on a platform to ride the cable yourself.',
    ],
    'B2 B5',
    'F7',
    [2, 5],
    [],
    'A4 C6 E1 G3 G7 A1',
  ),
  mill(
    ['Skrutky', 'Spare bolts'],
    [
      'Majster čaká na skrutky pri brehu. Na vozík sa zmestí len jeden náklad.',
      'The riverside foreman needs bolts. Each car can carry one load.',
    ],
    'B7 B6',
    'G2',
    [2, 4],
    [],
    'A3 G5 G6 E1',
  ),
  mill(
    ['Na výmenu', 'Exchange'],
    [
      'Pošli hore stanové diely a dolu prázdnu kanvu. Kruh patrí na kruh a trojuholník na trojuholník.',
      'Trade tent fabric for an empty milk churn. Match circles to circles and triangles to triangles.',
    ],
    'B3 B2 F5',
    'F1 B6',
    [2, 5],
    [4],
    'A3 C6 G5 A7 E7',
  ),
  mill(
    ['Návestie', 'Signal post'],
    [
      'K návestiu treba dva diely. Plošina s nákladom na oboch koncoch sa ani nepohne.',
      'The signal needs two parts. A loaded platform at both ends blocks the cable.',
    ],
    'F7 F6 B3',
    'A4 G2',
    [2, 4],
    [5],
    'A2 C7 G3 E1',
  ),
  mill(
    ['Priečelie', 'The facade'],
    [
      'Obe zásielky idú na západ. Uvoľni miesto aj pre druhú.',
      'Both loads go west. Leave room for the second crossing.',
    ],
    'G5 F5 F3',
    'A5 C1',
    [3, 5],
    [6],
    'C4 G1 B7 E7',
  ),
  mill(
    ['Dvojzvon', 'Double bell'],
    [
      'V starej zvonici chýba srdce aj lano. Pri rieke stojí posledná lávka.',
      'The belfry has lost its clapper and rope. This is the last bridge.',
    ],
    'A4 B4 F4',
    'G6 A2',
    [2, 6],
    [4],
    'C1 A5 G3 E7',
  ),
  mill(
    ['Prvá hmla', 'First fog'],
    [
      'Z údolia stúpa hmla. Voľný vozík je jediná cesta k druhej zásielke.',
      'Fog rises from the valley. Keep a car free to reach the next parcel.',
    ],
    'B6 B3 F4',
    'F1 A3',
    [2, 5],
    [],
    'A2 C6 G5 E2',
  ),
  mill(
    ['Komín', 'The chimney'],
    [
      'Oba diely komína sú na hornom brehu. Vyskúšaj presun s druhým zvonom.',
      'Both chimney sections wait on the high bank. Try a crossing on the second bell.',
    ],
    'G4 F3 F5',
    'B1 C7',
    [2, 6],
    [],
    'A3 C5 G2 E6',
  ),
  mill(
    ['Ohnisko', 'Firebox'],
    [
      'Bez ohniska vlak nevyrazí. Na okraji sa už za debnu nedostaneš.',
      'The train cannot leave without its firebox. You cannot get behind a crate along an edge.',
    ],
    'F1 B5 F2',
    'E3 B7',
    [3, 5],
    [],
    'C2 C6 E5 A4 G7',
  ),
  mill(
    ['Poľadovica', 'Black ice'],
    [
      'Zamrznuté podvaly treba obísť. Najprv si nechaj voľnú cestu k nákladu.',
      'Work around the frozen sleepers. Leave a path back to the cargo.',
    ],
    'B3 F4 B4',
    'A1 G7',
    [2, 5],
    [],
    'G3 E2 A5 C6',
  ),
  mill(
    ['Dve smerovky', 'Two signposts'],
    [
      'Smerovky k chate sa prevrátili. Nesú ich dva rôzne vozíky.',
      'Two signposts have blown down. Send a car to each one.',
    ],
    'G4 B2 B5',
    'G5 E3',
    [2, 6],
    [],
    'F3 A5 E6 G1 A4',
  ),
  mill(
    ['Zásoby', 'Provisions'],
    [
      'Na lúke sa už svieti. Presuň zásoby na noc k obom zastávkam.',
      'Lights are on in the meadow. Both stations need provisions for the night.',
    ],
    'C6 B5 F4',
    'E2 A6',
    [2, 5],
    [],
    'C3 B1 E4 C1 B3',
  ),
  mill(
    ['Záverečný beh', 'Last run'],
    [
      'O chvíľu ideme domov. Skús si odložiť postup pred riskantným posunom.',
      'Almost home. Save a checkpoint before taking a risk.',
    ],
    'A6 B2 F6',
    'F7 B1',
    [3, 6],
    [],
    'A1 A7 B5 E6',
  ),
  mill(
    ['Svetlo v oknách', 'Light in the windows'],
    [
      'Sklené kryty a knôty pre staničné lampy. Rozsvieť oba brehy pred odchodom vlaku.',
      'Glass shades and wicks for the station lights. Light both banks before the train departs.',
    ],
    'G7 F6 B2',
    'B1 F7',
    [2, 5],
    [],
    'F3 G1 A3',
  ),
];

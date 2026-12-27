// Separate local campaigns. A ranked replay always uses arcade.ts without
// a checkpoint, wind field or campaign state. Ticks are 1/60 s.
import { runner, runnerX, floorY, lander, flyTick } from './arcade.ts';

export const posts = [
  {
    name: ['Brezy', 'Birch gate'],
    brief: [
      'Vietor zhasil ohne. Na starej ceste ešte visia tri lampáše. Pod trámami podrž ↓.',
      'Wind killed the fires. Three lamps still hang along the old road. Hold ↓ under beams.',
    ],
    letter: [
      'Prvé svetlo! Nad potokom sa cesta delí. Oba chodníky vedú k mostu.',
      'First light! The road splits above the brook. Both trails lead to the bridge.',
    ],
    pattern: 'xXx =Vx xXo',
    speed: 4.82,
    beat: 124,
    night: 0.14,
    next: [1, 2],
  },
  {
    name: ['Viadukt', 'Loop bridge'],
    brief: [
      'Pred priepasťou skoč dvakrát. Cez dieru siahajú iba iskry z lokomotívy.',
      'Double jump over the missing span. Only a shower of sparks can cross it now.',
    ],
    letter: [
      'Železničiari vidia návestie a držia vlak v stanici.',
      'The station sees the signal. The crew can hold the train.',
    ],
    pattern: 'oOx= xOo= =xOx',
    speed: 5.38,
    beat: 113,
    night: 0.3,
    next: [3],
  },
  {
    name: ['Podkrovie', 'The rafters'],
    brief: [
      'Na starom pôjde ostali trámy. Po výskoku ich podlezieš rýchlym pádom cez ↓.',
      'Low beams block the loft. After a jump use ↓ to dive into a slide.',
    ],
    letter: [
      'Z pôjdu sa ozve hlas. Hlásnik už nesie lano k mostu.',
      'A call from the loft. The watchman has a rope for the bridge.',
    ],
    pattern: '=Vx= oV=x =xV=',
    speed: 5.16,
    beat: 99,
    night: 0.33,
    next: [3],
  },
  {
    name: ['Smolný les', 'Pitch pine'],
    brief: [
      'Plamene rastú z popraskaných dosiek. Aj krátky skok ponad oheň dokonči až za ním.',
      'Fire climbs out of the boards. Let the flames pass before dropping back.',
    ],
    letter: [
      'Hasiči otvorili druhú bránu. Vyber zvonicu alebo prameň.',
      'The fire crew opened a second gate. Choose the belfry or the spring.',
    ],
    pattern: 'x*fF= =Xf=o o*V*f',
    speed: 5.79,
    beat: 92,
    night: 0.46,
    next: [4, 5],
  },
  {
    name: ['Zvonica', 'The belfry'],
    brief: [
      'Ku zvonu vedú rozbité schody. Druhý skok si nechaj na široké priepasti.',
      'The belfry stairs have collapsed. Save the second jump for the widest gaps.',
    ],
    letter: [
      'Zvony vedú hliadky cez hmlu k poslednej veži.',
      'Bells guide the patrol across the fog to the last tower.',
    ],
    pattern: 'o*xO= x=Oox f*Ox=',
    speed: 6.25,
    beat: 94,
    night: 0.54,
    next: [6],
  },
  {
    name: ['Čierna voda', 'Blackwater'],
    brief: [
      'Choď popri kanáli. Rýchlo striedaj sklz a skok, keď sa stratia trámy.',
      'Stay by the canal. Change from a slide to a jump as the beams run out.',
    ],
    letter: [
      'Nádrž sa plní. Voda už dosiahla prvé domy pod hrebeňom.',
      'The tank fills. Water has reached the first houses below the ridge.',
    ],
    pattern: '=xV*f x=*V= fxoX=',
    speed: 6.04,
    beat: 81,
    night: 0.61,
    next: [6],
  },
  {
    name: ['Nad posledným mostom', 'The last bridge'],
    brief: [
      'Posledný strážca čaká na hrebeni. Rozsvieť vežu pred príchodom vlaku.',
      'The last keeper waits on the ridge. Light the tower before the train arrives.',
    ],
    letter: [
      'Slnko vyšlo nad mostom. Vlak prešiel a každá veža posiela svoje svetlo ďalej.',
      'Sunrise over the bridge. The train crossed and the towers pass on the light.',
    ],
    pattern: 'xf=oX* =of*Vx fxO=fo',
    speed: 6.71,
    beat: 79,
    night: 0.69,
    next: [],
  },
] as const;

export type Passage = 'beam' | 'gap' | 'fire' | 'thorn';
export type Barrier = { x: number; w: number; h: number; kind: Passage; at: number };
export type Lantern = { x: number; y: number; wick: number };
/** A short space in each line is a playable flat between acts. Capital
 * letters place one of three lanterns. Asterisks are held beats. */
function makePath(post: (typeof posts)[number]) {
  const hazards: Barrier[] = [],
    gems: Lantern[] = [];
  const ticks = [0];
  let at = 115,
    lamp = 0;
  for (const [i, symbol] of Array.from(post.pattern).entries()) {
    if (symbol === ' ') {
      ticks.push(at - 8);
      at += 49;
      continue;
    }
    if (symbol === '*') {
      at += 32;
      continue;
    }
    const ch = symbol.toLowerCase();
    const wick = symbol !== ch ? ++lamp : 0;
    const kind =
      ch === 'v' || ch === '=' ? 'beam' : ch === 'o' ? 'gap' : ch === 'f' ? 'fire' : 'thorn';
    const w =
      kind === 'gap'
        ? post.speed * 46
        : kind === 'beam'
          ? post.speed * 26
          : kind === 'fire'
            ? 77
            : 54 + (i % 3) * 11;
    const h = kind === 'beam' ? 31 : kind === 'gap' ? 0 : kind === 'fire' ? 92 : 51 + (i % 4) * 8;
    const x = runnerX + at * post.speed;
    hazards.push({ x: x - w / 2, w, h, kind, at });
    gems.push({ x, y: floorY - (kind === 'beam' ? 14 : wick || kind === 'gap' ? 222 : 141), wick });
    at += post.beat + ((i * 11) % 18) - 6;
  }
  if (lamp !== 3 || ticks.length !== 3) throw Error('three lanterns per route');
  ticks.push(at + 34);
  return {
    hazards,
    gems,
    ticks,
    marks: ticks.map((tick) => runnerX + tick * post.speed),
    end: at + 34,
    speed: post.speed,
    night: post.night,
  };
}
export const paths = posts.map(makePath);
export function postStart(chapter: number) {
  if (!Number.isInteger(chapter) || !paths[chapter]) throw Error('Unknown post');
  return {
    ...runner(),
    chapter,
    path: paths[chapter],
    lights: 0,
    slide: false,
    saveAt: 0,
    fault: '' as Passage | '',
    buffer: 0,
    retried: false,
  };
}
type Courier = ReturnType<typeof postStart>;
export function fireHeight(barrier: Barrier, tick: number) {
  return barrier.kind === 'fire'
    ? 68 + Math.round(28 * Math.sin(tick * 0.073 + barrier.at))
    : barrier.h;
}
export function postTick(s: Courier, key: number) {
  if (s.done) return;
  const { path } = s;
  s.tick++;
  s.scroll = path.speed * s.tick;
  const down = !!(key & 2);
  if (key & 1) s.buffer = 7;
  if (s.buffer && !down && s.jumps < 2) {
    s.vy = -12.8;
    s.jumps++;
    s.buffer = 0;
  }
  if (s.buffer > 0) s.buffer--;
  if (down && s.jumps > 0) s.vy = Math.max(s.vy, 11);
  s.vy += 0.595;
  s.y += s.vy;
  if (s.y >= floorY) {
    s.y = floorY;
    s.vy = 0;
    s.jumps = 0;
  }
  s.slide = down && s.jumps === 0;
  const x = runnerX + s.scroll;
  for (const b of path.hazards) {
    if (b.x > x + 9) break;
    if (b.x + b.w <= x - 9) continue;
    const hit =
      b.kind === 'gap'
        ? s.y >= floorY && x >= b.x && x < b.x + b.w
        : b.kind === 'beam'
          ? !s.slide
          : s.y > floorY - fireHeight(b, s.tick) + 4;
    if (hit) {
      s.done = true;
      s.fault = b.kind;
      break;
    }
  }
  if (!s.done) {
    for (let i = 0; i < path.gems.length; i++) {
      const gem = path.gems[i];
      if (
        s.taken.has(i) ||
        Math.abs(gem.x - x) > 29 ||
        Math.abs(s.y - (s.slide ? 13 : 21) - gem.y) > 43
      )
        continue;
      s.taken.add(i);
      if (gem.wick) s.lights |= 1 << (gem.wick - 1);
    }
    if (path.ticks.includes(s.tick) && s.tick < path.end) s.saveAt = s.tick;
    if (s.tick === path.end) s.win = s.done = true;
  }
  s.score = Math.floor(s.scroll / 10) + s.taken.size * 25 + (s.win ? 500 : 0);
}
export function lampCount(n: number) {
  return (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
}

export const surveys = [
  {
    title: ['Spojenie', 'Uplink'],
    log: [
      'Zachyť oba signály a vráť sa medzi svetlá.',
      'Pick up both signals and land between the lights.',
    ],
    start: 411,
    pad: 531,
    width: 165,
    g: 0.033,
    fuel: 375,
    limit: 2.1,
    wind: 0,
    rings: [
      [434, 147],
      [508, 255],
    ],
    view: 0,
  },
  {
    title: ['Tieň steny', 'Lee wall'],
    log: [
      'Za hranou krátera sa zmení bočný ťah. Sleduj smer šípky.',
      'Side force reverses beyond the crater lip. Read the arrow.',
    ],
    start: 231,
    pad: 704,
    width: 150,
    g: 0.037,
    fuel: 418,
    limit: 1.94,
    wind: 0.012,
    rings: [
      [339, 132],
      [575, 214],
    ],
    view: 1,
  },
  {
    title: ['Zatmenie', 'Eclipse'],
    log: [
      'Anténa v tieni prijíma len naľavo od stanice. Potom leť vpravo.',
      'The antenna can receive to the left of the station. Then fly right.',
    ],
    start: 691,
    pad: 589,
    width: 129,
    g: 0.039,
    fuel: 475,
    limit: 1.8,
    wind: -0.011,
    rings: [
      [548, 120],
      [389, 183],
      [483, 257],
    ],
    view: 2,
  },
  {
    title: ['Vysielač', 'Relay'],
    log: [
      'Preleť cez pásmo od východu a udrž kurz aj pri treťom bode.',
      'Cross the field from the east and hold the line through the third fix.',
    ],
    start: 815,
    pad: 165,
    width: 122,
    g: 0.042,
    fuel: 498,
    limit: 1.72,
    wind: 0.017,
    rings: [
      [682, 127],
      [466, 178],
      [261, 254],
    ],
    view: 3,
  },
  {
    title: ['Ľadové jadro', 'Ice core'],
    log: [
      'Doplň údaje zo šachty a vráť sa cez druhú stranu ľadovca.',
      'Survey the shaft and return over the far side of the glacier.',
    ],
    start: 211,
    pad: 348,
    width: 114,
    g: 0.044,
    fuel: 598,
    limit: 1.65,
    wind: -0.018,
    rings: [
      [362, 110],
      [647, 158],
      [562, 238],
    ],
    view: 4,
  },
  {
    title: ['Posledná ozvena', 'Last echo'],
    log: [
      'Posledné meranie. Pred štvrtým signálom otoč modul späť k základni.',
      'One last reading. Double back towards the base before the fourth signal.',
    ],
    start: 747,
    pad: 626,
    width: 108,
    g: 0.047,
    fuel: 724,
    limit: 1.57,
    wind: 0.022,
    rings: [
      [620, 102],
      [326, 156],
      [213, 239],
      [423, 276],
    ],
    view: 0,
  },
] as const;
export function samplingStart(chapter: number) {
  const z = surveys[chapter];
  if (!Number.isInteger(chapter) || !z) throw Error('Unknown station');
  return {
    ...lander(0),
    x: z.start as number,
    chapter,
    survey: z,
    wind: 0,
    signals: 0,
    sampledAt: -100,
    fuel: z.fuel as number,
    site: {
      x: z.start as number,
      pad: z.pad as number,
      width: z.width as number,
      gravity: z.g as number,
      fuel: z.fuel as number,
      limit: z.limit as number,
    },
    landed: false,
  };
}
type Probe = ReturnType<typeof samplingStart>;
// Optional vertical-rate hold. It never steers or creates fuel. The
// collector must be flown within horizontal range before the last descent.
export function governor(s: Probe, mask: number) {
  const ring = s.survey.rings[s.signals];
  const target = ring ? ring[1] : Math.abs(s.x - s.site.pad) > 44 ? 280 : 385;
  const rate = Math.min(1.82, Math.max(-1.6, (target - s.y) * 0.042));
  return s.vy > rate ? mask | 1 : mask;
}
export function sampleTick(s: Probe, mask: number) {
  if (s.done) return;
  const { survey } = s;
  s.wind = survey.wind * (s.y > 156 && s.y < 248 ? -1 : 1);
  s.vx += s.wind;
  flyTick(s, mask);
  const mark = survey.rings[s.signals];
  if (mark && Math.hypot(s.x - mark[0], s.y - mark[1]) <= 35) {
    s.signals++;
    s.sampledAt = s.tick;
  }
  if (s.done) {
    s.landed = s.win;
    s.win = s.win && s.signals === survey.rings.length;
    s.score = s.win ? s.score + 125 * s.signals : 0;
  }
}

export function grades(s: Probe | Courier) {
  if (!s.win) return 0;
  if ('survey' in s) {
    const reserve = s.fuel >= s.site.fuel * 0.25;
    return reserve ? (s.vy <= 0.8 && Math.abs(s.vx) < 0.55 ? 3 : 2) : 1;
  }
  return s.lights === 7 && !s.retried ? 3 : lampCount(s.lights) >= 2 ? 2 : 1;
}

export function readMedals(fly: boolean, value: unknown): number[] {
  return (fly ? surveys : posts).map((_, i) => {
    const n = Array.isArray(value) ? value[i] : 0;
    return Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0;
  });
}
export function openRoute(fly: boolean, index: number, grades: number[]): boolean {
  if (index === 0) return true;
  if (!Number.isInteger(index) || index < 0 || index >= (fly ? surveys : posts).length)
    return false;
  if (fly) return grades[index - 1] > 0;
  return posts.some((p, i) => grades[i] > 0 && (p.next as readonly number[]).includes(index));
}

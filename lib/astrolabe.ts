/**
 * The portfolio's independent navigation game. Answers are whole numbers.
 * No accounts or data from the original Unity project are used.
 */
export type Pair = [string, string];
type Instrument = 'water' | 'scale' | 'angle' | 'tile' | 'triangle';
export interface Riddle {
  kind: Instrument;
  given: string;
  sk: string;
  en: string;
  solve: number;
  max: number;
  unit: Pair;
  cue: Pair;
  example: Pair;
  explain: Pair;
  marks: number[];
}
export const ports = [
  ['Prístav dažďov', 'Rain Harbour'],
  ['Hodinársky útes', 'Clockmaker’s Cliff'],
  ['Veža úsvitu', 'Dawn Tower'],
] as const;
export const tales = [
  [
    'Prievozníčka Mara našla v sieti mosadznú hviezdu. Ak naplníš nádrže po značku, prevezie ju k hodinárovi.',
    'Mara fished a brass star out of the bay. Fill the tanks to their marks so she can ferry it to the clockmaker.',
  ],
  [
    'Prístavná brána uviazla. Vyrátaj zaťaženie a vyvažuj ramená. Hodinár potrebuje obe ruky na opravu stroja.',
    'The harbour gate is stuck. Work out the load and balance the arms. The clockmaker needs both hands to repair the mechanism.',
  ],
  [
    'Nad morom sa stratil lúč. Strážkyňa potrebuje presné miery, aby z veže znovu uvidela lode.',
    'The beam over the sea has gone dark. The keeper needs exact measurements to guide the ships home.',
  ],
  [
    'Pre záhradu na streche treba nové sklo. Odmeraj tabule skôr, než sa záliv naplní vodou.',
    'The rooftop garden needs new glass. Measure the panes before the tide comes in.',
  ],
  [
    'Jeden úder zvona trvá pridlho. Nastav závažia v hodinovej veži tak, aby bol každý úder rovnako dlhý.',
    'One bell sounds too long. Set the weights in the clock tower to give every beat the same duration.',
  ],
  [
    'Búrka roztočila zrkadlo na majáku. Obnov uhly na mosadznom kruhu, aby ukázal cestu k ostrovu.',
    'A storm spun the beacon mirror. Restore the angles on its brass circle to point the way to the island.',
  ],
  [
    'Kapitánka hľadá kratšiu plavbu cez záliv. Predlož tri presné vzdialenosti pre nový lodný denník.',
    'The captain needs a shorter passage across the bay. Give her three exact distances for a new logbook.',
  ],
  [
    'V stroji sa našli dve rôzne sady závaží. Spočítaj ich na každej strane a uvoľni posledný prevod.',
    'Two sets of weights sit in the mechanism. Match the two sides to release the last gear.',
  ],
  [
    'Tri kotviace laná držia ďalekohľad nad útesom. Vypočítaj ich dĺžky a prístroj ukáže cestu domov.',
    'Three cables secure the telescope above the cliff. Find their lengths to sight the way home.',
  ],
] as const;
const L: Pair = ['l', 'L'],
  M: Pair = ['m', 'm'],
  D: Pair = ['°', '°'],
  W: Pair = ['kg', 'kg'];
function tank(total: number, n: number, d: number, percent: boolean, rest = false): Riddle {
  const f = percent ? n + ' %' : n + '/' + d;
  const value = (total * n) / d;
  return {
    kind: 'water',
    given: total + ' l · ' + f,
    unit: L,
    marks: [total, n, d],
    solve: rest ? total - value : value,
    max: total,
    sk: rest
      ? 'V nádrži bolo ' + total + ' l. Pri plavbe sa minulo ' + f + ' vody. Koľko litrov zostalo?'
      : 'Nádrž pojme ' + total + ' l. Naplň ju na ' + f + ' objemu. Koľko litrov potrebuješ?',
    en: rest
      ? 'The tank held ' +
        total +
        ' L. The crossing used ' +
        f +
        ' of the water. How many litres are left?'
      : 'The tank holds ' +
        total +
        ' L. Fill it to ' +
        f +
        ' of its capacity. How many litres do you need?',
    cue: rest
      ? [
          'Najprv nájdi spotrebu a potom ju odčítaj od plnej nádrže.',
          'Find the amount used first. Subtract it from a full tank.',
        ]
      : percent
        ? ['Vydelením číslom 100 zistíš jedno percento.', 'Divide by 100 to find one percent.']
        : [
            'Rozdeľ celý objem na rovnaké diely. Potrebuješ toľko dielov, koľko ukazuje horné číslo.',
            'Split the full volume into equal portions. The upper number tells you how many to take.',
          ],
    example: rest
      ? [
          'Z 50 l sa minie 20 %. To je 10 l, zostane 40 l.',
          'Use 20% of 50 L. That is 10 L, leaving 40 L.',
        ]
      : percent
        ? ['40 % z 30 l je 30 ÷ 100 × 40 = 12 l.', '40% of 30 L is 30 ÷ 100 × 40 = 12 L.']
        : ['Tri pätiny z 20 sú 20 ÷ 5 × 3 = 12.', 'Three fifths of 20 is 20 ÷ 5 × 3 = 12.'],
    explain: [
      total +
        ' ÷ ' +
        d +
        ' × ' +
        n +
        ' = ' +
        value +
        ' l' +
        (rest ? '. ' + total + ' − ' + value + ' = ' + (total - value) + ' l.' : '.'),
      total +
        ' ÷ ' +
        d +
        ' × ' +
        n +
        ' = ' +
        value +
        ' L' +
        (rest ? '. ' + total + ' − ' + value + ' = ' + (total - value) + ' L.' : '.'),
    ],
  };
}
function balance(a: number, b: number, c: number, d: number, group = false): Riddle {
  const solve = (d - b) / (a - c);
  const left = group ? a + '(x + ' + b / a + ')' : a + 'x' + (b ? ' + ' + b : '');
  const right = c ? (c === 1 ? 'x' : c + 'x') + ' + ' + d : String(d);
  const proof =
    a -
    c +
    'x = ' +
    d +
    ' − ' +
    b +
    ' = ' +
    (d - b) +
    '.  x = ' +
    (d - b) +
    ' ÷ ' +
    (a - c) +
    ' = ' +
    solve +
    ' kg.';
  return {
    kind: 'scale',
    given: left + ' = ' + right,
    solve,
    max: Math.max(20, solve + 8),
    marks: [a, b, c, d],
    unit: W,
    sk: 'Všetky mosadzné hviezdy majú rovnakú hmotnosť x. Koľko kilogramov váži jedna, keď sú ramená v rovnováhe?',
    en: 'Every brass star has the same mass x. How many kilograms must each weigh to balance the arms?',
    cue: c
      ? [
          'Z oboch strán odober rovnaký počet hviezd i rovnaké závažie.',
          'Remove the same number of stars and the same fixed weight from both sides.',
        ]
      : group
        ? [
            'Číslo pred zátvorkou násobí každý člen. Alebo ním najprv vydeľ obe strany.',
            'The number outside the parentheses scales both terms. Or divide both sides by it first.',
          ]
        : [
            'Od hmotnosti vpravo odčítaj pevné závažie vľavo. Zvyšok rozdeľ medzi hviezdy.',
            'Subtract the fixed weight on the left from the load on the right. Share the rest between the stars.',
          ],
    example: c
      ? [
          '5x + 2 = 2x + 14. Odčítaj 2x a potom 2. Zostane 3x = 12, teda x = 4.',
          '5x + 2 = 2x + 14. Subtract 2x, then 2. That leaves 3x = 12, so x = 4.',
        ]
      : group
        ? [
            '2(x + 3) = 14. Delíme dvomi, takže x + 3 = 7 a x = 4.',
            '2(x + 3) = 14. Divide by two to get x + 3 = 7, so x = 4.',
          ]
        : [
            '2x + 3 = 13. Po odčítaní troch je 2x = 10, teda x = 5.',
            '2x + 3 = 13. Subtract three to give 2x = 10, so x = 5.',
          ],
    explain: [proof, proof],
  };
}
function angle(full: number, part: number, third = 0): Riddle {
  const solve = full - part - third,
    known = part + '°' + (third ? ' + ' + third + '°' : '');
  const proof =
    full + '° − ' + part + '°' + (third ? ' − ' + third + '°' : '') + ' = ' + solve + '°.';
  return {
    kind: 'angle',
    given: known + ' + x = ' + full + '°',
    marks: [full, part, third],
    solve,
    max: full,
    unit: D,
    sk:
      'Lúč má prejsť oblúk ' +
      full +
      '°. Už prešiel ' +
      known +
      '. O koľko stupňov ho ešte treba otočiť?',
    en:
      'The beam must sweep an arc of ' +
      full +
      '°. It has covered ' +
      known +
      '. How many degrees remain?',
    cue: [
      'Od cieľového uhla odčítaj všetky vyfarbené úseky. Každý započítaj iba raz.',
      'Subtract the coloured arcs from the target angle. Count each one only once.',
    ],
    example: [
      'Z polkruhu 180° už lúč prešiel 100° a 30°. Ostáva 180° − 130° = 50°.',
      'After turns of 100° and 30° in a half circle, 180° − 130° = 50° remains.',
    ],
    explain: [proof, proof],
  };
}
function pane(side: number, value: number, perimeter = false): Riddle {
  const solve = perimeter ? value / 2 - side : value / side;
  const proof = perimeter
    ? value + ' ÷ 2 − ' + side + ' = ' + solve + ' m.'
    : value + ' ÷ ' + side + ' = ' + solve + ' m.';
  const measure = value + (perimeter ? ' m' : ' m²');
  return {
    kind: 'tile',
    solve,
    max: 16,
    unit: M,
    given: (perimeter ? '2 × (' + side + ' + x)' : side + ' × x') + ' = ' + value,
    marks: [side, value, Number(perimeter)],
    sk:
      'Sklenená tabuľa má výšku ' +
      side +
      ' m a ' +
      (perimeter ? 'obvod ' : 'obsah ') +
      measure +
      '. Akú musí mať šírku?',
    en:
      'The glass panel is ' +
      side +
      ' m tall. Its ' +
      (perimeter ? 'perimeter' : 'area') +
      ' is ' +
      measure +
      '. How wide must it be?',
    cue: perimeter
      ? [
          'Polovica obvodu je jedna výška a jedna šírka spolu.',
          'Half the perimeter is one width plus one height.',
        ]
      : [
          'V každom stĺpci je toľko štvorcov, koľko metrov má výška.',
          'Each column contains one square per metre of height.',
        ],
    example: perimeter
      ? [
          'Ak je obvod 24 m a výška 5 m, šírka je 24 ÷ 2 − 5 = 7 m.',
          'With perimeter 24 m and height 5 m, width is 24 ÷ 2 − 5 = 7 m.',
        ]
      : [
          'Tabuľa s obsahom 30 m² a výškou 6 m má šírku 30 ÷ 6 = 5 m.',
          'A 30 m² panel with a height of 6 m measures 30 ÷ 6 = 5 m across.',
        ],
    explain: [proof, proof],
  };
}
function triangle(a: number, b: number, leg = false): Riddle {
  const solve = Math.sqrt(leg ? b * b - a * a : a * a + b * b);
  const proof = leg
    ? 'x² = ' + b * b + ' − ' + a * a + ' = ' + solve * solve
    : 'x² = ' + a * a + ' + ' + b * b + ' = ' + solve * solve;
  return {
    kind: 'triangle',
    given: leg ? a + '² + x² = ' + b + '²' : a + '² + ' + b + '² = x²',
    marks: [a, b, Number(leg)],
    solve,
    max: Math.max(25, solve + 7),
    unit: M,
    sk: leg
      ? 'Prepona pravouhlého trojuholníka meria ' +
        b +
        ' m. Jedna odvesna má ' +
        a +
        ' m. Aká dlhá je druhá?'
      : 'Odvesny zvierajú pravý uhol a merajú ' +
        a +
        ' m a ' +
        b +
        ' m. Aká dlhá je priama spojka medzi ich koncami?',
    en: leg
      ? 'The hypotenuse measures ' + b + ' m. One leg is ' + a + ' m long. How long is the other?'
      : 'Two legs meet at a right angle and measure ' +
        a +
        ' m and ' +
        b +
        ' m. Find the direct distance between their ends.',
    cue: leg
      ? [
          'Od druhej mocniny prepony odčítaj druhú mocninu odvesny. Potom odmocni.',
          'Subtract the square of the known leg from the square of the hypotenuse. Then take the square root.',
        ]
      : [
          'Sčítaj druhé mocniny odvesien. Dĺžka je kladná odmocnina zo súčtu.',
          'Add the squares of the two legs. The length is the positive square root of the sum.',
        ],
    example: leg
      ? [
          'Prepona 5 m a odvesna 3 m dávajú √(25 − 9) = 4 m.',
          'A 5 m hypotenuse and a 3 m leg give √(25 − 9) = 4 m.',
        ]
      : [
          'Pri odvesnách 3 m a 4 m je prepona √(9 + 16) = 5 m.',
          'With legs of 3 m and 4 m, the hypotenuse is √(9 + 16) = 5 m.',
        ],
    explain: [proof + '.  x = ' + solve + ' m.', proof + '.  x = ' + solve + ' m.'],
  };
}
export const trials: Riddle[][] = [
  [tank(64, 25, 100, true), tank(56, 3, 8, false), tank(80, 15, 100, true, true)],
  [balance(2, 0, 0, 16), balance(3, 3, 0, 24), balance(4, 6, 0, 46)],
  [angle(90, 35), angle(180, 108), angle(360, 120, 75)],
  [pane(4, 32), pane(7, 70), pane(8, 42, true)],
  [balance(3, 8, 0, 44), balance(2, 8, 0, 26, true), balance(4, 12, 0, 40, true)],
  [angle(180, 39, 68), angle(270, 110, 28), angle(360, 179, 93)],
  [triangle(5, 12), triangle(8, 15), triangle(7, 24)],
  [balance(3, 4, 1, 24), balance(5, 8, 2, 29), balance(6, 7, 4, 33)],
  [triangle(12, 20, true), triangle(9, 41, true), triangle(20, 29, true)],
];
// The last readings become whole degree marks on the master dial.
export const keys = [0, 1, 2].map((y) =>
  trials.slice(y * 3, y * 3 + 3).reduce((s, r) => s + r[2].solve, 0),
);
// One notch per verified example. Finishing an island lights its lamp exactly once.
export type Atlas = {
  trails: number[][];
  ports: number[];
  lens: number[];
  sound: boolean;
  still: boolean;
  bold: boolean;
};
export function lanterns(atlas: Atlas, year: number) {
  return atlas.trails.slice(year * 3, year * 3 + 3).filter((a) => a.length === 3).length;
}
export function completed(atlas: Atlas) {
  return atlas.lens.filter((v, i) => v === keys[i] && lanterns(atlas, i) === 3).length;
}
export function restore(value?: Partial<Atlas> | null): Atlas {
  const atlas: Atlas = {
    trails: [],
    ports: [],
    lens: [],
    sound: value?.sound !== false,
    still: value?.still === true,
    bold: value?.bold === true,
  };
  for (let i = 0; i < 9; i++) {
    const past = Array.isArray(value?.trails) ? value.trails[i] : null,
      legal: number[] = [];
    if (Array.isArray(past))
      for (let k = 0; k < 3; k++) {
        if (past[k] !== trials[i][k].solve) break;
        legal.push(past[k]);
      }
    atlas.trails.push(legal);
  }
  for (let y = 0; y < 3; y++) {
    const dock = Array.isArray(value?.ports) ? value.ports[y] : 0;
    atlas.ports.push(Number.isInteger(dock) && dock >= 0 && dock <= 2 ? dock : 0);
    const lens = Array.isArray(value?.lens) ? value.lens[y] : 0;
    atlas.lens.push(lens === keys[y] && lanterns(atlas, y) === 3 ? lens : 0);
  }
  return atlas;
}
export function attempt(a: Atlas, which: number, reading: number) {
  if (!Number.isInteger(which) || which < 0 || which >= 9 || !Number.isInteger(reading)) return a;
  const path = a.trails[which];
  if (path.length >= 3 || trials[which][path.length].solve !== reading) return a;
  const trails = a.trails.slice();
  trails[which] = [...path, reading];
  return { ...a, trails };
}
export function align(a: Atlas, year: number, reading: number) {
  if (
    !Number.isInteger(year) ||
    year < 0 ||
    year > 2 ||
    lanterns(a, year) !== 3 ||
    a.lens[year] ||
    keys[year] !== reading
  )
    return a;
  const lens = a.lens.slice();
  lens[year] = reading;
  return { ...a, lens };
}

// Illustrated tools are decorative. State, measurements and actions are also
// available in ordinary text and native buttons, without dragging or timing.
import { t, one } from './client.js';
import { places } from './data.js';
import { cuts, newCraft, useTool, craftSolved, craftAnswer } from './journey.js';

const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const g = (x, y, content, angle = 0, k = 1, cl = '') =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})" class="${cl}">${content}</g>`;
const loop = (d, fill, stroke = 'none', w = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const line = (d, stroke, w = 3) => loop(d, 'none', stroke, w);
const box = (x, y, w, h, fill, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
const oval = (x, y, rx, ry, fill) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const circle = (x, y, r, fill) => oval(x, y, r, r, fill);
const text = (x, y, label, size, ink) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${ink}" font-family="Work Sans, sans-serif" font-size="${size}" font-weight="760">${label}</text>`;
const paper = '#fff9e6',
  sky = '#9bded7',
  ink = '#242f53',
  wood = '#c66d3a',
  gold = '#ffc04a',
  navy = '#203579',
  green = '#176d55',
  coral = '#dc543f';
const ground = (top, bottom) => box(0, 0, 700, 245, top) + box(0, 175, 700, 70, bottom);
const cloud = (x, y) =>
  g(x, y, oval(0, 0, 50, 12, paper) + circle(-17, -9, 16, paper) + circle(9, -13, 23, paper));
const garden = () =>
  ground(sky, '#acd07a') +
  circle(597, 61, 40, '#ffec9e') +
  cloud(59, 76) +
  cloud(489, 43) +
  rep(12, (i) => circle(i * 67, 170, 28 + ((i * 19) % 34), i % 3 ? '#7fb77a' : '#63a67d')) +
  rep(19, (i) =>
    g(i * 41 - 20, 175, loop('M0 0v-33l9 -12 9 12v33Z', '#f3dfaa') + circle(9, -22, 2, wood))
  ) +
  box(0, 157, 700, 9, '#d19759') +
  box(0, 152, 700, 6, '#ffe9b0');
const seedling = () =>
  line('M0 15V-16', green, 5) +
  loop('M0 4Q-32 4 -29 -19Q-1 -16 0 4', green) +
  loop('M0 -3Q0 -32 24 -29Q24 -7 0 -3', '#358447');
const bloom = () =>
  rep(8, (i) => g(0, 0, oval(0, -29, 13, 16, i % 2 ? coral : '#f97c52'), i * 45)) +
  circle(0, 0, 21, wood) +
  circle(0, -2, 18, gold);
function water(c) {
  const aim = [105, 42, 183][c.aim] ?? 96;
  return (
    garden() +
    box(0, 156, 700, 89, '#8e563d') +
    rep(36, (i) => oval((37 * i + 17) % 700, 160 + ((i * 19) % 82), 7, 3, '#b67750')) +
    g(
      320,
      149,
      line('M0 4V-84', green, 12) +
        g(-3, -8, seedling(), 0, 1.55) +
        g(1, -42, seedling(), -8, 1.32) +
        g(0, -95, bloom()) +
        line(
          'M0 3L-2 26L14 76M-2 27L-43 48L-55 71M5 43L46 54L59 69M-15 33L-39 24M34 51l14 -17M-2 16L28 21',
          paper,
          5
        )
    ) +
    rep(3, (i) =>
      g(
        185,
        [112, 44, 201][i],
        line('M0 0h62l12 -8', paper, 5) +
          circle(0, 0, 21, i === c.aim ? ink : paper) +
          text(0, 9, 'ABC'[i], 26, i === c.aim ? paper : ink)
      )
    ) +
    g(
      540,
      112,
      line('M35 14Q96 17 75 -19Q62 -34 40 -16M-29 -31Q-18 -89 32 -33', navy, 10) +
        loop('M-41 -27H42L48 31Q12 51 -43 34L-47 20L-118 -37L-111 -44L-37 -8Z', navy) +
        oval(1, -27, 42, 11, '#385895') +
        line('M-127 -29L-104 -55', ink, 11) +
        g(0, 4, bloom(), 0, 0.44),
      -18
    ) +
    (c.aim < 0
      ? ''
      : rep(10, (i) =>
          g(
            418 - i * 10,
            108 + ((aim - 108) * i) / 9 - 24 * Math.sin((i / 9) * Math.PI),
            oval(0, 0, 4, 5, '#1978c4'),
            -20,
            1,
            'bead'
          )
        ))
  );
}
function sow(c) {
  return (
    garden() +
    rep(4, (i) =>
      g(
        104 + i * 164,
        154,
        oval(0, 36, 82, 16, '#638849') +
          box(-68, -33, 136, 68, '#a24e35', 5) +
          box(-68, -28, 136, 50, '#ce7240', 4) +
          loop('M-71 -26L-54 -64H54L71 -26Z', '#ffd296') +
          loop('M-60 -30L-48 -57H48L60 -30Z', '#6c402e') +
          rep(3, (j) =>
            g(
              (j - 1) * 35,
              -42,
              j < c.beds[i]
                ? c.beds[i] === 3
                  ? g(0, -12, seedling(), (j - 1) * 13, 0.85)
                  : oval(0, 0, 9, 7, '#ffe394')
                : oval(0, 0, 10, 7, '#38241f')
            )
          ) +
          rep(2, (n) => circle(n * 108 - 54, -8, 4, '#814031')) +
          box(-21, -19, 42, 38, paper, 4) +
          text(0, 9, 'ABCD'[i], 27, ink) +
          rep(c.beds[i], (j) => circle(13 * j - 13, 28, 4, paper))
      )
    )
  );
}
const newspaper = (tag) =>
  box(-63, -71, 130, 148, '#17244342', 6) +
  box(-68, -76, 130, 148, paper, 4) +
  box(-55, -62, 104, 20, navy) +
  text(-3, -47, tag, 16, paper) +
  box(-55, -34, 49, 53, '#79bea5') +
  circle(-22, -19, 10, gold) +
  loop('M-55 17l23 -23 28 24Z', green) +
  rep(6, (i) => box(1, -34 + 10 * i, 48, 4, ink, 2)) +
  rep(4, (i) => box(-55, 27 + 10 * i, 104, 4, ink, 2));
const note = (letter, chosen) =>
  box(-25, 62, 50, 41, chosen ? green : ink, 8) + text(0, 92, letter, 27, paper);
const archive = () =>
  ground('#a9c5e1', '#5177a4') +
  rep(2, (i) =>
    g(
      0,
      43 + i * 45,
      box(0, 0, 700, 6, '#8cb0d3') + rep(6, (j) => circle(70 + j * 115, 0, 5, paper))
    )
  );
function source(c) {
  return (
    archive() +
    g(132, 111, newspaper(t('CHÝR', 'TIP')) + note('A', c.source === 0), -5) +
    g(
      350,
      112,
      box(-101, -69, 202, 135, coral, 8) +
        box(-83, -24, 166, 78, ink, 2) +
        box(-110, -80, 220, 53, '#ffdf95', 5) +
        text(0, -43, t('KINO', 'CINEMA'), 33, ink) +
        box(-103, 46, 206, 16, paper, 3) +
        text(0, 26, c.source === 1 ? '12 T' : '?', 38, gold) +
        note('B', c.source === 1)
    ) +
    g(570, 111, newspaper(t('TIP', 'GUESS')) + note('C', c.source === 2), 5)
  );
}
function prints(c) {
  return (
    archive() +
    g(
      57,
      60,
      rep(30, (i) => {
        const taken = i < c.taken;
        return g(
          (i % 10) * 65,
          Math.floor(i / 10) * 65,
          taken
            ? circle(0, 0, 32, '#6d90b8') + line('M-15 0l11 12 21 -27', paper, 6)
            : g(0, 0, newspaper('TT'), 0, 0.39)
        );
      })
    )
  );
}
const carpentry = () =>
  ground('#8bc5c8', '#679a90') +
  rep(13, (i) => box(i * 56 - 2, 0, 3, 177, '#699da7')) +
  box(0, 164, 700, 11, '#46777e') +
  rep(2, (i) =>
    g(
      i * 578,
      177,
      box(26, 0, 72, 17, '#91513b') +
        loop('M37 0l-18 68h16l23 -68M63 0l22 68h15l-16 -68Z', '#e7a963')
    )
  );
const plank = (w, h) =>
  box(0, 0, w, h, wood, 3) +
  box(0, 0, w, h - 8, '#ffc177', 3) +
  line(
    `M8 11Q${w * 0.19} 15 ${w * 0.35} 10T${w - 8} 11M8 ${h - 16}Q${w * 0.55} ${h - 29} ${w - 8} ${h - 15}`,
    '#e99752',
    3
  ) +
  oval(w * 0.34, 24, 17, 5, '#eba35a') +
  oval(w * 0.34, 24, 9, 2, wood);
function saw(c) {
  const bounds = [0, ...c.marks, 120];
  return (
    carpentry() +
    g(
      50,
      97,
      rep(bounds.length - 1, (i) =>
        g(
          bounds[i] * 5,
          0,
          plank((bounds[i + 1] - bounds[i]) * 5 - 3, 80) +
            text((bounds[i + 1] - bounds[i]) * 2.5, 50, bounds[i + 1] - bounds[i], 26, ink)
        )
      ) +
        box(0, -61, 600, 57, paper, 4) +
        rep(
          13,
          (i) =>
            line(`M${i * 50} -6v-16`, ink, 3) + (i % 2 ? '' : text(i * 50, -29, i * 10, 26, ink))
        ) +
        c.marks
          .map((m) => g(5 * m, 0, line('M0 -6V80', coral, 5) + loop('M-13 87H13L0 71Z', coral)))
          .join('')
    )
  );
}
function balance(c) {
  const a = c.tilt * 3,
    leg = 94 - c.tilt * 9;
  return (
    carpentry() +
    box(142, 99, 36, 110, wood, 3) +
    box(516, 210 - leg, 36, leg, wood, 3) +
    g(
      350,
      91,
      g(-236, 0, plank(472, 43)) +
        (c.tool === 0
          ? g(
              0,
              -23,
              box(-186, -24, 372, 45, ink, 5) +
                box(-172, -20, 344, 35, gold, 5) +
                box(-75, -18, 150, 29, '#548155', 14) +
                box(-24, -18, 5, 29, ink) +
                box(19, -18, 5, 29, ink) +
                circle(-c.tilt * 27, -4, 12, paper)
            )
          : '') +
        rep(2, (i) => circle(i * 380 - 190, 16, 6, '#7f4e3a')),
      a
    ) +
    line('M505 214H565', ink, 6) +
    line('M585 151v55m-14 -40 14 -15 14 15m-28 25 14 15 14 -15', paper, 6)
  );
}
const campus = () =>
  ground('#bec7e3', '#8673a9') +
  rep(2, (i) =>
    g(
      20 + i * 554,
      0,
      box(0, 0, 107, 169, '#ccb7ce') +
        rep(6, (j) => box(6 + (j % 3) * 34, 16 + Math.floor(j / 3) * 68, 28, 60, paper, 8)) +
        box(0, 149, 106, 26, paper)
    )
  );
function check(c) {
  return (
    campus() +
    box(149, 17, 402, 190, wood, 6) +
    box(157, 25, 386, 174, '#22584e', 6) +
    rep(8, (i) =>
      g(
        226 + (i % 4) * 82,
        77 + Math.floor(i / 4) * 63,
        box(-25, -15, 50, 43, paper) +
          loop('M-34 -15L0 -41L34 -15Z', i % 2 ? coral : gold) +
          box(-10, 1, 20, 27, '#22584e')
      )
    ) +
    rep(3, (i) => circle(307 + i * 43, 218, 14, i < c.classified ? '#95edbf' : ink))
  );
}
function photo(c) {
  return (
    campus() +
    g(
      270,
      127,
      box(-141, -100, 280, 204, paper, 4) +
        box(-123, -85, 246, 138, sky, 4) +
        circle(46, -43, 26, gold) +
        loop('M-123 33Q-74 -44 -17 11Q67 -34 123 -2V53H-123Z', '#5d9658') +
        g(
          -26,
          22,
          box(-20, -72, 40, 104, paper) +
            loop('M-29 -71L0 -103L29 -71Z', coral) +
            circle(0, -50, 15, ink) +
            circle(0, -50, 12, 'white') +
            line('M-4 -57L0 -49L10 -50', ink, 3)
        ) +
        box(-115, 70, 130, 7, '#e1cfa0', 4),
      -6
    ) +
    g(
      477,
      122,
      box(-64, -94, 131, 185, paper, 5) +
        rep(4, (i) =>
          g(
            -34,
            -60 + i * 38,
            box(-13, -12, 27, 25, c.tags.includes(i) ? green : ink, 4) +
              text(0, 9, 'ABCD'[i], 23, paper) +
              box(20, -4, 60, 8, '#d0bfa5', 3)
          )
        ) +
        line('M-26 -97V-118Q-6 -136 0 -117V-86', ink, 6),
      10
    )
  );
}
const kitchen = () =>
  ground('#ffe0a2', '#df895b') +
  rep(8, (i) => box(i * 98, 0, 3, 175, '#efb985')) +
  rep(2, (i) => box(0, i * 74 + 22, 700, 3, '#efb985')) +
  rep(8, (i) => g(i * 98, 96, loop('M0 -13L13 0 0 13 -13 0Z', wood)));
const roll = () =>
  g(
    0,
    0,
    oval(0, 0, 27, 15, '#a34827') +
      oval(0, -3, 26, 14, gold) +
      line('M-15 -13l6 9M-2 -15L4 -6M10 -13L16 -4', paper, 4),
    -12
  );
function flour(c) {
  return (
    kitchen() +
    rep(2, (i) =>
      g(
        113 + i * 474,
        129,
        loop('M-51 -67L-33 -40Q-76 9 -59 63Q0 77 59 63Q72 12 33 -40L50 -67Z', paper) +
          line('M-37 -45H37', wood, 10) +
          text(0, 26, '250 g', 26, ink)
      )
    ) +
    g(
      350,
      171,
      loop('M-81 41L-65 -53H65L81 41Z', coral) +
        box(-91, 37, 182, 14, ink, 5) +
        box(-69, -31, 138, 56, paper, 8) +
        text(0, 8, c.grams + ' g', 33, ink) +
        (c.grams === 0 ? '' : oval(0, -92, 92, 10 + c.grams * 0.08, paper)) +
        loop('M-135 -92H135Q105 -47 71 -47H-71Q-105 -47 -135 -92Z', '#367e8c') +
        box(-142, -104, 284, 15, ink, 4)
    )
  );
}
function baskets(c) {
  return (
    kitchen() +
    rep(3, (i) =>
      g(
        124 + i * 226,
        146,
        line('M-69 -12C-69 -137 69 -137 69 -12', '#9b4b2b', 12) +
          box(-84, -27, 168, 75, '#8c4c2b', 12) +
          rep(c.rolls[i], (j) =>
            g(((j % 3) - 1) * 49, -25 - Math.floor(j / 3) * 18, roll(), 0, 0.9)
          ) +
          loop('M-86 -18H86L69 53H-66Z', '#b55e35') +
          rep(6, (j) => line(`M${j * 24 - 60} -15l14 65`, '#d88748', 9)) +
          box(-90, -18, 180, 13, '#734832', 4) +
          box(-30, -5, 60, 53, paper, 8) +
          text(0, 32, c.rolls[i], 32, ink)
      )
    )
  );
}
const scenes = { water, sow, source, print: prints, saw, balance, check, photo, flour, baskets };

const values = (a) => a.reduce((x, y) => x + y, 0);
const tools = (labels, start = 0, marked = null, disabled = []) =>
  labels
    .map(
      (label, i) =>
        `<button type="button" data-tool="${i + start}"${marked ? ` aria-pressed="${marked.includes(i)}"` : ''}${disabled.includes(i) ? ' disabled' : ''}>${label}</button>`
    )
    .join('');
function brief(c) {
  switch (c.kind) {
    case 'water':
      return [
        t('Kam s krhlou?', 'Where do we water?'),
        t(
          'Zalej tú časť kvetu, ktorá prijíma vodu z pôdy.',
          'Water the part of the plant that takes in water from the soil.'
        ),
        tools([t('A · List', 'A · Leaf'), t('B · Kvet', 'B · Flower'), t('C · Koreň', 'C · Root')]),
        [
          t(
            'List zachytáva svetlo. Voda z pôdy vstupuje inde.',
            'Leaves capture light. Soil water enters elsewhere.'
          ),
          t('Kvet láka opeľovače. Skús to nižšie.', 'Flowers attract pollinators. Try lower down.'),
        ][c.aim],
        t('Pozri pod povrch záhona.', 'Look below the soil.'),
        t('Voda ide cez korene až do listov.', 'The roots carry water up to the leaves.'),
      ];
    case 'sow':
      return [
        t('Štyri záhony', 'Four garden beds'),
        t(
          'Zasaď tri semienka do každého záhona. Jedno stlačenie pridá jedno semienko.',
          'Plant three seeds per bed. Each press adds one seed.'
        ),
        tools(
          c.beds.map((n, i) => 'ABCD'[i] + ' · ' + n + '/3'),
          0,
          null,
          c.beds.flatMap((n, i) => (n === 3 ? [i] : []))
        ),
        t('Spolu zasadené', 'Seeds planted') + ' · ' + values(c.beds),
        t('Zasaď po tri do záhonov A, B, C aj D.', 'Give each bed, from A to D, a group of three.'),
        t('Štyri záhony po troch sú 12 semienok.', 'Four groups of three make 12 seeds.'),
      ];
    case 'source':
      return [
        t('Správa do novín', 'Breaking news'),
        c.source === 1
          ? t(
              'Pokladňa potvrdila cenu 12 T. Ktorý titulok dáš do novín?',
              'The box office confirmed the price of 12 T. Which headline will you print?'
            )
          : t(
              'Hovorí sa, že kino je zadarmo. Kde si túto správu overíš?',
              'A rumour says the cinema is free. Where can you check?'
            ),
        c.source === 1
          ? tools(
              [t('Lístok za 12 T', 'Tickets cost 12 T'), t('Vstup zdarma', 'Free admission')],
              3
            )
          : tools([
              t('A · Kamarát', 'A · A friend'),
              t('B · Pokladňa', 'B · Box office'),
              t('C · Odhad', 'C · A guess'),
            ]),
        c.source === 1 && c.retry
          ? t('Vráť sa k cene na pokladni.', 'Read the price above the counter.')
          : c.retry
            ? t('To nepotvrdí cenu lístka.', 'That won’t verify the price.')
            : null,
        t(
          'Kto lístky predáva? Pozri sa na jeho cenník.',
          'Who sells tickets? Look at the price list.'
        ),
        t(
          'Cena je overená priamo v kine. Môžeme tlačiť!',
          'The cinema confirmed the price. Ready to print!'
        ),
      ];
    case 'print':
      return [
        t('Ranné vydanie', 'Morning edition'),
        t(
          'Máš 30 novín. Vydaj 17 a spočítaj zvyšok.',
          'You have 30 papers. Hand out 17 and count the rest.'
        ),
        tools(
          ['+10', '+5', '+1', '−1'],
          0,
          null,
          c.taken === 0 ? [3] : c.taken === 30 ? [0, 1, 2] : []
        ),
        t('Vydané', 'Given out') +
          ' · ' +
          c.taken +
          ' / 17' +
          (c.retry ? t(' · Vezmi prebytok späť.', ' · Take the extra copies back.') : ''),
        t('Rozdaj desať, päť a ešte dve po jednom.', 'Give out ten, five and two singles.'),
        t(
          'Po vydaní 17 z 30 ostalo 13 výtlačkov.',
          'After handing out 17 of 30, you have 13 left.'
        ),
      ];
    case 'saw':
      return [
        t('Lavička pre námestie', 'A bench for the square'),
        t(
          'Vyznač dva rezy na doske dlhej 120 cm. Všetky tri kusy majú byť rovnako dlhé.',
          'Mark two cuts in the 120 cm plank. Make three equal pieces.'
        ),
        tools(
          cuts.map((n) => n + ' cm'),
          0,
          cuts.flatMap((n, i) => (c.marks.includes(n) ? [i] : []))
        ),
        (c.retry
          ? t(
              'Diely nie sú rovnaké. Označený rez zrušíš ďalším stlačením. ',
              'The pieces differ. Press a marked cut to remove it. '
            )
          : '') +
          t('Rezy', 'Cuts') +
          ' · ' +
          (c.marks.join(', ') || '—'),
        t(
          '120 rozdeľ na tretiny. Druhý rez je dvakrát tak ďaleko ako prvý.',
          'Divide 120 by three. Make the second cut twice as far along as the first.'
        ),
        t('Tri dosky po 40 cm. Nič nevyšlo nazmar.', 'Three pieces of 40 cm, with no waste.'),
      ];
    case 'balance':
      return [
        t('Skúška sedadla', 'Seat inspection'),
        c.tool === 0
          ? t(
              'Uprav pravú nohu tak, aby bublinka bola v strede.',
              'Adjust the right leg until the bubble is centred.'
            )
          : t(
              'Vyber nástroj na overenie vodorovnej polohy.',
              'Choose a tool to check if the seat is level.'
            ),
        c.tool === 0
          ? tools([t('Skrátiť', 'Shorten'), t('Predĺžiť', 'Extend')], 3)
          : tools([t('Vodováha', 'Spirit level'), t('Váha', 'Scales'), t('Kružidlo', 'Compass')]),
        c.tool === 0
          ? t(
              'Bublinka je vpravo. Skráť pravú nohu lavičky.',
              'Bubble to the right. Lower the right leg.'
            )
          : c.retry
            ? t('Týmto nástrojom sklon neoveríš.', 'That tool cannot check a slope.')
            : null,
        t(
          'Vodováha ukazuje sklon podľa bublinky.',
          'A spirit level shows the slope with a bubble.'
        ),
        t(
          'Bublinka vodováhy je v strede. Lavička je rovná.',
          'The bubble is centred. The bench is level.'
        ),
      ];
    case 'check':
      return [
        t('Fakt či názor?', 'Fact or opinion?'),
        [
          t('„Naše kino je najkrajšie.“', '“Our cinema is the prettiest.”'),
          t('„Sú tu štyri záhony.“', '“There are four garden beds.”'),
          t('„V meste je osem stanovíšť.“', '“There are eight stations in town.”'),
        ][c.classified],
        tools([t('Dá sa spočítať', 'Can be counted'), t('Je to názor', 'It’s an opinion')]),
        (c.retry
          ? t('Dá sa to zistiť počítaním?', 'Can you check this by counting?')
          : t('Zaradené výroky', 'Sorted statements')) +
          ' · ' +
          c.classified +
          ' / 3',
        t(
          'Krása závisí od vkusu. Počet vieš overiť.',
          'Beauty is a matter of taste. Counts can be checked.'
        ),
        t(
          'Osem stanovíšť vieme spočítať. Krása je vec názoru.',
          'We can count eight stations. Beauty is a matter of opinion.'
        ),
      ];
    case 'photo':
      return [
        t('Fotka z archívu', 'Archive photo'),
        t(
          'Redakcia chce použiť fotku z plagátu. Označ dve veci, ktoré treba overiť.',
          'The paper wants to reuse a poster photo. Pick two things to check.'
        ),
        tools(
          [
            t('A · Autor', 'A · Author'),
            t('B · Farba rámu', 'B · Frame colour'),
            t('C · Povolenie', 'C · Permission'),
            t('D · Rozmer steny', 'D · Wall size'),
          ],
          0,
          c.tags
        ),
        c.retry
          ? t(
              'Skús inú dvojicu. Stlač označené pole znova, ak ho chceš zrušiť.',
              'Try another pair. Press a selected item again to clear it.'
            )
          : t('Vybrané', 'Selected') + ' · ' + c.tags.length + ' / 2',
        t('Kto fotil? Smieš záber použiť?', 'Who took the photo? Are you allowed to use it?'),
        t('Vieme, kto fotil. Máme aj povolenie.', 'We know the author and have permission.'),
      ];
    case 'flour':
      return [
        t('Dvojitá dávka', 'Double batch'),
        t(
          'Na jednu dávku treba 250 g múky. Odváž múku na dve dávky.',
          'One batch takes 250 g of flour. Weigh out enough for two.'
        ),
        tools(
          ['+250 g', '+125 g', '−125 g'],
          0,
          null,
          c.grams === 0 ? [2] : c.grams === 750 ? [0, 1] : []
        ),
        (c.retry ? t('Priveľa múky', 'Too much flour') : t('Na váhe', 'On the scale')) +
          ' · ' +
          c.grams +
          ' g',
        t('Pridaj dve odmerky po 250 gramov.', 'Add two scoops of 250 grams each.'),
        t('250 g a 250 g je spolu 500 g múky.', '250 g plus 250 g makes 500 g of flour.'),
      ];
    case 'baskets':
      return [
        t('Rozvoz pečiva', 'Bread delivery'),
        t(
          'Rozdeľ 18 rožkov rovnomerne do troch košíkov. Pridávaš ich po dvoch.',
          'Split 18 rolls evenly between three baskets, two rolls at a time.'
        ),
        `<div class="rollTools">${c.rolls.map((n, i) => `<div>${tools(['ABC'[i] + ' +2'], i, null, values(c.rolls) === 18 ? [0] : [])}<b>${n}</b>${tools(['ABC'[i] + ' −2'], i + 3, null, n < 1 ? [0] : [])}</div>`).join('')}</div>`,
        c.retry
          ? t(
              'Košíky sa líšia. Vráť rožky z plnšieho.',
              'Unequal portions. Take rolls back from the fullest basket.'
            )
          : t('Zostáva rozdeliť', 'Left to share') + ' · ' + (18 - values(c.rolls)),
        t(
          'Pridávaj do každého košíka rovnaký počet.',
          'Add the same amount to each basket in turn.'
        ),
        t('Osemnásť rožkov, pre každý košík šesť.', 'Eighteen rolls, six per basket.'),
      ];
  }
}
let current = null,
  key = null,
  hint = false;
function board(c) {
  const [title, subtitle, buttons, status, tip, result] = brief(c);
  const done = craftSolved(c);
  const question = places[c.place].tasks[c.number];
  const advance = done
    ? `<button class="pressResult" data-tool="confirm">${t('Odovzdať', 'Submit')} · ${t(...question[2 + craftAnswer(c)])} →</button>`
    : `<div class="workKeys">${buttons}</div>`;
  return `<div class="workArt"><svg viewBox="0 0 700 245" aria-hidden="true">${scenes[c.kind](c)}</svg></div>
  <div class="workTools">
    <div class="workToolsBar"><span>${t('Úloha', 'Task')} ${c.number + 1} / 2</span>
      <button data-tool="reset">↺ ${t('Odznova', 'Reset')}</button>
      ${done ? '' : `<button data-tool="hint" aria-expanded="${hint}">? ${t('Pomôcka', 'Hint')}</button>`}
    </div>
    <h2 tabindex="-1">${title}</h2><p>${done ? result : subtitle}</p>
    ${advance}
    <div class="benchNote${c.retry ? ' retry' : ''}">${done ? t('Po odovzdaní sa mestský čas posunie o 15 minút, najviac do 14:30.', 'Submitting advances the clock by 15 minutes, up to 14:30.') : (status ?? t('Môžeš skúšať bez časového limitu.', 'Take your time and try again.'))}</div>
    ${hint && !done ? `<p class="benchHint">${tip}</p>` : ''}
  </div>`;
}

const taskKey = (id, w) => [id, w?.place, w?.start, w?.done].join('/');
export const hasBench = (w) => Boolean(newCraft(w));
export function workshop(id, w) {
  const next = taskKey(id, w);
  if (!current || key !== next) {
    key = next;
    current = newCraft(w);
    hint = false;
  }
  if (!current) return '';
  return `<section class="bench" data-bench="${current.kind}" aria-label="${t('Pracovný stôl', 'Activity table')}" style="--job:${places[current.place].color}"><div class="benchView">${board(current)}</div><span class="srOnly benchStatus" role="status"></span></section>`;
}
export function clearBench() {
  key = current = null;
  hint = false;
}
export async function playTool(button, id, w, submit, sound) {
  if (!button || !current || taskKey(id, w) !== key || !hasBench(w)) return;
  const action = button.dataset.tool;
  if (action === 'confirm') {
    const n = craftAnswer(current);
    if (n !== null) await submit(n);
    return;
  }
  if (action === 'reset') {
    current = newCraft(w);
    hint = false;
  } else if (action === 'hint') hint = !hint;
  else {
    const next = useTool(current, Number(action));
    if (next === current) return;
    current = next;
  }
  const done = craftSolved(current);
  sound(done ? 'stamp' : current.retry ? 'paper' : 'tool');
  const el = one('.benchView');
  el.innerHTML = board(current);
  const target =
    one('[data-tool="confirm"]') ??
    one(`[data-tool="${action}"]:enabled`) ??
    one('.workKeys button:enabled') ??
    one('.benchView h2');
  target?.focus({ preventScroll: true });
  const message =
    done || ['check', 'source', 'balance'].includes(current.kind)
      ? one('.workTools p').textContent + '. '
      : '';
  one('.benchStatus').textContent = message + (one('.benchHint') ?? one('.benchNote')).textContent;
}

#!/usr/bin/env node
// Original plates for Star Atlas. Run with Node 24 and sharp installed. No network or input art.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const out = path.resolve(process.argv[2] || 'public/celestial');
let state = 11297;
function rnd() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
}
const range = (min, max) => min + (max - min) * rnd();
const pick = (a) => a[Math.floor(rnd() * a.length)];
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const p = (d, f = 'none', s = '', w = 1, opt = '') =>
  '<path d="' +
  d +
  '" fill="' +
  f +
  '" ' +
  (s ? 'stroke="' + s + '" stroke-width="' + w + '"' : '') +
  ' ' +
  opt +
  '/>';
const l = (x, y, x2, y2, f, w = 1, opt = '') =>
  p('M' + x + ' ' + y + 'L' + x2 + ' ' + y2, 'none', f, w, opt);
const c = (x, y, r, f, s = '', w = 1) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  f +
  '" ' +
  (s ? 'stroke="' + s + '" stroke-width="' + w + '"' : '') +
  '/>';
const b = (x, y, w, h, f) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>';
const g = (x, y, content, opt = '') =>
  '<g transform="translate(' + x + ' ' + y + ')" ' + opt + '>' + content + '</g>';
const dim = (opacity, content) => '<g opacity="' + opacity + '">' + content + '</g>';
const grad = (id, stops, radial = false) =>
  '<' +
  (radial ? 'radialGradient' : 'linearGradient') +
  ' id="' +
  id +
  '" ' +
  (radial ? '' : 'x2="0" y2="1"') +
  '>' +
  stops
    .map(
      ([o, f, a = 1]) => '<stop offset="' + o + '%" stop-color="' + f + '" stop-opacity="' + a + '"/>',
    )
    .join('') +
  '</' +
  (radial ? 'radialGradient' : 'linearGradient') +
  '>';
const ink = '#091c33',
  deep = '#041125',
  bay = '#125168',
  ice = '#b9f4e3',
  foil = '#f5c376',
  lamp = '#fff2b5',
  tile = '#c25a3b',
  edge = '#85a9a1';
const etched =
  '<pattern id="cut" x="0" y="0" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 7L7 0M6 8L8 6" stroke="#ffe0a2" stroke-opacity=".16" stroke-width=".76"/></pattern>';
const defs =
  etched +
  grad('sky', [
    [0, '#051022'],
    [26, '#112947'],
    [55, '#1b5369'],
    [71, '#97717b'],
    [79, '#eba374'],
    [93, '#ffd891'],
    [100, '#d7ad77'],
  ]) +
  grad(
    'haze',
    [
      [0, '#ffe697'],
      [22, '#ffb770', 0.75],
      [74, '#ee6d65', 0.2],
      [100, '#ed5f50', 0],
    ],
    true,
  ) +
  grad(
    'light',
    [
      [0, '#fffcd6'],
      [10, '#ffea99', 0.95],
      [20, '#ffc056', 0.6],
      [52, '#ff8b38', 0.21],
      [100, '#ec563c', 0],
    ],
    true,
  ) +
  grad('sea', [
    [0, '#81a498'],
    [4, '#327489'],
    [15, '#14536a'],
    [33, '#0e354e'],
    [70, '#0a1e35'],
    [100, '#030d1a'],
  ]) +
  grad(
    'lagoon',
    [
      [0, '#3fceb0', 0.8],
      [21, '#2ea097', 0.76],
      [50, '#157c89', 0.55],
      [100, '#0d566a', 0],
    ],
    true,
  );
function star(x, y, r, f = foil) {
  return g(
    x,
    y,
    p(
      'M0 ' +
        -r +
        ' L' +
        r * 0.18 +
        ' ' +
        -r * 0.22 +
        ' L' +
        r * 0.75 +
        ' 0 L' +
        r * 0.18 +
        ' ' +
        r * 0.22 +
        ' L0 ' +
        r +
        ' L' +
        -r * 0.18 +
        ' ' +
        r * 0.22 +
        ' L' +
        -r * 0.75 +
        ' 0 L' +
        -r * 0.18 +
        ' ' +
        -r * 0.22 +
        'Z',
      f,
    ),
  );
}
function bird(x, y, s, fill) {
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    s +
    ')">' +
    p('M-16 -5 Q-8 -8 0 0 Q7 -11 17 -8 Q5 -5 0 3 Q-7 -4 -16 -5', fill) +
    '</g>'
  );
}
function almanac(w, h, mobile) {
  const y0 = mobile ? 357 : 451;
  const ox = mobile ? 520 : 1070,
    oy = mobile ? 300 : 469;
  const sky = b(0, 0, w, y0 + 1, 'url(#sky)') + c(ox, oy, mobile ? 382 : 602, 'url(#haze)');
  const night = seq(mobile ? 230 : 530, () => {
    let x = range(3, w - 3),
      y = range(0, y0 * 0.68),
      r = rnd();
    return r > 0.95
      ? star(x, y, range(2, 7), lamp)
      : dim(range(0.35, 0.95), c(x, y, r * 1.35 + 0.3, pick([ice, '#fffad3', foil])));
  });
  const graticule = dim(
    0.42,
    seq(
      3,
      (i) =>
        '<ellipse cx="' +
        ox +
        '" cy="' +
        oy +
        '" rx="' +
        w * (0.56 + 0.07 * i) +
        '" ry="' +
        y0 * (0.76 + 0.06 * i) +
        '" fill="none" stroke="' +
        foil +
        '" stroke-width="' +
        (i === 1 ? 1.1 : 0.6) +
        '"/>',
    ) +
      seq(69, (i) => {
        const a = Math.PI + ((i + 1) * Math.PI) / 70;
        const x = ox + Math.cos(a) * w * 0.63,
          y = oy + Math.sin(a) * y0 * 0.82;
        const thick = i % 6 === 4;
        return l(
          x,
          y,
          x + Math.cos(a) * (thick ? 9 : 4),
          y + Math.sin(a) * (thick ? 15 : 7),
          foil,
          thick ? 1.3 : 0.85,
        );
      }),
  );
  const sun =
    c(ox, oy - 77, 62, lamp) +
    seq(3, (i) => c(ox, oy - 77, 67 + i * 16, 'none', lamp, i === 0 ? 1.8 : 1)) +
    dim(
      0.42,
      seq(
        100,
        (i) =>
          '<g transform="translate(' +
          ox +
          ' ' +
          (oy - 77) +
          ') rotate(' +
          i * 3.6 +
          ')">' +
          l(0, -69, 0, -(i % 5 === 0 ? 152 : i % 2 ? 108 : 87), lamp, i % 5 === 0 ? 1.35 : 0.65) +
          '</g>',
      ),
    );
  const cloud = seq(mobile ? 12 : 22, () => {
    const x = range(-70, w),
      y = range(y0 * 0.43, y0 * 0.93),
      z = range(0.5, 1.7);
    return (
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      z +
      ')" opacity="' +
      range(0.25, 0.68) +
      '">' +
      p(
        'M-172 6L-70 2Q-53 -6 -37 -5Q-11 -20 11 -7Q37 -7 46 -1L143 5L20 6L157 10L-32 9L-84 6Z',
        pick(['#e99180', '#dfa78c', '#fcd097', '#fbbe90']),
      ) +
      l(-151, 11, 101, 11, lamp, 1) +
      l(-112, 14, 66, 14, foil, 0.7) +
      '</g>'
    );
  });
  const ranges = seq(4, (j) => {
    let d = 'M-10 ' + y0,
      feed = '',
      ridge = '',
      end = 0;
    for (let x = -10; x <= w + 45; x += 18) {
      const y =
        y0 -
        Math.max(
          0,
          Math.sin(x * 0.022 + j * 6.7) * 17 +
            Math.sin(x * 0.016 + j * 3) * 11 +
            range(3, 27) +
            41 -
            j * 15 +
            Math.pow(Math.abs(x - w * 0.5) / w, 2) * 250,
        );
      d += ' L' + x + ' ' + y;
      ridge += ' L' + x + ' ' + y;
      if (rnd() > 0.52)
        feed += p(
          'M' + x + ' ' + y + 'l' + range(5, 12) + ' ' + (y0 - y) + 'h' + range(12, 17) + 'Z',
          j > 1 ? '#96c6b5' : '#ffd593',
        );
      end = x;
    }
    return (
      p(d + ' L' + end + ' ' + y0 + 'Z', ['#ab7370', '#895b68', '#465774', '#214962'][j]) +
      dim(0.25, feed) +
      dim(0.55, p('M-10 ' + y0 + ridge, 'none', j > 1 ? edge : foil, 1))
    );
  });
  const sea =
    b(0, y0, w, h - y0, 'url(#sea)') +
    seq(mobile ? 1250 : 2080, () => {
      const t = rnd(),
        x = range(-66, w),
        y = y0 + Math.pow(t, 1.65) * (h - y0),
        dx = range(6, 87) * (t + 0.48),
        reflection = Math.abs(x - ox) < range(12, 190) * (0.8 + t);
      return dim(
        range(0.09, 0.62) * (1 - t * 0.58),
        p(
          'M' + x + ' ' + y + 'l' + dx * 0.28 + ' -1.5l' + dx * 0.19 + ' 1l' + dx * 0.53 + ' .5Z',
          reflection
            ? pick([foil, lamp, '#ff985e'])
            : pick([ice, edge, '#60c2c0', '#a4f9ff', '#000b20']),
        ),
      );
    });
  return (
    sky +
    night +
    graticule +
    sun +
    cloud +
    ranges +
    sea +
    seq(11, (i) =>
      bird(
        ox + (mobile ? -94 : -252) + i * range(8, 21),
        y0 - 127 + Math.sin(i * 0.47) * 31 + range(-15, 14),
        range(0.28, 0.64),
        ink,
      ),
    )
  );
}
function pine(x, y, height, light = false) {
  let d = 'M-1 0L-1 -16';
  for (let i = 0; i < 6; i++)
    d += ' L' + (-17 + i * 1.9) + ' ' + (-14 - i * 13) + ' l' + (10 - i) + ' -7';
  d += ' L0 -100';
  for (let i = 5; i >= 0; i--)
    d += ' L' + (6 - i * 0.6) + ' ' + (-22 - i * 13) + ' L' + (15 - i * 1.8) + ' ' + (-12 - i * 13);
  const tip = seq(6, (i) => l(-17 + i * 1.9, -14 - i * 13, -1, -27 - i * 13, light ? foil : edge, 1.4));
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    height / 100 +
    ')">' +
    p(d + ' L1 -16L1 0Z', light ? '#16444c' : '#071e32') +
    tip +
    l(0, -95, 0, -12, bay, 1.5) +
    '</g>'
  );
}
function banner(x, y, len, flip = false) {
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    (flip ? -1 : 1) +
    ' 1)">' +
    l(0, 0, 0, -len, foil, 1.7) +
    c(0, -len, 2.1, foil) +
    p(
      'M1 ' + (4 - len) + 'q8 -5 16 0q11 6 25 0l-10 7l7 5q-14 3 -24 -2q-6 -4 -14 -1Z',
      '#d54830',
      foil,
      1.1,
    ) +
    '</g>'
  );
}
function roof(x, y, w, h, style = 0) {
  const d =
    style === 0
      ? 'M' + -w / 2 + ' 0 L0 ' + -h + 'L' + w / 2 + ' 0Z'
      : style === 1
        ? 'M' + -w / 2 + ' 0Q-14 -7 0 ' + -h + ' Q12 -6 ' + w / 2 + ' 0Z'
        : 'M' + -w / 2 + ' 0L' + -w * 0.26 + ' ' + -h + 'H' + w * 0.21 + 'L' + w / 2 + ' 0Z';
  return g(
    x,
    y,
    p(d, style === 1 ? '#167d88' : tile, ink, 2) +
      p(d, 'url(#cut)') +
      p(
        'M0 ' + (-h + 0.5) + 'L' + w * 0.5 + ' 0H' + w * 0.14 + 'Z',
        style === 1 ? '#0c3951' : '#722e36',
      ) +
      l(-w * 0.5, 0, style === 2 ? -w * 0.26 : 0, -h, foil, 2) +
      l(-w * 0.48, 0, w * 0.5, 0, ink, 3.8) +
      l(-w * 0.48, 1, w * 0.15, 1, foil, 1.5),
  );
}
function lancet(x, y, w, h, col = lamp) {
  const d =
    'M0 0 V' +
    (-h + w * 0.5) +
    'Q0 ' +
    -h +
    ' ' +
    w * 0.5 +
    ' ' +
    (-h - 1) +
    'Q' +
    w +
    ' ' +
    -h +
    ' ' +
    w +
    ' ' +
    (-h + w * 0.5) +
    'V0Z';
  return g(
    x,
    y,
    p(d, col, ink, 2.2) +
      l(w * 0.5, 0.1, w * 0.5, -h, ink, 1) +
      l(0, -h * 0.43, w, -h * 0.43, ink, 1) +
      l(-1, 0.8, w + 1, 0.8, foil, 1),
  );
}
function house(x, y, w, h, s = 0) {
  const n = Math.max(Math.floor(w / 11), 1),
    span = (w * 0.7) / n;
  return g(
    x,
    y,
    b(-w / 2, -h, w, h, ink) +
      b(-w / 2 + 1, -h, w * 0.66, h - 1, pick(['#eac58c', '#e59d66', '#d0cbac', '#c3ceaa'])) +
      b(w * 0.16, -h, w * 0.32, h - 1, pick(['#604357', '#204762', '#885957'])) +
      b(-w / 2, -h, w, h, 'url(#cut)') +
      seq(n, (i) => lancet(-w * 0.47 + i * span, -h * 0.29, 4.7, h * 0.4, rnd() > 0.3 ? lamp : ink)) +
      l(w * 0.25, -h * 0.56, w * 0.25, -h * 0.3, foil, 2) +
      b(w * 0.29, -h - 10, 4, 13, '#67424a') +
      roof(0, -h, w + 6, s === 1 ? w * 0.96 : w * 0.46, s),
  );
}
function village(x, y, w) {
  return g(
    x,
    y,
    seq(3, (j) =>
      seq(5, (i) =>
        house(
          (w * (i - 2)) / 4 + range(-8, 6),
          -25 + j * 15 + range(-5, 5),
          range(20, 40),
          range(19, 31),
          pick([0, 2, 2]),
        ),
      ),
    ),
  );
}
function pier(x, y, count, span, h) {
  return g(
    x,
    y,
    b(-1, -h - 5, count * span + 3, 6, ink) +
      l(-1, -h - 4, count * span + 2, -h - 4, foil, 2) +
      seq(count, (i) =>
        g(
          i * span,
          0,
          p(
            'M0 0V' +
              -h +
              'H' +
              span +
              'V0H' +
              (span - 5) +
              'Q' +
              (span - 5) +
              ' ' +
              (-h + 5) +
              ' ' +
              span * 0.5 +
              ' ' +
              (-h + 5) +
              'Q5 ' +
              (-h + 5) +
              ' 5 0Z',
            '#61434c',
            ink,
            2,
          ) +
            p('M0 0V' + (-h - 2) + 'H' + (span - 4) + 'Q4 ' + (-h + 3) + ' 4 0Z', '#bb7550') +
            b(4, -h, span - 8, 5, 'url(#cut)') +
            b(-2, -h - 12, 5, 14, ink) +
            c(0.4, -h - 13, 2.4, lamp) +
            l(-1, -h - 10, span - 1, -h - 10, ink, 1.6) +
            l(1, -h - 5, 1, -1, foil, 1.6),
        ),
      ),
  );
}
function face(x, y, w, h, clock = false) {
  return g(
    x,
    y,
    b(-w * 0.5, -h, w, h, ink) +
      b(1 - w * 0.5, -h, w * 0.65, h, '#e6b16e') +
      b(w * 0.15, -h, w * 0.33, h, '#924b3b') +
      b(1 - w * 0.5, -h, w * 0.95, h, 'url(#cut)') +
      l(-w * 0.5 + 2, -h, -w * 0.5 + 2, 0, lamp, 3) +
      l(w * 0.09, -h, w * 0.09, 0, foil, 2) +
      l(w * 0.5 - 5, -h, w * 0.5 - 5, 0, ink, 1.7) +
      seq(3, (i) =>
        g(
          0,
          -h * 0.13 - i * h * 0.32,
          b(-w * 0.55, -5, w * 1.1, 4, ink) +
            b(-w * 0.55, -4, w * 0.66, 1.2, lamp) +
            lancet(-w * 0.3, -7, 7, h * 0.17) +
            lancet(w * 0.25, -9, 4, h * 0.13),
        ),
      ) +
      b(-w * 0.56, -h, w * 1.12, 5, ink) +
      (clock
        ? g(
            -w * 0.03,
            -h * 0.72,
            c(0, 0, 26, ink, foil, 2.4) +
              c(0, 0, 21, '#163749', foil, 1.4) +
              c(0, 0, 17, lamp) +
              seq(
                12,
                (i) => '<g transform="rotate(' + i * 30 + ')">' + l(0, -16, 0, -12, ink, 1.8) + '</g>',
              ) +
              l(0, 0, -10, -6, deep, 3) +
              l(0, 0, 12, -8, deep, 2.5) +
              c(0, 0, 2.7, tile),
          )
        : ''),
  );
}
function port() {
  return (
    pier(246, 350, 7, 37, 44) +
    g(
      137,
      282,
      village(0, 0, 95) +
        face(16, -11, 28, 95) +
        roof(16, -106, 42, 49, 1) +
        banner(16, -154, 22) +
        lancet(-23, 2, 16, 30, ink),
    ) +
    g(
      289,
      269,
      house(26, 3, 118, 63, 2) +
        face(-28, 0, 33, 81) +
        roof(-28, -81, 48, 35, 0) +
        p('M-3 -70V-82Q0 -115 34 -124Q65 -112 69 -82V-70Z', '#2e8581', deep, 3) +
        p('M33 -124Q60 -102 51 -68H68Q75 -109 33 -124', '#0e4257') +
        seq(4, (i) =>
          p('M34 -124Q' + (-17 + 30 * i) + ' -104 ' + (i * 22 - 1) + ' -70', 'none', foil, 1.75),
        ) +
        b(-7, -76, 84, 6, ink) +
        b(-5, -75, 80, 2, foil) +
        b(27, -142, 12, 17, foil) +
        roof(33, -138, 22, 17, 1) +
        star(33, -160, 12, lamp) +
        banner(-28, -115, 43, true),
    ) +
    g(369, 307, house(20, -3, 58, 33, 0) + house(57, 1, 36, 51, 2) + house(89, 1, 32, 28, 0)) +
    g(
      229,
      274,
      house(-10, 0, 55, 47, 2) + house(-24, 17, 51, 46, 0) + b(-2, 13, 39, 7, ink) + banner(-1, 13, 31),
    )
  );
}
function tower() {
  return (
    pier(153, 304, 8, 42, 86) +
    g(
      302,
      220,
      house(-80, 2, 63, 49, 2) +
        house(81, 2, 70, 43, 0) +
        face(-59, -12, 34, 72) +
        roof(-59, -84, 48, 54, 1) +
        face(49, -8, 34, 69) +
        roof(49, -77, 48, 45, 1) +
        face(-7, 1, 63, 131, true) +
        b(-48, -142, 82, 10, deep) +
        b(-46, -141, 74, 2, lamp) +
        b(-32, -170, 50, 27, '#c67452') +
        seq(3, (i) => lancet(-29 + i * 16, -145, 12, 21)) +
        roof(-7, -169, 80, 53, 1) +
        banner(-7, -220, 27) +
        p('M-37 0V-22Q-7 -61 24 -22V0Z', '#e7b66f', ink, 2) +
        p('M-26 0V-19 Q-6 -48 14 -19V0Z', ink) +
        star(-6, -18, 11, foil),
    ) +
    village(119, 288, 91) +
    village(452, 291, 81)
  );
}
function beacon() {
  return (
    g(
      321,
      242,
      p('M-33 0Q-18 -62 -20 -121H20Q19 -62 35 0Z', '#efcf94', ink, 3) +
        p('M9 -120Q10 -42 12 0H33Q18 -49 20 -120Z', '#92404a') +
        p('M-29 -22L22 -72L21 -96L-23 -50Z', '#d6462e', ink, 1.4) +
        l(-21, -98, -27, -3, lamp, 2) +
        seq(3, (i) => lancet(-9, -16 - i * 39, 7, 14)) +
        b(-33, -136, 66, 8, deep) +
        b(-30, -129, 60, 4, foil) +
        b(-23, -168, 46, 33, ink) +
        b(-19, -165, 38, 28, lamp) +
        seq(5, (i) => l(-19 + i * 9.5, -166, -19 + i * 9.5, -136, ink, 1.8)) +
        roof(0, -166, 68, 31, 1) +
        banner(0, -195, 31, true) +
        seq(11, (i) => l(-33 + i * 6.6, -146, -33 + i * 6.6, -134, deep, 1.4)) +
        l(-33, -146, 33, -146, ink, 2) +
        l(-32, -144, 32, -144, foil, 1.5) +
        c(0, -152, 63, 'url(#light)'),
    ) +
    pier(117, 345, 5, 39, 42) +
    village(193, 307, 85) +
    village(386, 255, 65) +
    house(293, 250, 57, 38, 0)
  );
}
function cliff(x, y, w, bottom) {
  const h = bottom - y;
  let rock = '';
  for (let i = 0; i < 34; i++) {
    const t = i / 33,
      z = h * (0.57 + Math.pow(Math.sin(Math.PI * t), 0.55) * 0.34) + range(-10, 6);
    const rx = (t - 0.5) * w * 1.05;
    rock += g(
      rx,
      0,
      p(
        'M-8 0L-6 ' + (12 - z) + 'L4 ' + -z + ' L15 ' + (5 - z) + 'L28 0Z',
        pick([ink, ink, bay, '#084058', '#18566a', '#112440']),
        ink,
        1,
      ) +
        p('M-8 0L-6 ' + (12 - z) + 'L4 ' + -z + 'L-3 -18Z', pick([edge, '#b57665', '#5f8592', bay])) +
        l(9, 8 - z, 17, -6, deep, 1),
    );
  }
  const ledge = seq(50, (i) => {
    const dx = (i / 49 - 0.5) * w,
      dy = -h * (0.62 + Math.sin((i / 49) * Math.PI) * 0.34) + range(-9, 6);
    return (
      c(dx, dy, range(5, 12), pick(['#325349', '#216059', '#103c43', '#092f3b'])) +
      p('M' + dx + ' ' + dy + ' l-6 2l-4 -1l8 -3Z', pick([foil, '#b23028', '#9a984f']))
    );
  });
  return g(x, bottom, rock + ledge);
}
function cutter(x, y, scale, flip) {
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    (flip ? -scale : scale) +
    ' ' +
    scale +
    ')">' +
    p('M-29 -11L31 -9L21 1L-14 3Z', ink, foil, 1.3) +
    p('M-22 -8L24 -6L14 -2L-10 -1Z', tile) +
    l(0, -8, 0, -66, ink, 2) +
    banner(0, -55, 13) +
    p('M2 -58Q15 -43 25 -15L2 -13Z', lamp, ink, 1.1) +
    p('M5 -46L15 -19H4Z', foil) +
    p('M-2 -46Q-30 -36 -22 -12L-2 -13Z', '#ee6228', ink, 1.6) +
    p('M-2 -46Q-20 -36 -15 -15H-2Z', foil) +
    l(-5, -52, -28, -12, ink, 1) +
    '<path d="M-19 6h43m-53 4h39m-20 4h25" stroke="' +
    ice +
    '" stroke-width="1.7"/></g>'
  );
}
function mechanicalWheel(x, y) {
  return g(
    x,
    y,
    c(0, 0, 45, deep, '#91402a', 2) +
      c(0, 0, 42, '#124358', foil, 1.8) +
      c(0, 0, 32, '#112934', '#c87041', 5) +
      seq(
        12,
        (i) =>
          '<g transform="rotate(' +
          30 * i +
          ')">' +
          l(0, -6, 0, -40, '#ee9446', 3) +
          b(-6, -46, 13, 9, ink) +
          b(-5, -44, 11, 5, foil) +
          '</g>',
      ) +
      c(0, 0, 9, ink, foil, 1.8) +
      star(0, 0, 7, lamp),
  );
}
function crane(x, y) {
  return g(
    x,
    y,
    b(-6, -85, 11, 90, deep) +
      b(-5, -85, 3, 87, foil) +
      l(0, -81, -68, -29, ink, 7) +
      l(0, -84, -68, -32, foil, 1.7) +
      l(-62, -33, 34, -91, ink, 4) +
      l(34, -91, 2, -27, deep, 5) +
      l(-62, -32, -62, 0, lamp, 1.5) +
      b(-70, 0, 17, 14, tile) +
      l(-68, 2, -55, 13, foil, 1.7) +
      l(-55, 2, -68, 13, foil, 1.7) +
      c(0, -84, 6, deep, foil, 1.2),
  );
}
function island(which) {
  const pools = seq(
    6,
    (i) =>
      '<ellipse cx="300" cy="342" rx="' +
      (278 - i * 23) +
      '" ry="' +
      (35 - i * 3.2) +
      '" fill="none" stroke="' +
      (i % 2 === 0 ? ice : edge) +
      '" stroke-opacity="' +
      (i % 2 === 0 ? 0.85 : 0.44) +
      '" stroke-width="' +
      (i % 2 === 0 ? 2 : 1) +
      '" stroke-dasharray="48 12 6 22 38 3"/>',
  );
  let body = '';
  if (which === 0) {
    body =
      cliff(148, 264, 180, 339) +
      cliff(255, 230, 202, 340) +
      cliff(447, 281, 142, 344) +
      seq(29, (i) => pine(73 + i * 15, 294 + range(0, 21), range(49, 117))) +
      port() +
      crane(125, 302) +
      cliff(170, 304, 189, 350) +
      cliff(296, 304, 52, 350);
  } else if (which === 1) {
    body =
      cliff(129, 241, 129, 343) +
      cliff(444, 266, 138, 344) +
      cliff(309, 198, 168, 315) +
      seq(31, (i) => pine(57 + i * 16, i < 10 || i > 22 ? 279 : 239, range(34, 112))) +
      tower() +
      cliff(116, 292, 109, 348) +
      cliff(461, 282, 111, 354) +
      cliff(305, 279, 145, 346) +
      seq(3, (i) =>
        p('M' + (264 + i * 11) + ' 247q-23 45 12 97 l8 0q-35 -52 -12 -97Z', '#6fbcc1', ice, 1.3),
      ) +
      mechanicalWheel(215, 286) +
      seq(23, (i) => c(256 + i * 2.85, 342 + range(-4, 8), range(2, 7), pick([ice, edge, '#43929b'])));
  } else {
    body =
      cliff(167, 284, 138, 348) +
      cliff(344, 219, 196, 352) +
      cliff(422, 244, 154, 347) +
      seq(22, (i) =>
        pine(i < 10 ? 112 + i * 17 : 266 + i * 11, 319 - (i >= 10 ? 42 : 0), range(21, 83)),
      ) +
      beacon()
        .replaceAll('#d54830', '#48ae9c')
        .replaceAll('#c25a3b', '#218999')
        .replaceAll('#722e36', '#06465e') +
      cliff(329, 281, 158, 355) +
      cliff(462, 286, 127, 341) +
      seq(8, (i) => pine(395 + i * 14, 305 + range(-23, 9), range(32, 92), true));
  }
  const ripples = seq(300, () => {
    const y = range(339, 414),
      x = range(80, 515);
    const emp = (Math.abs(314 - x) < 63 && which === 2) || (Math.abs(278 - x) < 38 && which === 0);
    return dim(
      (range(0.4, 1) * (414 - y)) / 78,
      l(
        x,
        y,
        x + range(3, 28),
        y,
        pick(emp ? [foil, lamp, tile] : [ink, ink, edge, bay, deep, ice]),
        range(0.8, 2),
      ),
    );
  });
  const boats = [
    cutter(417, 370, 0.95, false) + cutter(64, 354, 0.6, true),
    cutter(356, 378, 0.7, true),
    cutter(124, 354, 1.1, false) + cutter(226, 383, 0.66, true),
  ];
  return (
    '<g transform="translate(0 ' +
    (which === 1 ? 35 : 11) +
    ')"><ellipse cx="300" cy="343" rx="300" ry="78" fill="url(#lagoon)"/>' +
    pools +
    body +
    ripples +
    boats[which] +
    seq(4, (i) =>
      bird(111 + 30 * i + which * 120, 117 + i * 18 + range(-18, 10), range(0.4, 0.8), ink),
    ) +
    '</g>'
  );
}
async function plate(stem, w, h, picture, scale, q) {
  const source =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w * scale +
    '" height="' +
    h * scale +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '"><defs>' +
    defs +
    '</defs>' +
    picture +
    '</svg>';
  const { data, info } = await sharp(Buffer.from(source), { limitInputPixels: 80e6 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const grain = (rnd() + rnd() - 1) * (stem.startsWith('sky') ? 8 : 16);
    for (let j = 0; j < 3; j++) data[i + j] = Math.min(255, Math.max(0, data[i + j] + grain));
  }
  const meta = await sharp(data, { raw: info })
    .webp({ quality: q - 5, alphaQuality: 95, effort: 5 })
    .toFile(path.join(out, stem + '.webp'));
  console.log(stem, meta.width, meta.height, meta.size);
}
async function print() {
  await fs.mkdir(out, { recursive: true });
  await plate('sky', 2160, 1064, almanac(2160, 1064, false), 1, 90);
  await plate('sky-narrow', 800, 1480, almanac(800, 1480, true), 1, 90);
  for (let i = 0; i < 3; i++) await plate(['harbour', 'clock', 'tower'][i], 600, 440, island(i), 2, 90);
}
print().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

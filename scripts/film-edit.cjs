// The films are edited from full-screen recordings. The opening frames are gameplay.
// Usage and asset provenance are in docs/FILMS.md. No network access is needed.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { spawnSync, spawn } = require('node:child_process');
const { once } = require('node:events');
const { createCanvas, Path2D, GlobalFonts } = require('@napi-rs/canvas');
const input = path.resolve(process.env.REEL_INPUT || path.join(__dirname, '../public'));
const { encode } = require(path.join(input, 'play/minitrnava-lab/uqr.js'));
const [edition, folder, sound, step = 'export'] = process.argv.slice(2);
const studio = edition === 'studio';
assert.ok(['studio', 'portfolio'].includes(edition));
assert.ok(['proof', 'export', 'encode'].includes(step));
const dest = path.resolve(folder),
  rate = 30,
  width = 1280,
  height = 800;
const ff = process.env.FFMPEG || 'ffmpeg';
const seconds = studio ? 48 : 60;
const plan = {
  studio: [
    [0, 'Copperwake', 'Unreal Engine 5.9   /   C++', '#ffbd6b', [['copperwake-whale', 2.4, 6]]],
    [6, 'Tideglass', 'Unity 6   /   C#', '#77e8cf', [['tideglass', 6.5, 6]]],
    [
      12,
      'Vetrisko',
      'Unity 6   /   UI Toolkit',
      '#ffc481',
      [
        ['vetrisko', 2.85, 2],
        ['vetrisko', 29.32, 4],
      ],
    ],
    [18, 'Snowline 47', 'Godot 4.7   /   GDScript', '#99d4ff', [['snowline-dawn', 17.2, 6]]],
    [24, 'Šachta', 'Unreal Engine 5.9   /   C++', '#ffad72', [['sachta', 4.26, 6]]],
    [30, 'Priehrada', 'Godot 4.7   /   GDScript', '#fd8f71', [['priehrada-night', 18.26, 6]]],
    [36, 'Bellwood', 'Canvas 2D   /   TypeScript', '#ffd78a', [['bellwood', 14.4, 4]]],
    [40, 'Solstice Drift', 'Three.js   /   WebGL', '#ff9fc6', [['solstice-drift', 18.87, 4.5]]],
  ],
  portfolio: [
    [0, 'Amber Circuit', 'Three.js   /   WebGL', '#fbd676', [['amber-circuit', 1.25, 6]]],
    [
      6,
      'Atlas Forge',
      'Canvas 2D   /   .NET 11',
      '#6fede5',
      [
        ['atlas-forge', 0.54, 4],
        ['atlas-forge', 11.24, 2],
      ],
    ],
    [12, 'Hviezdny atlas', 'SVG   /   React', '#efca88', [['numerion', 28.79, 6]]],
    [18, 'Trnky', 'miniTrnava   /   DEMO', '#bbd58c', [['Trnky', 22.96, 6]]],
    [24, 'Šachta', 'Unreal Engine 5.9   /   C++', '#ffad72', [['sachta', 8.18, 6]]],
    [
      30,
      'Montio',
      'HTTP API   /   DEMO',
      '#a8e580',
      [
        ['montio-workflow', 4.18, 2],
        ['montio-workflow', 12, 2],
        ['montio-workflow', 20.45, 2],
      ],
    ],
    [
      36,
      'Výjazd',
      'Python   /   SQLite   /   D1',
      '#ffbc78',
      [
        ['vyjazd', 1.15, 4],
        ['vyjazd', 6, 2],
      ],
    ],
    [42, 'Réžia', 'Go   /   SQLite   /   D1', '#d6f570', [['rezia', 4.95, 6]]],
    [48, 'Skyweave', 'Three.js   /   WebGL', '#9deaef', [['skyweave', 7.9, 4]]],
    [52, 'Copperwake', 'Unreal Engine 5.9   /   C++', '#ffbd6b', [['copperwake-whale', 9.17, 4]]],
  ],
}[edition];
const url = 'https://ivan-beneda.vezen.chatgpt.site/' + (studio ? 'studio/' : '');
const logo = fs.readFileSync(path.join(input, 'favicon.svg'), 'utf8');
const mark = [...logo.matchAll(/<path fill="([^"]*)" d="([^"]*)"/g)].map(([, color, d]) => [
  color,
  new Path2D(d),
]);
assert.equal(mark.length, 2);
const qr = encode(url, { border: 4, ecc: 'M' }).data;
function font(stem, name) {
  for (const lang of ['latin', 'latin-ext']) {
    const relative = stem.replace('%', lang) + '.woff2';
    assert.ok(GlobalFonts.registerFromPath(path.join(input, 'fonts', relative), name), relative);
  }
}
font('ibm-plex-mono-%-400-normal', 'Plex');
font('manrope-%-wght-normal', 'Display');
const navy = '#0c1523',
  warm = '#ffb765',
  white = '#fffbec';
function line(ctx, txt, x, y, size, fill = white, type = 'Plex', align = 'left') {
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.font = (type === 'Plex' ? '400 ' : '800 ') + size + 'px ' + type;
  ctx.fillText(txt, x, y);
  return ctx.measureText(txt).width;
}
function brand(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (const [color, p] of mark) {
    ctx.fillStyle = color;
    ctx.fill(p);
  }
  ctx.restore();
}
const round = (n) => String(n).padStart(2, '0');
const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => 1 - (1 - clamp(t)) ** 3;
const frames = (t) => Math.round(t * rate);
const footage = plan.flatMap((a) => a[4]);
const end = footage.reduce((n, [, , s]) => n + frames(s), 0);
let duration = 0;
for (const row of plan) {
  assert.equal(duration, frames(row[0]));
  for (const part of row[4]) duration += frames(part[2]);
}
assert.ok(seconds - end / rate >= 3);
const strip = createCanvas(width, 80),
  card = createCanvas(width, height);
function title(i) {
  const g = strip.getContext('2d'),
    t = i / rate;
  const k = plan.findLastIndex(([beg]) => beg <= t);
  const [beg, name, engine, color] = plan[k];
  const next = plan[k + 1]?.[0] ?? end / rate;
  const shift = 14 * (1 - ease((t - beg) / 0.32));
  g.fillStyle = navy;
  g.fillRect(0, 0, width, 80);
  g.fillStyle = '#2c3a4a';
  g.fillRect(0, 0, width, 3);
  g.fillStyle = color;
  g.fillRect(0, 0, Math.round(width * clamp((t - beg) / (next - beg))), 3);
  brand(g, 36, 23, 1.22);
  line(g, round(k + 1), 110, 51, 25, color);
  line(g, '/' + round(plan.length), 143, 51, 25, '#9babbf');
  const x = 222 + shift;
  const w = line(g, name, x, 54, 37, white, 'Display');
  g.fillStyle = '#5b6878';
  g.fillRect(26 + x + w, 28, 2, 28);
  const ew = line(g, engine, x + w + 51, 51, 23, color);
  assert.ok(x + w + 51 + ew < 1000, name);
  line(g, 'AI-assisted', 1241, 50, 21, '#c7d2df', 'Plex', 'right');
  return strip;
}
// An original parallax woodcut. Distant ridge lines, trees and the funicular are
// drawn independently from the games. This scene appears only after the last cut.
const tau = Math.PI * 2;
function random(seed) {
  let x = seed;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
function poly(g, colour, points) {
  g.fillStyle = colour;
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x, y);
  g.closePath();
  g.fill();
}
function forest(g, x, y, h, c, seed) {
  const rand = random(seed);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y - h);
  for (let d = 0; d < 2; d++) {
    const side = d === 0 ? 1 : -1;
    for (let k = 0; k < 8; k++) {
      const j = d === 0 ? k : 7 - k,
        r = (0.014 + 0.021 * j) * h * (0.76 + rand() * 0.45);
      const v = y - h + h * (0.15 + 0.112 * j);
      if (d === 0) {
        g.lineTo(x + side * r, v);
        g.lineTo(x + side * 0.43 * r, v - h * 0.027);
      } else {
        g.lineTo(x + side * 0.43 * r, v - h * 0.027);
        g.lineTo(x + side * r, v);
      }
    }
    g.lineTo(x + side * h * 0.019, y + h * 0.06);
  }
  g.closePath();
  g.fill();
}
function mountains(layer, ridge, colour, lit, h) {
  const stage = createCanvas(1480, 800),
    g = stage.getContext('2d');
  const rand = random(layer * 201 + 131);
  const edge = [];
  for (let i = 1; i < ridge.length; i++) {
    const [a, y] = ridge[i - 1],
      [b, v] = ridge[i],
      d = b - a;
    let shift = 0;
    for (let x = a; x < b; x += 3) {
      shift = shift * 0.71 + rand() * 7 - 3.5;
      const u = (x - a) / d;
      edge.push([
        x,
        Math.round(y + (v - y) * u + Math.sin(Math.PI * u) * (shift + 4 * Math.sin(x / 11))),
      ]);
    }
  }
  poly(g, colour, [[0, 800], ...edge, [1480, 800]]);
  if (lit) {
    for (let i = 1; i < ridge.length - 1; i++) {
      const [x, y] = ridge[i],
        [left, v] = ridge[i - 1],
        [right, w] = ridge[i + 1];
      if (v < y || w < y) continue;
      const direction = x < 792 ? 1 : -1;
      const length = direction > 0 ? right - x : x - left;
      const near = edge.filter(
        ([a]) => (a - x) * direction >= 0 && (a - x) * direction < length * 0.92,
      );
      if (direction < 0) near.reverse();
      const m = near.length;
      if (m < 4) continue;
      const shade = [...near];
      const sign = direction < 0 ? -1 : 1;
      for (let j = m - 1; j >= 0; j--) {
        const [a, b] = near[j],
          f = j / (m - 1);
        const depth = Math.sin(Math.PI * f) * Math.min(1, length * 0.018);
        const chips = 0.37 + 0.63 * Math.cos(f * 13.7 + 1.6) ** 2;
        shade.push([
          a - sign * depth * (2 + rand() * 6),
          b + depth * (5 + chips * 37 + rand() * 14),
        ]);
      }
      poly(g, lit, shade);
      for (let j = 1; j < m - 1; j++) {
        const [a, b] = near[j],
          n = rand(),
          distance = Math.min(1, length * 0.012);
        const lean = sign * (6 + rand() * 14);
        if (n < 0.55)
          poly(g, colour, [
            [a, b + 3 + rand() * 10],
            [a - lean, b + 23 * distance],
            [a - lean * 0.7, b + 52 * distance],
          ]);
        else if (n > 0.7)
          poly(g, lit, [
            [a, b + 11],
            [a + sign * 3, b + 16],
            [a - lean * 0.8, b + 51 * distance],
          ]);
      }
    }
  }
  if (h)
    for (let i = 0; i < edge.length; i++) {
      const [x, y] = edge[i],
        factor = rand();
      if (factor < 0.67)
        forest(
          g,
          x,
          y + 2,
          h * (0.12 + factor) * (0.8 + 0.55 * Math.sin(x * 0.021 + 3)),
          colour,
          713 + i * 7,
        );
    }
  return stage;
}
const ridges = [
  mountains(
    0,
    [
      [0, 619],
      [116, 552],
      [210, 589],
      [412, 513],
      [459, 557],
      [536, 525],
      [640, 581],
      [690, 557],
      [764, 609],
      [888, 507],
      [934, 539],
      [1000, 488],
      [1080, 554],
      [1114, 541],
      [1230, 590],
      [1358, 500],
      [1480, 540],
    ],
    '#b06666',
    '#f8ac7c',
    0,
  ),
  mountains(
    1,
    [
      [0, 553],
      [81, 502],
      [285, 631],
      [365, 592],
      [523, 655],
      [603, 599],
      [756, 684],
      [857, 640],
      [967, 553],
      [1030, 583],
      [1134, 563],
      [1219, 620],
      [1311, 572],
      [1480, 615],
    ],
    '#624562',
    '#cf7866',
    0,
  ),
  mountains(
    2,
    [
      [0, 670],
      [264, 676],
      [389, 711],
      [485, 678],
      [625, 696],
      [943, 630],
      [1014, 641],
      [1242, 578],
      [1340, 612],
      [1480, 550],
    ],
    '#393555',
    null,
    23,
  ),
  mountains(
    3,
    [
      [0, 584],
      [138, 629],
      [323, 649],
      [473, 708],
      [754, 742],
      [964, 698],
      [1104, 671],
      [1270, 692],
      [1480, 612],
    ],
    '#22233f',
    null,
    49,
  ),
  mountains(
    4,
    [
      [0, 660],
      [291, 741],
      [438, 773],
      [690, 794],
      [890, 754],
      [1075, 728],
      [1236, 703],
      [1480, 577],
    ],
    '#101729',
    null,
    91,
  ),
];
function closing(i) {
  const g = card.getContext('2d'),
    t = i / rate,
    z = i / (frames(seconds) - end);
  const randomStar = random(4401),
    sky = g.createLinearGradient(0, 0, 0, 720);
  for (const [v, c] of [
    [0, '#061426'],
    [0.32, '#132742'],
    [0.56, '#384567'],
    [0.695, '#c76d62'],
    [0.78, '#ffc586'],
    [1, '#ec795e'],
  ])
    sky.addColorStop(v, c);
  g.fillStyle = sky;
  g.fillRect(0, 0, 1280, 800);
  for (let j = 0; j < 320; j++) {
    const x = randomStar() * 1280,
      y = randomStar() * 461;
    const p = randomStar();
    if (x > 65 && x < 800 && y > 178 && y < 433) continue;
    g.globalAlpha = (0.16 + 0.42 * p) * (0.85 + 0.15 * Math.sin(j + t * 2));
    circle(g, x + 0.45 * z, y, p * 1.35 + 0.35, '#ffd9a1');
  }
  g.globalAlpha = 1;
  const sunX = 725,
    sunY = 551;
  const halo = g.createRadialGradient(sunX, sunY, 25, sunX, sunY, 210);
  halo.addColorStop(0, '#ffd68488');
  halo.addColorStop(1, '#ffb07100');
  g.fillStyle = halo;
  g.fillRect(465, 338, 525, 410);
  circle(g, sunX, sunY + 4 * z, 44, '#ffe19f');
  for (const [k, layer] of ridges.entries()) {
    g.drawImage(layer, -68 - z * [4, 9, 16, 24, 44][k], 0);
    if (k === 2) {
      const cable = '#171d38';
      g.strokeStyle = cable;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-2, 530);
      g.quadraticCurveTo(557, 778, 1283, 492);
      g.stroke();
      for (let j = 0; j < 2; j++) {
        const u = 0.29 + j * 0.106 - z * 0.044;
        const x = -2 + 1118 * u + 167 * u * u,
          y = 530 + 496 * u - 534 * u * u;
        g.fillStyle = cable;
        g.fillRect(x - 2, y, 4, 19);
        poly(g, cable, [
          [x - 12, y + 15],
          [x + 12, y + 15],
          [x + 15, y + 20],
          [x + 15, y + 36],
          [x - 15, y + 36],
          [x - 15, y + 20],
        ]);
        g.fillStyle = '#ffbe77';
        for (let k = -1; k <= 1; k++) g.fillRect(x - 3 + k * 8, y + 20, 6, 9);
      }
    }
  }
  const shown = ease(t / 0.45);
  const drift = 16 * (1 - shown);
  g.globalAlpha = 0.6 + 0.4 * shown;
  brand(g, 89, 108 + drift, 2.1);
  line(g, 'Ivan Beneda', 82, 291 + drift, 106, white, 'Display');
  line(g, url.replace(/^https:\/\//, '').replace(/\/$/, ''), 90, 371 + drift, 31, '#ffce90');
  line(g, 'github.com/Ivan-Beneda', 90, 420 + drift, 27, '#f3ede9');
  g.globalAlpha = 1;
  const m = 8,
    side = m * qr.length,
    x = 1192 - side,
    y = 84 + (328 - side) / 2;
  g.fillStyle = '#ffffff';
  g.fillRect(x, y, side, side);
  for (let j = 0; j < qr.length; j++)
    for (let k = 0; k < qr.length; k++)
      if (qr[j][k]) {
        g.fillStyle = navy;
        g.fillRect(x + k * m, y + j * m, m, m);
      }
  g.shadowColor = '#080c22';
  g.shadowBlur = 5;
  g.shadowOffsetY = 1.5;
  line(
    g,
    studio ? 'STUDIO' : 'PORTFOLIO',
    x + side / 2,
    y + side + 34,
    22,
    '#fff2dc',
    'Plex',
    'center',
  );
  g.shadowBlur = 0;
  g.shadowColor = 'transparent';
  g.shadowOffsetY = 0;
  return card;
}
function put(name, data) {
  const full = path.join(dest, name);
  fs.writeFileSync(full, data, { flag: 'wx' });
  assert.ok(fs.readFileSync(full).equals(data));
}
function proof() {
  for (const [at] of plan)
    put('strip-' + round(at) + '.png', title(frames(at + 0.75)).toBuffer('image/png'));
  put('end.png', closing(32).toBuffer('image/png'));
}

const base = ['-nostdin', '-hide_banner', '-v', 'error', '-xerror', '-n'];
const lossless = [
  '-an',
  '-map_metadata',
  '-1',
  '-c:v',
  'libx264',
  '-threads',
  '3',
  '-preset',
  'ultrafast',
  '-qp',
  '0',
  '-pix_fmt',
  'yuv420p',
];
const file = (name) => path.join(dest, name);
function call(args) {
  const result = spawnSync(ff, [...base, ...args], {
    windowsHide: true,
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, 'FFmpeg could not finish this pass');
}
async function art(name, h, count, draw) {
  const child = spawn(
    ff,
    [
      ...base,
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      width + 'x' + h,
      '-r',
      '30',
      '-i',
      'pipe:0',
      ...lossless,
      file(name),
    ],
    { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
  );
  const code = once(child, 'close');
  for (let i = 0; i < count; i++) {
    // The drawing surface is reused on the next frame.
    const pixels = Buffer.from(draw(i).data());
    assert.equal(pixels.length, width * h * 4);
    if (!child.stdin.write(pixels)) await once(child.stdin, 'drain');
  }
  child.stdin.end();
  assert.equal((await code)[0], 0);
}
function master() {
  const args = [],
    filters = [],
    parts = [];
  const folders = [process.env.REEL_APPS, input].filter(Boolean);
  for (const [i, [name, offset, duration]] of footage.entries()) {
    const source = folders.map((d) => path.join(d, name + '.mp4')).find((p) => fs.existsSync(p));
    assert.ok(source, 'Missing recording ' + name);
    args.push('-threads', '2', '-ss', String(offset), '-t', String(duration + 0.11), '-i', source);
    filters.push(
      '[' +
        i +
        ':v]fps=30,scale=1280:720:force_original_aspect_ratio=decrease:flags=lanczos,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x0c1523,setsar=1,format=yuv420p,tpad=stop_mode=clone:stop=3,trim=end_frame=' +
        frames(duration) +
        ',settb=expr=1/30,setpts=N[p' +
        i +
        ']',
    );
    parts.push('[p' + i + ']');
  }
  const i = footage.length;
  function layer(j, n, tag) {
    args.push('-i', file(n));
    filters.push('[' + j + ':v]setsar=1,settb=expr=1/30,setpts=N[' + tag + ']');
  }
  layer(i, 'labels.mkv', 'labels');
  layer(i + 1, 'card.mkv', 'outro');
  filters.push(parts.join('') + 'concat=n=' + i + ':v=1:a=0,settb=expr=1/30,setpts=N[shots]');
  filters.push(
    '[shots][labels]vstack=shortest=0,trim=end_frame=' + end + ',settb=expr=1/30,setpts=N[film]',
  );
  filters.push('[film][outro]concat=n=2:v=1:a=0,settb=expr=1/30,setpts=N[cut]');
  call([
    ...args,
    '-filter_complex_threads',
    '3',
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[cut]',
    '-r',
    '30',
    ...lossless,
    file('cut.mkv'),
  ]);
  verify('cut.mkv', seconds, width, height, false);
}
function verify(n, duration, w, h, audio) {
  const check = spawnSync(
    ff,
    [
      '-nostdin',
      '-hide_banner',
      '-xerror',
      '-i',
      file(n),
      '-progress',
      'pipe:1',
      '-map',
      '0',
      '-f',
      'null',
      '-',
    ],
    { windowsHide: true, encoding: 'utf8', maxBuffer: 4000000 },
  );
  assert.equal(check.status, 0);
  const total = Number([...check.stdout.matchAll(/^frame=(\d+)/gm)].at(-1)?.[1]);
  assert.equal(total, frames(duration), n);
  assert.ok(check.stderr.includes(w + 'x' + h));
  assert.equal(check.stderr.includes('Audio: aac'), audio);
  console.log('Verified', n, fs.statSync(file(n)).size, 'bytes,', total, 'frames');
}
function compress(n, w, h, video, audio) {
  const log = file('bits-' + w);
  if (fs.existsSync(log + '-0.log') || fs.existsSync(file(n)))
    throw Error('Use an empty render directory.');
  const picture = ['-i', file('cut.mkv')];
  const soundBed = ['-i', path.resolve(sound)];
  const codec = [
    '-map',
    '0:v:0',
    '-map_metadata',
    '-1',
    '-vf',
    'scale=' + w + ':' + h + ':flags=lanczos,setsar=1',
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-pix_fmt',
    'yuv420p',
    '-b:v',
    video + 'k',
    '-preset',
    'slow',
    '-threads',
    '5',
    '-g',
    '75',
    '-force_key_frames',
    [...plan.map((a) => a[0]), end / rate].join(','),
    '-passlogfile',
    log,
    '-t',
    String(seconds),
  ];
  call([...picture, ...codec, '-pass', '1', '-an', '-f', 'null', '-']);
  call([
    ...picture,
    ...soundBed,
    ...codec,
    '-pass',
    '2',
    '-map',
    '1:a:0',
    '-af',
    'atrim=duration=' +
      seconds +
      ',asetpts=PTS-STARTPTS,volume=1.8dB,afade=t=in:st=0:d=0.015,afade=t=out:st=' +
      (studio ? '47.03:d=0.94' : '59.68:d=0.3'),
    '-ac',
    '2',
    '-ar',
    '48000',
    '-c:a',
    'aac',
    '-b:a',
    audio + 'k',
    '-metadata',
    'title=Ivan Beneda · ' + (studio ? 'Games' : 'Portfolio'),
    '-movflags',
    '+faststart',
    file(n),
  ]);
  verify(n, seconds, w, h, true);
}
(async () => {
  fs.mkdirSync(dest, { recursive: true });
  if (step === 'proof') {
    proof();
    return;
  }
  assert.ok(fs.statSync(sound).isFile());
  if (step === 'export') {
    if (fs.readdirSync(dest).length) throw Error('Choose a fresh output directory.');
    await art('labels.mkv', 80, end, title);
    await art('card.mkv', height, frames(seconds) - end, closing);
    master();
  } else verify('cut.mkv', seconds, width, height, false);
  if (studio) {
    compress('ivan-beneda-games.mp4', 1280, 800, 1800, 144);
    compress('compact.mp4', 960, 600, 635, 96);
  } else compress('showreel.mp4', 1280, 800, 1290, 144);
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});

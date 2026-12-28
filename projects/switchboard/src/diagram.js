import { PARTS, job, leds, powered, probe } from './logic.mjs';
import { keys } from './labels.js';

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const round = (v) => Math.round(v * 10) / 10;
const svg = 'http://www.w3.org/2000/svg';
const series = (n, cb) => Array.from({ length: n }, (_, i) => cb(i)).join('');
const box = (x, y, w, h, fill = '#14373a', stroke = 'currentColor') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`;
const words = (s, x, y, sz = 15, ink = '#dcf3e7') =>
  `<text x="${x}" y="${y}" font-size="${sz}" fill="${ink}">${s}</text>`;
const wire = (d, valid, col = '#e9cf89') =>
  `<path d="${d}" fill="none" stroke="${valid ? col : '#ff9c6e'}" stroke-width="3" ${valid ? '' : 'stroke-dasharray="6 4"'}/>`;
const ring = (x, y, r, stroke, fill = 'none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" fill="${fill}"/>`;
function fan(x, y, r, spin, back = false) {
  return `<g transform="translate(${x} ${y})">${ring(0, 0, r, '#b3d3bd', '#0b2228')}
   <g class="${spin ? 'spin' : ''}">${series(8, (i) => `<path d="M0 -3Q${r * 0.16} ${-r * 0.63} 0 ${-r * 0.92}L${r * 0.42} ${-r * 0.81}Q${r * 0.68} ${-r * 0.32} 0 -3" fill="${back ? '#dca571' : '#7bafa6'}" transform="rotate(${i * 45})"/>`)}</g>
    ${ring(0, 0, r * 0.28, '#b3d3bd', '#0c3636')}${ring(0, 0, r * 0.11, '#e7d08d', '#e7d08d')}</g>`;
}
export function schematic(s, ui) {
  const q = s.hw,
    spin = powered(s) && ui.motion,
    mY = q.m2 === 'A' ? 176 : 322;
  const component = (key, parts) =>
    `<g data-pick="${key}" class="sheetPart${ui.focus === key ? ' selected' : ''}">${parts}</g>`;
  const memory = (i) =>
    `<g transform="translate(${222 + i * 21} ${q.ram === 'open' ? -11 : 0})">${box(0, 41, 16, 112, '#213d36')}${series(6, (j) => box(3, 47 + j * 17, 10, 12, '#64978f'))}</g>`;
  const led = leds(s);
  return `<svg xmlns="${svg}" aria-hidden="true" viewBox="0 0 640 380">
  <defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">${box(0.5, 0.5, 11, 11, 'none', '#214044')}</pattern></defs>
  ${box(0, 0, 640, 380, 'url(#grid)', 'none')}
  ${box(40, 18, 367, 344, '#143338')}
  ${series(18, (i) => `<path d="M55 ${80 + i * 8}h30l${70 - i} 70h160l52 -52h25" fill="none" stroke="#326059"/>`)}
  ${series(5, (i) => box(21, 62 + i * 45, 39, 36))}
  ${component('eps', box(80, 29, 100, 21) + wire('M130 29V0', q.eps) + words('1 EPS ' + (q.eps ? '12V' : '—'), 88, 45))}
  ${component('ram', series(4, (i) => box(222 + i * 21, 41, 16, 112, '#091c20')) + memory(1) + (q.ram === 'single' ? '' : memory(3)) + words('2 RAM', 225, 28))}
  ${component('cooler', box(82, 60, 101, 99) + fan(132, 109, 44, spin) + words('6 FAN', 174, 150, 13) + wire('M172 89H208V37', q.fan === 'cpu'))}
  ${series(
    4,
    (i) =>
      ring(
        389,
        42 + i * 20,
        6,
        '#a2bba9',
        { pass: '#b1f5a1', fail: '#ff734b', test: '#ffdf9a' }[led[i]] || '#162321',
      ) + words(['CPU', 'DRAM', 'VGA', 'BOOT'][i], 322, 46 + i * 20, 13),
  )}
  ${component(
    'm2',
    box(82, 176, 160, 29) +
      box(82, 322, 160, 29) +
      box(82, mY, 160, 29, '#644826', '#efcb82') +
      words('4 M.2 ' + (job(s).drive === 'sata' ? 'SATA' : 'NVMe'), 91, mY + 20, 17) +
      words('A', 65, 196) +
      words('B', 65, 343),
  )}
  ${component(
    'gpu',
    box(57, 217, 243, 92, '#122c30') +
      fan(105, 263, 38, spin) +
      fan(188, 263, 38, spin) +
      words('3 GPU', 237, 256) +
      wire('M260 217V180H361V121', q.gpu) +
      words('XR', 239, 279, 20, '#efcb82'),
  )}
  ${component('air', box(440, 24, 142, 146) + fan(511, 81, 49, spin, q.air === 'in') + words('7 AIR ' + (q.air === 'in' ? 'IN' : 'OUT'), 462, 154, 17) + wire('M440 100H416V138H381', true))}
  ${component(
    'sata',
    box(463, 210, 113, 141, '#25443e') +
      box(470, 217, 100, 60, '#d7e2c9') +
      words('5 SATA', 479, 242, 19, '#19292a') +
      words('1 TB', 481, 265, 14, '#19292a') +
      series(8, (i) => box(477 + i * 11, 293, 2 + (i % 4), 29, '#b8c2ac', 'none')) +
      box(376, 206, 24, 32) +
      box(376, 266, 24, 32) +
      wire(`M463 232H426V${q.sata === 2 ? 281 : 223}H401`, q.sata !== 0, '#ee765b') +
      words('1', 357, 229) +
      words('2', 357, 288) +
      wire('M576 265H641', q.power) +
      words('DC', 590, 249),
  )}
  </svg>`;
}

// Leader labels occupy the edge of the work surface. Picking never requires
// a precise hit on a connector: every label has a matching full-size key.
export function leaders(map, width, height, rays, active, s) {
  const side = [[], []],
    left = width < 530 ? 5 : 14;
  for (const [k, [x, y]] of Object.entries(map)) {
    if (x < -15 || y < -15 || x > width + 15 || y > height + 15) continue;
    side[x < width * 0.48 ? 0 : 1].push({ k, x, y });
  }
  const [ok] = probe(s, active),
    color = ok ? '#94ffba' : '#ff9b67';
  const route = (rays[active] || [])
    .map((pts) => {
      const coords = pts.map(([x, y]) => round(x) + ',' + round(y)).join(' ');
      const [start, end] = [pts[0], pts.at(-1)];
      return `<polyline points="${coords}" fill="none" stroke="#0a2226" stroke-width="5"/>
   <polyline class="${ok && powered(s) ? 'flow' : ''}" points="${coords}" fill="none" stroke="${color}" stroke-width="2.3" stroke-dasharray="${ok ? '9 2' : '3 6'}"/>
   ${ring(...start, 4, color, '#193030')}${ring(...end, 4, color, '#193030')}`;
    })
    .join('');
  const top = width < 600 ? 48 : 53,
    bot = height - 50,
    tags = [];
  for (let s = 0; s < 2; s++) {
    const list = side[s].sort((a, b) => a.y - b.y);
    const gap = Math.min(41, (bot - top) / Math.max(1, list.length - 1));
    let prev = top - gap;
    list.forEach(({ k, x, y }, i) => {
      const labelY = clamp(y, prev + gap, bot - (list.length - i - 1) * gap);
      prev = labelY;
      const code = keys[PARTS.indexOf(k)],
        accent = k === active ? '#a0f4bd' : '#f9cd80';
      const labelX = s ? width - left - 60 : left,
        end = s ? labelX : labelX + 60;
      const bend = end + (s ? -1 : 1) * Math.min(18, Math.abs(end - x) * 0.43);
      const p = `M${round(x)} ${round(y)}L${bend} ${round(labelY)}H${end}`;
      tags.push(`<path d="${p}" stroke="#0a191a" stroke-width="3.7" fill="none"/><path d="${p}" stroke="${accent}" stroke-width="1.5" fill="none"/>
      ${ring(x, y, k === active ? 10 : 4.7, accent, '#142527')}${ring(x, y, 1.1, accent, accent)}
      <g data-pick="${k}">${box(labelX, labelY - 13, 60, 26, '#112427', accent)}${words(PARTS.indexOf(k) + 1 + ' ' + code, labelX + 8, labelY + 4.4, 13.4, accent)}</g>`);
    });
  }
  return `<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 ${width} ${height}">${route}${tags.join('')}</svg>`;
}

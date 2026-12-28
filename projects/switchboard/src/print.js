// Runtime, deterministic silk screen. Coordinates are physical millimetres.
// No imported images, logos, fonts, normal maps or environment maps.
import { CanvasTexture, SRGBColorSpace, LinearFilter } from 'three';

export function draw(w, h, scale, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / w, canvas.height / h);
  paint(ctx);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  t.magFilter = LinearFilter;
  return t;
}
function sequence(start) {
  let n = start;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function dust(c, seed, count, w, h, opacity = 0.19) {
  const rand = sequence(seed);
  c.save();
  c.globalAlpha = opacity;
  for (let i = 0; i < count; i++) {
    c.fillStyle = rand() < 0.48 ? '#060f12' : '#fff3d4';
    c.fillRect(rand() * w, rand() * h, 0.14 + rand() * 0.28, 0.14 + rand() * 0.28);
  }
  c.restore();
}
function block(c, col, x, y, w, h) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function letter(
  c,
  message,
  size,
  x,
  y,
  color = '#e7e5d4',
  weight = '600',
  family = 'Consolas,monospace',
) {
  c.font = `${weight} ${size}px ${family}`;
  c.fillStyle = color;
  c.fillText(message, x, y);
}
function serial(c, seed, x, y, width, height, ink = '#181f21') {
  const rand = sequence(seed);
  for (let i = 0; i < width - 0.5;) {
    const n = rand() > 0.42 ? 0.31 : 0.63;
    block(c, ink, x + i, y, n, height);
    i += n + (rand() > 0.52 ? 0.23 : 0.53);
  }
}
function line(c, col, w, points) {
  c.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
function pin(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = '#748960';
  c.fill();
  c.beginPath();
  c.arc(x, y, r * 0.58, 0, Math.PI * 2);
  c.fillStyle = '#0a1f22';
  c.fill();
}
export function laminate() {
  return draw(244, 244, 6, (c) => {
    const rand = sequence(7);
    const grad = c.createLinearGradient(0, 0, 210, 244);
    grad.addColorStop(0, '#1f4742');
    grad.addColorStop(0.49, '#133b38');
    grad.addColorStop(1, '#193d37');
    block(c, grad, 0, 0, 244, 244);
    // Differential runs fan out from the central packages. Via rings at endpoints.
    const runs = [
      [26, 122, 98, 1, 16],
      [15, 153, 131, 0, 21],
      [127, 67, 84, 1, 10],
      [80, 25, 100, 2, 17],
      [28, 49, 121, 3, 13],
      [95, 218, 87, 1, 21],
      [29, 181, 114, 1, 12],
      [196, 79, 115, 2, 8],
      [154, 198, 62, 0, 11],
      [43, 90, 82, 2, 9],
      [132, 100, 62, 0, 18],
      [109, 144, 63, 0, 10],
      [16, 97, 107, 0, 18],
      [96, 107, 95, 1, 9],
      [196, 134, 54, 1, 11],
      [224, 110, 85, 2, 6],
      [154, 206, 100, 3, 11],
      [71, 199, 89, 3, 8],
    ];
    for (const [x, y, length, turn, n] of runs) {
      c.save();
      c.translate(x, y);
      c.rotate((turn * Math.PI) / 2);
      const bridge = length * 0.36,
        off = length * 0.15;
      for (let i = 0; i < n; i++) {
        const y0 = i * 0.84,
          mid = bridge - i * 0.37,
          end = length - rand() * 12,
          l = rand() * 6;
        const points = [
          [l, y0],
          [mid, y0],
          [mid + off, y0 + off],
          [end, y0 + off],
        ];
        line(c, '#082225', 0.67, points);
        line(c, i % 5 ? '#35615a' : '#41685c', 0.32, points);
        if (i % 2 === 0) {
          pin(c, end, y0 + off, 0.53);
          pin(c, l, y0, 0.47);
        }
      }
      c.restore();
    }
    for (let i = 0; i < 55; i++) {
      const x = rand() * 223 + 6,
        y = rand() * 220 + 6;
      for (let j = 0; j < 4; j++) pin(c, x + j * 1.67, y, 0.4);
    }
    // Solder mask keep-outs and compliance marks for the fictional rig.
    const stencil = '#ccdac3';
    for (const [x, y, w, h] of [
      [48, 117, 91, 25],
      [48, 209, 91, 25],
      [149, 156, 22, 11],
      [156, 141, 12, 5],
      [210, 18, 29, 100],
      [64, 27, 83, 83],
      [165, 6, 40, 139],
      [156, 159, 61, 51],
      [18, 106, 32, 28],
      [19, 173, 25, 44],
      [222, 155, 20, 60],
      [28, 148, 128, 12],
      [32, 201, 125, 10],
    ]) {
      c.strokeStyle = stencil;
      c.lineWidth = 0.25;
      c.strokeRect(x, y, w, h);
      block(c, stencil, x - 1.42, y - 0.14, 3.54, 0.56);
    }
    for (const [x, y, m] of [
      [45, 4, 'EPS 12V'],
      [130, 7, 'CPU_FAN'],
      [194, 6, 'SYS_FAN'],
      [212, 14, 'ATX_P1'],
      [51, 115, 'M2_A   SATA + PCIe'],
      [53, 207, 'M2_B   PCIe'],
      [47, 146, 'PCIEX16'],
      [49, 176, 'PCIEX4'],
      [214, 154, 'SATA_1'],
      [214, 192, 'SATA_2'],
      [156, 151, 'PWR'],
      [34, 224, 'AUDIO'],
      [145, 232, 'USB_2'],
      [79, 232, 'SPI'],
      [7, 162, 'J6'],
      [187, 215, 'CMOS'],
      [26, 166, 'BAT1'],
      [171, 118, 'DRAM'],
      [52, 22, 'VRM'],
      [120, 102, 'S07'],
      [71, 33, 'CPU_0'],
    ])
      letter(c, m, 2.52, x, y, stencil);
    for (let i = 0; i < 4; i++) letter(c, ['A1', 'A2', 'B1', 'B2'][i], 2.42, 168 + i * 9, 148, stencil);
    letter(c, 'SB', 10.6, 149, 201, stencil, '900', 'Arial,sans-serif');
    letter(c, '07 / REV D', 3.3, 149, 205.7, stencil);
    letter(c, 'FICTIVE   4L', 2.52, 10, 238, stencil);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(220 + i * 5.7, 117);
      c.rotate(-Math.PI / 2);
      letter(c, ['CPU', 'DIM', 'VGA', 'BT'][i], 2.4, 0, 0);
      c.restore();
    }
    dust(c, 271, 22000, 244, 244, 0.15);
    return true;
  });
}

export function pad() {
  return draw(620, 520, 3, (c) => {
    const col = c.createRadialGradient(302, 256, 40, 310, 280, 356);
    col.addColorStop(0, '#496061');
    col.addColorStop(0.44, '#364c50');
    col.addColorStop(1, '#1b2c31');
    block(c, col, 0, 0, 620, 520);
    for (let i = 0; i <= 620; i += 10) {
      block(c, i % 50 ? '#acdfd41e' : '#acdfd43b', i, 0, 0.24, 520);
      block(c, i % 50 ? '#acdfd41e' : '#acdfd43b', 0, i, 620, 0.24);
      if (i % 50 === 0)
        for (let y = 0; y < 520; y += 50) {
          block(c, '#b7d0bc72', i - 1.66, y, 3.4, 0.4);
          block(c, '#b7d0bc72', i, y - 1.66, 0.4, 3.4);
        }
    }
    for (let i = 0; i <= 400; i++) {
      if (i % 10 === 0) letter(c, String(i), 2.84, 110 + i, 408, '#a8b5a7a4');
      const h = i % 10 ? (i % 5 ? 2.12 : 3.64) : 5;
      block(c, '#acccbe9e', 110 + i, 400 - h, 0.23, h);
    }
    for (let i = 0; i <= 250; i++) {
      const w = i % 10 ? (i % 5 ? 2.12 : 3.64) : 5;
      block(c, '#acccbe96', 105 - w, 135 + i, w, 0.23);
      if (i % 20 === 0) letter(c, String(250 - i), 2.97, 94, 136 + i, '#acccbe9e');
    }
    for (const [x, y, a] of [
      [110, 132, 1],
      [510, 132, -1],
      [110, 398, 1],
      [510, 398, -1],
    ]) {
      block(c, '#9cc0b6aa', x, y, 9 * a, 0.75);
      block(c, '#9cc0b6aa', x, y, 0.75, y > 250 ? -9 : 9);
    }
    dust(c, 11, 166000, 620, 520, 0.12);
    const rand = sequence(78);
    for (let i = 0; i < 750; i++) {
      const x = rand() * 620,
        y = rand() * 520;
      line(c, rand() > 0.6 ? '#0000001f' : '#e4ece217', 0.28, [
        [x, y],
        [x + rand() * 18 - 8, y + rand() * 21 - 9],
      ]);
    }
    letter(c, 'WORK AREA   /   07', 5.5, 124, 126, '#b1cbc3ad');
    letter(c, 'ESD     10 mm', 4.2, 463, 125, '#b1cbc3ad');
    letter(c, 'D  /  244', 6.9, 200, 438, '#b1cbc36d');
  });
}

export function sticker(kind) {
  if (kind === 'gpu') {
    return draw(77, 14, 10, (c) => {
      block(c, '#263134', 0, 0, 77, 14);
      block(c, '#f29643', 0, 0, 2.55, 14);
      letter(c, 'VECTOR', 8.8, 4, 10.32, '#dddacb', '900', 'Arial,sans-serif');
      letter(c, 'XR  760', 5.8, 48, 9.3, '#f7b466', '700');
    });
  }
  if (kind === 'm2s' || kind === 'm2n') {
    return draw(59, 16, 10, (c) => {
      const sata = kind === 'm2s';
      block(c, sata ? '#c36128' : '#166a6d', 0, 0, 59, 16);
      block(c, '#131d1e', 0, 0, 34, 16);
      letter(c, sata ? 'M.2 SATA' : 'M.2 NVMe', 5.2, 2, 6.3);
      letter(c, '2280  • 512 GB', 2.62, 2, 10.9);
      letter(c, 'S-4267-01', 2.6, 2, 14);
      serial(c, 8, 36, 2, 21, 8.7, '#ede7d4');
      letter(c, 'SB / 07', 2.42, 37, 14);
    });
  }
  if (kind === 'cpu') {
    return draw(31, 28, 12, (c) => {
      block(c, '#bcc2bf', 0, 0, 31, 28);
      letter(c, 'NORTH', 5, 4, 9, '#32383a', '900', 'Arial,sans-serif');
      letter(c, 'R7  / 8-CORE', 2.68, 4, 13, '#505856');
      serial(c, 31, 4, 16, 19, 4);
      letter(c, 'SB-266547-02', 2.11, 4, 23, '#505856');
    });
  }
  return draw(57, 78, 8, (c) => {
    block(c, '#e1ddc8', 0, 0, 57, 78);
    block(c, '#bdb9ac', 0, 23, 57, 1.3);
    block(c, '#172a2c', 0, 0, 57, 23);
    letter(c, 'STORE', 10, 3.5, 15, '#f8f2d9', '900', 'Arial,sans-serif');
    block(c, '#db7440', 43, 0, 14, 23);
    letter(c, '01', 6.7, 46, 15, '#291d18', '900');
    letter(c, '1 TB', 9, 3, 35, '#192827', '900', 'Arial,sans-serif');
    letter(c, 'SATA   III', 3.5, 31, 31, '#192827');
    letter(c, '2.5 in', 3, 31, 35, '#192827');
    serial(c, 241, 4, 39, 48, 8);
    letter(c, 'SS0714  09  4D 24A', 3.3, 4, 52, '#172221');
    serial(c, 15, 4, 55, 34, 4.2);
    letter(c, 'SERVICE   /   SIM 07', 2.76, 4, 64, '#243332');
    letter(c, 'DC +5 V   SAMPLE', 2.58, 4, 68, '#243332');
    for (let j = 0; j < 3; j++) block(c, '#243332', 4 + j * 9, 71, 7, 2);
    block(c, '#f17b32', 45, 69, 12, 9);
  });
}

export function contactShadow(radius, opacity = 0.92) {
  return draw(128, 128, 1, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [t, a] of [
      [0, 1],
      [radius, 0.89],
      [0.84, 0.22],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(3,8,10,' + opacity * a + ')');
    block(c, g, 0, 0, 128, 128);
  });
}

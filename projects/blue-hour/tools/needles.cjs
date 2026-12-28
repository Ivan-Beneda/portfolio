// An ortho rasterizer for a spruce impostor atlas. No downloaded photos.
// Pixel depth is the Z coordinate of individual shoots, needles and snow pads.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { createHash } = require('node:crypto');
const { sin, cos, hypot, floor, max, min, sqrt, PI } = Math;
const target = process.argv[2];
if (!target) throw Error('Use an unused output folder');
const cfg = { w: 550, h: 1110, branch: 788 };
function random(initial) {
  let n = initial >>> 0;
  return () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return (n >>> 0) / 4294967296;
  };
}
function canvas(w, h, ratio = 2) {
  const width = w * ratio,
    height = h * ratio,
    rgba = Buffer.alloc(width * height * 4);
  const depth = new Float32Array(width * height).fill(-1e5);
  const put = (idx, z, col, shade) => {
    if (z < depth[idx]) return;
    depth[idx] = z;
    const offset = idx * 4;
    rgba[offset] = min(255, col[0] * shade);
    rgba[offset + 1] = min(255, col[1] * shade);
    rgba[offset + 2] = min(255, col[2] * shade);
    rgba[offset + 3] = 255;
  };
  function line(a, b, r, color, light, grain = 0.09) {
    const x0 = a[0] * ratio,
      y0 = (h - a[1]) * ratio,
      x1 = b[0] * ratio,
      y1 = (h - b[1]) * ratio;
    const dx = x1 - x0,
      dy = y1 - y0,
      dz = b[2] - a[2];
    const dist = 1 / (dx * dx + dy * dy + 0.0001);
    const radius = max(0.61, ratio * r);
    const minX = max(0, floor(min(x0, x1) - radius)),
      maxX = min(width - 1, floor(max(x0, x1) + radius));
    const minY = max(0, floor(min(y0, y1) - radius)),
      maxY = min(height - 1, floor(max(y0, y1) + radius));
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0,
          py = y - y0,
          t = min(1, max(0, (px * dx + py * dy) * dist));
        const q = ((px - t * dx) ** 2 + (py - t * dy) ** 2) / (radius * radius);
        if (q > 1) continue;
        const shade =
          light *
          (0.99 +
            grain * (((y * 53551 + x * 31547) % 67) / 67 - 0.5) -
            q * 0.14 -
            (0.08 * (py - t * dy)) / radius);
        put(y * width + x, a[2] + t * dz + r * sqrt(1 - q), color, shade);
      }
  }
  function drift(p, rx, ry, angle, light, glint = 0) {
    const cx = p[0] * ratio,
      cy = (h - p[1]) * ratio,
      c = cos(angle),
      s = sin(angle);
    const wx = rx * ratio,
      wy = ry * ratio;
    const ew = 1 + Math.abs(wx * c) + Math.abs(wy * s),
      eh = 1 + Math.abs(wx * s) + Math.abs(wy * c);
    const xl = max(0, floor(cx - ew)),
      xr = min(width - 1, floor(cx + ew));
    const yt = max(0, floor(cy - eh)),
      yb = min(height - 1, floor(cy + eh));
    const col = [225 + glint, 239 + glint * 0.5, 249];
    for (let y = yt; y <= yb; y++)
      for (let x = xl; x <= xr; x++) {
        const a = ((x - cx) * c + (cy - y) * s) / wx,
          b = ((cy - y) * c - (x - cx) * s) / wy;
        const d = 1 - a * a - b * b;
        if (d < 0) continue;
        const z = sqrt(d),
          n = ((y * 3461 + x * 8653) % 243) / 243 - 0.5;
        const shade = light * (0.688 + 0.222 * z + 0.168 * b - 0.078 * a + 0.062 * n);
        put(y * width + x, p[2] + ry * z, col, shade);
      }
  }
  async function finish() {
    return sharp(rgba, { raw: { width, height, channels: 4 } })
      .resize(w, h)
      .png()
      .toBuffer();
  }
  return { line, drift, finish };
}
function tree(index, limb = false) {
  const n = random(8557 + 47477 * index + (limb ? 531 : 0));
  const { w, h } = limb ? { w: cfg.branch, h: cfg.branch * 0.5 } : cfg;
  const { line, drift, finish } = canvas(w, h);
  const green = [39, 60, 54],
    fir = [51, 76, 63],
    twig = [68, 56, 41],
    bark = [75, 62, 54];
  const u = (a, b) => a + (b - a) * n();
  const add = (a, x, y, z) => [a[0] + x, a[1] + y, a[2] + z];
  const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  function branch(point, angle, l, drop, baseLight, width = 1, scale = 1) {
    const c = cos(angle),
      s = sin(angle),
      ea = u(-0.173, 0.173),
      bp = u(0.07, 0.133),
      tw = u(0, 6.28);
    function shoot(t) {
      const offset = ea * t + 0.081 * sin(t * 4.5 + tw) * (1 - t);
      return add(
        point,
        cos(angle + offset) * l * t,
        drop * t - l * bp * sin(t * PI) + 0.028 * l * sin(8 * t + tw),
        sin(angle + offset) * l * t
      );
    }
    const mass = min(1, l / (125 * scale)) ** 0.61 * width,
      side = max(3, l * 0.23);
    const density = u(0.59, 0.955);
    const total = limb ? 36 : floor(max(12, min(27, l / 7)));
    for (let i = 1; i <= total; i++) {
      const perc = i / total,
        a = shoot((i - 1) / total),
        b = shoot(perc),
        f = 1 - perc;
      const light = (0.42 + 0.59 * perc ** 0.68) * baseLight;
      line(a, b, (1 + 3.1 * mass * f) * scale, twig, light * 0.65);
      const leafLength = (0.44 + 0.56 * f) * min(56 * scale, side) * u(0.68, 1.33);
      for (const sign of [-1, 1]) {
        const spread = sign * u(0.53, 1.41),
          rad = angle + spread,
          dx = cos(rad) * leafLength,
          dz = sin(rad) * leafLength;
        const dy = u(-0.67, 0.33) * leafLength + 0.076 * drop;
        const tip = add(b, dx, dy, dz);
        line(b, tip, scale * (0.41 + mass), green, light * 0.88);
        const size = mass * u(0.66, 1.35);
        const hasSnow = n() < density;
        for (let q = 1; q <= 7; q++) {
          const base = mix(b, tip, q / 8),
            sgn = q % 2 ? 1 : -1;
          const shootAngle = rad + sgn * u(0.41, 0.89);
          const length = min(19 * scale, leafLength * 0.59) * u(0.5, 1.41);
          const tip2 = add(
            base,
            cos(shootAngle) * length,
            u(-0.76, 0.33) * length,
            sin(shootAngle) * length
          );
          line(base, tip2, scale * (0.33 + 0.67 * size), fir, light * 0.84);
          for (let k = 0; k < 8; k++) {
            const start = mix(base, tip2, n()),
              ang = shootAngle + u(-1.03, 1.03),
              len = u(2, 7) * scale * size;
            line(
              start,
              add(start, cos(ang) * len, u(-0.68, 0.64) * len, sin(ang) * len),
              0.37 * scale,
              k % 3 ? green : fir,
              light * u(0.7, 1.53)
            );
          }
          if (hasSnow && q <= 5 && n() < 0.88) {
            const z = scale * size;
            const pad = add(base, 0, z * 4, z * 0.12);
            drift(pad, z * u(3.2, 6.8), z * u(2.4, 5.1), -0.2 * c, light * u(0.77, 1.13), u(-3, 6));
          }
        }
        if (hasSnow) {
          const z = scale * size;
          const g = mix(b, tip, 0.34);
          drift(
            add(g, 0, z * 5.7, -z * 0.62),
            z * 8,
            z * u(3.6, 6),
            -0.166 * c,
            light * u(0.83, 1.14)
          );
        }
      }
      if (n() < 0.95) {
        const z = scale * (0.48 + 0.85 * mass);
        drift(add(b, 0, z * 4, 0), z * 8.4, z * 6, -0.15 * c, light * u(0.89, 1.21));
      }
    }
  }
  if (limb) {
    branch(
      [w * 0.064, h * 0.714, 0],
      u(-0.16, 0.16),
      w * 0.792,
      -h * u(0.21, 0.41),
      1.14,
      1.01,
      4.4
    );
  } else {
    const trunk0 = [w / 2, h * 0.02, 0],
      trunk1 = [w * (0.5 + u(-0.05, 0.05)), h * 0.972, 0];
    const base = [0.103, 0.122, 0.121, 0.155][index % 4],
      width = [0.87, 0.771, 0.954, 0.735][index % 4];
    for (let i = 0; i < 60; i++) {
      const p = mix(trunk0, trunk1, i / 60),
        q = mix(trunk0, trunk1, (i + 1) / 60);
      line(p, q, 1.25 + (1 - i / 60) * 10.1, bark, u(0.67, 1.09));
    }
    const rows = 30 + (index % 4);
    for (let i = 0; i < rows; i++) {
      const level = i / rows,
        step = (1 - base) / rows;
      const tier = u(0.852, 1.139);
      const count = floor(u(7, 11) - level * 2);
      for (let j = 0; j < count; j++) {
        if (i < rows - 4 && n() < 0.096) continue;
        const t = base + step * (i + u(-0.4, 0.4)),
          p = mix(trunk0, trunk1, t);
        const a = i * 2.39 + (PI * 2 * j) / count + u(-0.38, 0.38);
        const l = max(13, 206 * width * (1 - level ** 1.25) ** 0.84 * tier * u(0.72, 1.026));
        const light = (0.72 + 0.37 * level) * u(0.84, 1.142) * (1 - 0.088 * cos(a));
        branch(p, a, l, l * u(-0.49, -0.073) + 18 * level, light, 0.57 + 0.48 * sqrt(1 - level));
      }
    }
    for (let i = 0; i < 18; i++)
      branch(add(trunk1, 0, -1.7 * i, 0), i * 2.41, 6 + i * 0.8, 14 - i * 0.4, 1.09, 0.61);
  }
  return finish();
}
const write = async (f, b) => {
  const output = path.join(target, f);
  await fs.writeFile(output, b, { flag: 'wx' });
  assert.deepEqual(await fs.readFile(output), b);
  console.log(f, b.length, createHash('sha256').update(b).digest('hex'));
};
(async () => {
  await fs.mkdir(target, { recursive: true });
  for (const limbs of [false, true]) {
    const w = limbs ? cfg.branch : cfg.w,
      h = limbs ? cfg.branch * 0.5 : cfg.h;
    const sprites = [];
    for (let k = 0; k < 4; k++)
      sprites.push({ input: await tree(k, limbs), left: (k % 2) * w, top: floor(k / 2) * h });
    const data = await sharp({
      create: { width: w * 2, height: h * 2, channels: 4, background: '#00000000' },
    })
      .composite(sprites)
      .webp({ quality: 90, alphaQuality: 89, effort: 5, smartSubsample: true })
      .toBuffer();
    await write(limbs ? 'limbs.webp' : 'spruce.webp', data);
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

// Periodic physical surface maps. All channels encode data, not sRGB colour.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { createHash } = require('node:crypto');
const { min, max, sqrt, cos, sin, exp, abs, floor, hypot, PI } = Math;
const target = process.argv[2];
if (!target) throw Error('Use an unused output folder');
const clamp = (x, a = 0, b = 1) => max(a, min(x, b));
function random(a, b, k = 0) {
  let h = (Math.imul(a, 1597) + Math.imul(b, 34213) + Math.imul(k, 993377)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
function lattice(x, y, n, m = n, seed = 5) {
  const px = (x - floor(x)) * n,
    py = (y - floor(y)) * m;
  const a = floor(px),
    b = floor(py),
    c = (a + 1) % n,
    d = (b + 1) % m;
  const u = ease(px - a),
    v = ease(py - b);
  return mix(
    mix(random(a, b, seed), random(c, b, seed), u),
    mix(random(a, d, seed), random(c, d, seed), u),
    v
  );
}
function octaves(x, y, n = 4, m = n, steps = 6, seed = 1, decay = 0.5) {
  let t = 0,
    amp = 0.5,
    sum = 0;
  for (let i = 0; i < steps; i++) {
    t += amp * lattice(x, y, n, m, i * 1993 + seed);
    sum += amp;
    amp *= decay;
    n *= 2;
    m *= 2;
  }
  return t / sum;
}
const fraction = (x) => x - floor(x);
const knots = Array.from({ length: 8 }, (_, i) => [
  random(i, 100),
  random(i, 300),
  0.017 + random(i, 500) * 0.027,
]);
function wood(u, v) {
  let a = u,
    b = v;
  const flow = 0.024 * (lattice(u, v, 6, 2) - 0.5) + 0.016 * (lattice(u, v, 12, 4, 4) - 0.5);
  a += flow;
  let dark = 0;
  for (const [x, y, r] of knots) {
    const dx = fraction(u - x + 0.5) - 0.5;
    if (abs(dx) > r * 3) continue;
    const dy = (fraction(v - y + 0.5) - 0.5) * 2.1,
      d2 = (dx * dx + dy * dy) / (r * r);
    a += dx * exp(-d2 * 0.44) * 1.61;
    b += dy * exp(-d2 * 0.413) * 0.2;
    dark += 0.14 * exp(-d2 * 0.55) + 0.23 * exp(-d2 * 5.4) + 0.158 * exp(-abs(d2 - 0.64) * 6);
  }
  const rings = fraction(a * 34 + octaves(a, b, 14, 2, 4, 23) * 1.61);
  const fibre = octaves(a + 0.003 * sin(4 * PI * b), b, 193, 12, 3, 643, 0.66);
  const cracks = max(0, (lattice(a, b, 293, 18, 1876) - 0.71) * 3.31) ** 1.39;
  const ring = exp(-19 * min(rings, 1 - rings));
  const streaks = octaves(a, b, 33, 3, 4, 21) - 0.5;
  return clamp(
    0.622 + streaks * 0.54 + (fibre - 0.5) * 0.49 - ring * 0.136 - dark - cracks * 0.338
  );
}
function granite(x, y) {
  const u = x + 0.17 * (octaves(x, y, 5, 7, 5, 718) - 0.5);
  const v = y + 0.128 * (octaves(x, y, 4, 4, 5, 264) - 0.5);
  const strata = octaves(u + v, v, 5, 23, 5, 3, 0.6);
  const grain = octaves(u, v, 51, 53, 4, 94, 0.66);
  const fissures = abs(octaves(u, v, 6, 6, 5, 4) - 0.61);
  return clamp(
    0.499 +
      0.878 * (strata - 0.5) +
      0.46 * (grain - 0.5) +
      0.291 * (octaves(u, v, 8, 7, 4) - 0.5) -
      0.244 * exp(-fissures * 91) +
      0.251 * exp(-abs(fissures - 0.057) * 121)
  );
}
function powder(u, v) {
  const a = u + 0.065 * (lattice(u, v, 3, 4) - 0.5);
  const b = v + 0.094 * (lattice(u, v, 4, 2) - 0.5);
  const ripple = abs(octaves(a, b, 5, 13, 5, 73, 0.51) - 0.53);
  const snow = octaves(a, b, 67, 81, 4, 873, 0.67);
  const dust = octaves(u, v, 173, 201, 3, 91, 0.58);
  return clamp(
    0.48 +
      0.26 * (octaves(a, b, 9, 4, 5, 11) - 0.5) +
      0.255 * ripple +
      0.224 * (snow - 0.5) +
      0.189 * (dust - 0.5)
  );
}
function field(size, fn, scale) {
  const base = new Float32Array(size * size),
    pixels = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) base[y * size + x] = fn((x + 0.5) / size, (y + 0.5) / size);
  const at = (x, y) => base[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x,
        p = 3 * i;
      const dx = (at(x - 1, y) - at(x + 1, y)) * scale,
        dy = (at(x, y - 1) - at(x, y + 1)) * scale;
      const length = hypot(dx, dy, 1);
      pixels[p] = base[i] * 255;
      pixels[p + 1] = 127.5 + (127.5 * dx) / length;
      pixels[p + 2] = 127.5 + (127.5 * dy) / length;
    }
  return pixels;
}
function clouds(size) {
  const b = Buffer.alloc(size * size * 3);
  for (let v = 0; v < size; v++)
    for (let u = 0; u < size; u++) {
      const k = (v * size + u) * 3,
        x = u / size,
        y = v / size;
      const f = octaves(x, y, 5, 6, 6, 19, 0.554);
      b[k] = 255 * octaves(x + 0.27 * f, y + 0.21 * f, 6, 7, 6, 51, 0.538);
      b[k + 1] = 255 * f;
      b[k + 2] = 255 * random(u, v, 109);
    }
  return b;
}
async function store(file, size, bytes, quality) {
  const targetName = path.join(target, file + '.webp');
  const encoded = await sharp(bytes, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality, effort: 5, smartSubsample: true })
    .toBuffer();
  await fs.writeFile(targetName, encoded, { flag: 'wx' });
  assert.deepEqual(await fs.readFile(targetName), encoded);
  console.log(file, encoded.length, createHash('sha256').update(encoded).digest('hex'));
}
(async () => {
  await fs.mkdir(target, { recursive: true });
  await store('clouds', 512, clouds(512), 94);
  await store('sprucewood', 1024, field(1024, wood, 1.63), 93);
  await store('granite', 768, field(768, granite, 1.72), 92);
  await store('powder', 768, field(768, powder, 1.68), 92);
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

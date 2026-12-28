// An immutable frame is 16 x 16 palette indices. Cell zero is transparent.
export const empty = '0'.repeat(256);
export const validFrames = (raw: unknown): raw is string[] =>
  Array.isArray(raw) &&
  raw.length > 0 &&
  raw.length <= 8 &&
  raw.every((s) => typeof s === 'string' && /^[0-9a-f]{256}$/.test(s));
export function stroke(src: string, from: number, to: number, color: number, mirror = false) {
  if (
    ![from, to, color].every(Number.isInteger) ||
    from < 0 ||
    to < 0 ||
    from > 255 ||
    to > 255 ||
    color < 0 ||
    color > 15
  )
    return src;
  const buf = src.split('');
  const x0 = from % 16,
    y0 = from >> 4,
    x1 = to % 16,
    y1 = to >> 4;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let step = 0; step <= steps; step++) {
    const k = step / (steps || 1);
    const x = Math.round(x0 + k * (x1 - x0)),
      y = Math.round(y0 + k * (y1 - y0));
    buf[y * 16 + x] = color.toString(16);
    if (mirror) buf[y * 16 + 15 - x] = color.toString(16);
  }
  return buf.join('');
}
export function bucket(src: string, at: number, color: number) {
  const value = color.toString(16),
    old = src[at];
  if (!old || old === value || value.length !== 1) return src;
  const work = [at],
    buf = src.split('');
  while (work.length) {
    const n = work.pop()!;
    if (buf[n] !== old) continue;
    buf[n] = value;
    if (n % 16) work.push(n - 1);
    if (n % 16 !== 15) work.push(n + 1);
    if (n >= 16) work.push(n - 16);
    if (n < 240) work.push(n + 16);
  }
  return buf.join('');
}
export function rotateRight(src: string) {
  return Array.from({ length: 256 }, (_, i) => src[16 * (15 - (i % 16)) + (i >> 4)]).join('');
}
export function flipX(src: string) {
  return Array.from({ length: 256 }, (_, i) => src[(i & 240) + 15 - (i % 16)]).join('');
}
export function toRgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
export function quantize(data: Uint8ClampedArray, colors: string[]) {
  const palette = colors.map(toRgb);
  if (data.length !== 1024) throw Error('Expecting a 16 by 16 frame');
  let output = '';
  for (let i = 0; i < 1024; i += 4) {
    if (data[i + 3] < 128) {
      output += '0';
      continue;
    }
    let best = Infinity,
      index = 1;
    for (let j = 1; j < palette.length; j++) {
      const [r, g, b] = palette[j];
      const distance = (r - data[i]) ** 2 + (g - data[i + 1]) ** 2 + (b - data[i + 2]) ** 2;
      if (distance < best) {
        best = distance;
        index = j;
      }
    }
    output += index.toString(16);
  }
  return output;
}

// APNG uses one zlib stream per frame. Rendering complete source frames keeps
// erased pixels transparent. Older decoders can still read the first IDAT.
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
function checksum(data: number[] | Uint8Array) {
  let crc = -1;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ -1) >>> 0;
}
function block(id: string, payload: number[]) {
  const data = [...id].map((c) => c.charCodeAt(0)).concat(payload);
  return [...u32(payload.length), ...data, ...u32(checksum(data))];
}
export async function animatedPNG(
  frames: string[],
  palette: string[],
  fps: number,
  holds?: number[],
) {
  const durations = holds ?? (Array.isArray(frames) ? frames.map(() => 1) : []);
  if (!validTiming(frames, fps, durations) || palette.length !== 16)
    throw Error('Invalid sequence');
  const rgba = palette.map((s, i) => [...toRgb(s), i ? 255 : 0]);
  let seq = 0;
  const dim = [...u32(16), ...u32(16)];
  const bytes = [
    137,
    80,
    78,
    71,
    13,
    10,
    26,
    10,
    ...block('IHDR', [...dim, 8, 6, 0, 0, 0]),
    ...block('acTL', [...u32(frames.length), ...u32(0)]),
  ];
  for (let i = 0; i < frames.length; i++) {
    bytes.push(
      ...block('fcTL', [
        ...u32(seq++),
        ...dim,
        ...u32(0),
        ...u32(0),
        0,
        durations[i],
        0,
        fps,
        0,
        0,
      ]),
    );
    const scan = [];
    for (let n = 0; n < 256; n++) {
      if (n % 16 === 0) scan.push(0);
      scan.push(...rgba[parseInt(frames[i][n], 16)]);
    }
    const z = new Blob([Uint8Array.from(scan)])
      .stream()
      .pipeThrough(new CompressionStream('deflate'));
    const compressed = new Uint8Array(await new Response(z).arrayBuffer());
    bytes.push(
      ...(i === 0 ? block('IDAT', [...compressed]) : block('fdAT', [...u32(seq++), ...compressed])),
    );
  }
  bytes.push(...block('IEND', []));
  return Uint8Array.from(bytes);
}

export function validTiming(frames: string[], fps: number, holds: number[]) {
  return (
    validFrames(frames) &&
    Number.isInteger(fps) &&
    fps >= 1 &&
    fps <= 24 &&
    Array.isArray(holds) &&
    holds.length === frames.length &&
    holds.every((n) => Number.isInteger(n) && n >= 1 && n <= 8)
  );
}

export function previewFrame(holds: number[], fps: number, seconds: number, start = 0) {
  const ticks = holds.reduce((sum, n) => sum + n, 0);
  let t = Math.floor(Math.max(0, seconds) * fps) % ticks;
  for (let next = 0; next < holds.length; next++) {
    const i = (start + next) % holds.length;
    if (t < holds[i]) return i;
    t -= holds[i];
  }
  return start;
}

// A Godot 4 text resource can contain both the animation and all its pixels.
// Repeated frames refer to the same texture without losing individual timings.
export function spriteFrames(frames: string[], palette: string[], fps: number, holds: number[]) {
  if (!validTiming(frames, fps, holds) || palette.length !== 16) throw Error('Invalid sequence');
  const unique = [...new Set(frames)];
  const rgba = palette.map((s, i) => [...toRgb(s), i ? 255 : 0]);
  const components = unique.map((frame, i) => {
    const bytes = [...frame].flatMap((c) => rgba[parseInt(c, 16)]);
    return [
      '[sub_resource type="Image" id="Image_' + i + '"]',
      'data = {',
      '"data": PackedByteArray(' + bytes.join(', ') + '),',
      '"format": "RGBA8",',
      '"height": 16,',
      '"mipmaps": false,',
      '"width": 16',
      '}',
      '',
      '[sub_resource type="ImageTexture" id="ImageTexture_' + i + '"]',
      'image = SubResource("Image_' + i + '")',
    ].join('\n');
  });
  const sequence = frames.map(
    (f, i) =>
      '{\n"duration": ' +
      holds[i] +
      '.0,\n"texture": SubResource("ImageTexture_' +
      unique.indexOf(f) +
      '")\n}',
  );
  return [
    '[gd_resource type="SpriteFrames" format=3]',
    ...components,
    '[resource]\nanimations = [{\n"frames": [' +
      sequence.join(', ') +
      '],\n"loop": 1,\n"name": &"default",\n"speed": ' +
      fps +
      '.0\n}]\n',
  ].join('\n\n');
}

// Only the complete-frame, non-interlaced RGBA subset we write is accepted.
// No unknown animation may silently degrade to frame 1. Limit compressed bytes,
// the number of records and the size of the *decompressed* image separately.
async function decodeCel(z: Uint8Array, palette: string[]) {
  const scan = new Uint8Array(16 * 65);
  const stream = new Blob([Uint8Array.from(z)])
    .stream()
    .pipeThrough(new DecompressionStream('deflate'));
  const r = stream.getReader();
  let at = 0;
  try {
    for (;;) {
      const { value, done } = await r.read();
      if (done) break;
      if (at + value.length > scan.length) throw Error('APNG');
      scan.set(value, at);
      at += value.length;
    }
  } finally {
    await r.cancel().catch(() => {});
  }
  if (at !== scan.length) throw Error('APNG');
  const rgba = new Uint8ClampedArray(1024);
  for (let y = 0; y < 16; y++) {
    if (scan[65 * y] !== 0) throw Error('APNG');
    rgba.set(scan.subarray(65 * y + 1, 65 * y + 65), y * 64);
  }
  return quantize(rgba, palette);
}

export async function readAnimation(bytes: Uint8Array, palette: string[]) {
  const bad = (): never => {
    throw Error('APNG');
  };
  if (bytes.length < 33 || bytes.length > 524288 || palette.length !== 16) return bad();
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const val = (p: number) => data.getUint32(p);
  if (val(0) !== 0x89504e47 || val(4) !== 0x0d0a1a0a) return bad();
  let p = 8;
  function chunk(name: string, length?: number) {
    if (p + 12 > bytes.length) return bad();
    const n = val(p),
      next = p + 12 + n;
    if (next > bytes.length || n > 4096 || (length !== undefined && n !== length)) return bad();
    if (String.fromCharCode(...bytes.slice(p + 4, p + 8)) !== name) return bad();
    const expected = val(next - 4);
    if (checksum(bytes.subarray(p + 4, next - 4)) !== expected) return bad();
    const start = p + 8;
    p = next;
    return start;
  }
  const header = chunk('IHDR', 13);
  if (
    val(header) !== 16 ||
    val(header + 4) !== 16 ||
    val(header + 8) !== 0x08060000 ||
    bytes[header + 12] !== 0
  )
    return bad();
  const ctrl = chunk('acTL', 8),
    count = val(ctrl);
  if (count < 1 || count > 8 || val(ctrl + 4) !== 0) return bad();
  let sequence = 0,
    fps = 0;
  const holds: number[] = [],
    frames: string[] = [];
  for (let i = 0; i < count; i++) {
    const pos = chunk('fcTL', 26);
    const hold = data.getUint16(pos + 20),
      rate = data.getUint16(pos + 22);
    if (
      val(pos) !== sequence++ ||
      val(pos + 4) !== 16 ||
      val(pos + 8) !== 16 ||
      val(pos + 12) !== 0 ||
      val(pos + 16) !== 0 ||
      data.getUint16(pos + 24) !== 0 ||
      hold < 1 ||
      hold > 8 ||
      rate < 1 ||
      rate > 24 ||
      (i > 0 && fps !== rate)
    )
      return bad();
    fps = rate;
    holds.push(hold);
    const pixel = chunk(i ? 'fdAT' : 'IDAT');
    if (pixel + (i ? 4 : 0) >= p - 4 || (i && val(pixel) !== sequence++)) return bad();
    frames.push(await decodeCel(bytes.subarray(pixel + (i ? 4 : 0), p - 4), palette));
  }
  chunk('IEND', 0);
  if (p !== bytes.length) return bad();
  return { frames, holds, fps };
}

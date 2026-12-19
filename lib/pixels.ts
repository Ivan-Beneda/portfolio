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
function block(id: string, payload: number[]) {
  const data = [...id].map((c) => c.charCodeAt(0)).concat(payload);
  let crc = -1;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return [...u32(payload.length), ...data, ...u32(crc ^ -1)];
}
export async function animatedPNG(frames: string[], palette: string[], fps: number) {
  if (
    !validFrames(frames) ||
    !Number.isInteger(fps) ||
    fps < 1 ||
    fps > 24 ||
    palette.length !== 16
  )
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
    bytes.push(...block('fcTL', [...u32(seq++), ...dim, ...u32(0), ...u32(0), 0, 1, 0, fps, 0, 0]));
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

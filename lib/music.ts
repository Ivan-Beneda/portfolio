/** Mono PCM, one to four bars of 16 sixteenths at 44.1 kHz.
 * The same buffer is played in the browser and encoded to a WAV file.
 */
export const rate = 44100;
export const notes = ['C5', 'A4', 'G4', 'E4', 'D4', 'C4', 'Hat', 'Kick'];
const pitches = [523.25, 440, 392, 329.63, 293.66, 261.63];
export const beat = [
  '0000001000001000',
  '0001000000100000',
  '0100010000000010',
  '0000000001000001',
  '0000100000000100',
  '1000000010000000',
  '0010001000100010',
  '1000100010001000',
];
export function validPattern(m: string[]) {
  return (
    Array.isArray(m) &&
    m.length === 8 &&
    Array.from(m).every((s) => typeof s === 'string' && /^[01]{16}$/.test(s))
  );
}
export const mutedNone = '00000000';
export const blank = Array(8).fill('0'.repeat(16)) as string[];
export const kits = ['Arcade', 'Marimba', 'Aurora'];
export type Song = { bars: string[][]; bpm: number; swing: number; kit: number; muted: string };
export const initial: Song = { bars: [beat], bpm: 110, swing: 50, kit: 0, muted: mutedNone };
export function validSong(x: unknown): x is Song {
  if (!x || typeof x !== 'object') return false;
  const s = x as Song;
  return (
    Array.isArray(s.bars) &&
    s.bars.length > 0 &&
    s.bars.length <= 4 &&
    Array.from(s.bars).every(validPattern) &&
    Number.isInteger(s.bpm) &&
    s.bpm >= 60 &&
    s.bpm <= 180 &&
    Number.isInteger(s.swing) &&
    s.swing >= 50 &&
    s.swing <= 70 &&
    Number.isInteger(s.kit) &&
    s.kit >= 0 &&
    s.kit < kits.length &&
    typeof s.muted === 'string' &&
    /^[01]{8}$/.test(s.muted)
  );
}
export function readSong(saved: unknown): Song | null {
  if (validSong(saved)) return saved;
  if (!saved || typeof saved !== 'object' || !('p' in saved) || !('b' in saved)) return null;
  const old = { ...initial, bars: [saved.p], bpm: saved.b };
  return validSong(old) ? old : null;
}
export const ppqn = 480;
const keys = [72, 69, 67, 64, 62, 60, 42, 36];
export function starts(song: Song) {
  if (!validSong(song)) throw Error('invalid pattern');
  const offbeat = Math.round(((ppqn / 2) * song.swing) / 100);
  return Array.from(
    { length: 16 * song.bars.length + 1 },
    (_, i) => (i >> 1) * (ppqn / 2) + (i % 2) * offbeat,
  );
}
export function stepsInSeconds(song: Song) {
  return starts(song).map((t) => (t * 60) / (song.bpm * ppqn));
}
export function stepAt(schedule: number[], t: number) {
  const total = schedule[schedule.length - 1];
  const at = ((t % total) + total) % total;
  const next = schedule.findIndex((s) => s > at + 1e-8);
  return next === -1 ? 0 : next - 1;
}
function hits(song: Song) {
  return song.bars.flatMap((rows, bar) =>
    rows.flatMap((s, r) =>
      song.muted[r] === '1'
        ? []
        : Array.from(s).flatMap((enabled, i) =>
            enabled === '1' ? [{ r, step: bar * 16 + i }] : [],
          ),
    ),
  );
}

const samples = new Map<number, Float32Array>();
export function voice(row: number, kit: number) {
  if (
    !Number.isInteger(row) ||
    row < 0 ||
    row > 7 ||
    !Number.isInteger(kit) ||
    kit < 0 ||
    kit >= kits.length
  )
    throw Error('invalid instrument');
  const id = row + 8 * kit;
  const prior = samples.get(id);
  if (prior) return prior;
  const duration = row === 6 ? 0.145 : row === 7 ? 0.31 : [0.285, 0.38, 0.55][kit];
  const data = new Float32Array(Math.ceil(rate * duration));
  const tau = 2 * Math.PI;
  let phase = 0,
    seed = 5,
    last = 0;
  for (let j = 0; j < data.length; j++) {
    const t = j / rate;
    let y: number;
    if (row === 7) {
      phase += (tau * (54 + 135 * Math.exp(-42 * t))) / rate;
      y = 0.46 * Math.sin(phase) * Math.exp(-15 * t);
    } else if (row === 6) {
      seed = Math.imul(seed, 48271) >>> 0;
      const noise = seed / 2147483648 - 1;
      y = 0.11 * (noise - last) * Math.exp(-48 * t);
      last = noise;
    } else {
      const x = pitches[row] * t;
      if (kit === 1)
        y =
          0.16 *
          (Math.sin(tau * x) + 0.38 * Math.sin(tau * x * 4.02) * Math.exp(-31 * t)) *
          Math.exp(-11 * t);
      else if (kit === 2)
        y =
          0.103 *
          (Math.sin(tau * x) + 0.5 * Math.sin(tau * x * 2.008) + 0.17 * Math.sin(tau * x * 3)) *
          Math.exp(-7 * t);
      else y = 0.137 * (Math.abs(4 * (x - Math.floor(x + 0.5))) - 1) * Math.exp(-13 * t);
    }
    data[j] = y * Math.min(1, t * (row < 6 && kit === 2 ? 78 : 500), (duration - t) * 80);
  }
  samples.set(id, data);
  return data;
}
// The same four buses drive the sequencer, the two games and the PCM exports.
// Keep the backing voices first, then add a kick, lead and closed hat.
export const buses = ['bed', 'kick', 'lead', 'hat'] as const;
export const busForRow = [2, 2, 2, 0, 0, 0, 3, 1] as const;
export const scenes = [
  [1, 0, 0, 0],
  [1, 1, 0, 0],
  [1, 1, 1, 0],
  [1, 1, 1, 1],
] as const;
export type Layers = {
  mix: Float32Array;
  stems: Float32Array[];
  peaks: number[];
  peak: number;
  trim: number;
  grid: number[];
};

// A common gain keeps the relative balance when a stem is faded.
// The largest absolute subset at any sample is the sum of the positive
// samples or the magnitude of the sum of the negative samples, whichever
// is larger. Leave a few integer units for rounding and 1 dB of headroom.
export function layers(song: Song): Layers {
  const grid = stepsInSeconds(song).map((t) => Math.round(t * rate));
  const size = grid[grid.length - 1];
  const stems = buses.map(() => new Float32Array(size));
  for (const { step, r } of hits(song)) {
    const note = voice(r, song.kit),
      at = grid[step],
      output = stems[busForRow[r]];
    for (let i = 0; i < note.length; i++) output[(at + i) % size] += note[i];
  }
  let bound = 0;
  for (let i = 0; i < size; i++) {
    let hi = 0,
      lo = 0;
    for (let b = 0; b < stems.length; b++) {
      const sample = stems[b][i];
      if (sample > 0) hi += sample;
      else lo -= sample;
    }
    bound = Math.max(bound, hi, lo);
  }
  const ceiling = Math.floor(32767 * Math.pow(10, -1 / 20)) - stems.length;
  const gain = bound === 0 ? 32767 : Math.min(32767, ceiling / bound);
  const mix = new Float32Array(size),
    peaks = buses.map(() => 0);
  let peak = 0;
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let b = 0; b < stems.length; b++) {
      const q = Math.round(stems[b][i] * gain);
      stems[b][i] = q / 32767;
      sum += q;
      peaks[b] = Math.max(peaks[b], Math.abs(q));
    }
    // Quantise tracks once before summing so adding signed WAV samples
    // produces the full mix byte for byte without a limiter on the bus.
    mix[i] = sum / 32767;
    peak = Math.max(peak, Math.abs(sum));
  }
  return {
    mix,
    stems,
    peaks: peaks.map((v) => v / 32767),
    peak: peak / 32767,
    trim: gain / 32767,
    grid,
  };
}
export function arrange(song: Song) {
  return layers(song).mix;
}

export function editSteps(
  rows: string[],
  selected: number,
  operation: 'left' | 'right' | 'reverse' | 'empty',
) {
  if (!validPattern(rows) || !Number.isInteger(selected) || selected < 0 || selected > 7)
    throw Error('Invalid row');
  return rows.map((s, r) => {
    if (r !== selected) return s;
    if (operation === 'left') return s.slice(1) + s[0];
    if (operation === 'right') return s[15] + s.slice(0, 15);
    if (operation === 'reverse') return s.split('').reverse().join('');
    if (operation === 'empty') return blank[0];
    throw Error('Invalid transform');
  });
}

export function render(pattern: string[], tempo: number) {
  return arrange({ ...initial, bars: [pattern], bpm: tempo });
}
function variableLength(value: number) {
  const bytes = [value & 127];
  while ((value >>= 7)) bytes.unshift(128 | (value & 127));
  return bytes;
}
// Standard MIDI file, format 0. A single time base drives PCM and MIDI so
// consecutive bars cannot drift. Channel 10 carries the General MIDI drums.
export function midi(song: Song) {
  const grid = starts(song),
    end = grid[grid.length - 1];
  const tempo = Math.round(60000000 / song.bpm);
  const tr = [
    0,
    255,
    81,
    3,
    tempo >> 16,
    (tempo >> 8) & 255,
    tempo & 255,
    0,
    255,
    88,
    4,
    4,
    2,
    24,
    8,
    0,
    192,
    [80, 12, 88][song.kit],
  ];
  const events = hits(song).flatMap(({ step, r }) => {
    const note = keys[r],
      channel = r < 6 ? 0 : 9,
      at = grid[step];
    const len = Math.round((grid[step + 1] - at) * (r < 6 ? 0.87 : 0.5));
    return [
      { tick: at, data: [144 + channel, note, r === 7 ? 105 : r === 6 ? 68 : 86] },
      { tick: at + len, data: [128 + channel, note, 0] },
    ];
  });
  let time = 0;
  for (const { tick, data } of events.sort((a, b) => a.tick - b.tick || a.data[0] - b.data[0])) {
    tr.push(...variableLength(tick - time), ...data);
    time = tick;
  }
  tr.push(...variableLength(end - time), 255, 47, 0);
  const n = tr.length;
  return Uint8Array.from([
    77,
    84,
    104,
    100,
    0,
    0,
    0,
    6,
    0,
    0,
    0,
    1,
    ppqn >> 8,
    ppqn & 255,
    77,
    84,
    114,
    107,
    n >>> 24,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
    ...tr,
  ]);
}
export function wav(pcm: Float32Array) {
  const buf = new ArrayBuffer(44 + 2 * pcm.length),
    view = new DataView(buf);
  const ascii = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  const u32 = (i: number, x: number) => view.setUint32(i, x, true);
  const u16 = (i: number, x: number) => view.setUint16(i, x, true);
  ascii(0, 'RIFF');
  u32(4, buf.byteLength - 8);
  ascii(8, 'WAVEfmt ');
  u32(16, 16);
  u16(20, 1);
  u16(22, 1);
  u32(24, rate);
  u32(28, rate * 2);
  u16(32, 2);
  u16(34, 16);
  ascii(36, 'data');
  u32(40, 2 * pcm.length);
  pcm.forEach((value, i) => view.setInt16(44 + 2 * i, Math.round(value * 32767), true));
  return buf;
}

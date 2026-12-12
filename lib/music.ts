/** Mono PCM, a bar of 16 sixteenth notes at 44.1 kHz.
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
    Array.isArray(m) && m.length === 8 && m.every((s) => typeof s === 'string' && /^[01]{16}$/.test(s))
  );
}
export function render(pattern: string[], tempo: number) {
  if (!validPattern(pattern) || !Number.isInteger(tempo) || tempo < 60 || tempo > 180)
    throw Error('invalid pattern');
  const step = (rate * 15) / tempo;
  const pcm = new Float32Array(Math.round(step * 16));
  let seed = 5;
  for (let row = 0; row < 8; row++) {
    for (let i = 0; i < 16; i++) {
      if (pattern[row][i] !== '1') continue;
      let phase = 0;
      for (let j = 0; j < rate * 0.285; j++) {
        const t = j / rate;
        let y;
        if (row === 7) {
          phase += (2 * Math.PI * (54 + 135 * Math.exp(-42 * t))) / rate;
          y = 0.46 * Math.sin(phase) * Math.exp(-15 * t);
        } else if (row === 6) {
          seed = Math.imul(seed, 48271) >>> 0;
          y = 0.15 * (seed / 2147483648 - 1) * Math.exp(-48 * t);
        } else {
          const x = pitches[row] * t;
          y = 0.137 * (Math.abs(4 * (x - Math.floor(x + 0.5))) - 1) * Math.exp(-13 * t);
        }
        const k = (Math.round(i * step) + j) % pcm.length;
        pcm[k] += y * Math.min(1, t * 500, (0.285 - t) * 80);
      }
    }
  }
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.tanh(pcm[i]);
  return pcm;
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

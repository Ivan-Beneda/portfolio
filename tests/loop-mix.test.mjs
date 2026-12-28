import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { archive } from '../lib/archive.ts';
import {
  buses,
  layers,
  rate,
  beat,
  blank,
  initial,
  validSong,
  editSteps,
  wav,
  midi,
} from '../lib/music.ts';
import { parseLoop, printTapes, songText } from '../lib/loop-export.ts';
import { intensity, playLayers } from '../lib/loop-mix.ts';

function open(bytes) {
  const b = Buffer.from(bytes);
  const files = new Map();
  let i = 0;
  while (b.readUInt32LE(i) === 0x04034b50) {
    const n = b.readUInt16LE(i + 26),
      size = b.readUInt32LE(i + 18);
    assert.equal(b.readUInt16LE(i + 8), 0);
    const path = b.toString('utf8', i + 30, i + 30 + n);
    const data = b.subarray(i + 30 + n, i + 30 + n + size);
    assert.equal(data.length, size);
    assert.equal(crc32(data), b.readUInt32LE(i + 14));
    assert.ok(!files.has(path));
    files.set(path, data);
    i += 30 + n + size;
  }
  assert.equal(b.readUInt32LE(i), 0x02014b50);
  assert.equal(b.readUInt32LE(b.length - 22), 0x06054b50);
  assert.equal(b.readUInt32LE(b.length - 6), i);
  assert.equal(files.size, b.readUInt16LE(b.length - 12));
  return files;
}
function sample(bytes, count) {
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
  assert.equal(bytes.toString('ascii', 8, 16), 'WAVEfmt ');
  assert.equal(bytes.readUInt16LE(20), 1);
  assert.equal(bytes.readUInt16LE(22), 1);
  assert.equal(bytes.readUInt32LE(24), 44100);
  assert.equal(bytes.readUInt16LE(34), 16);
  assert.equal(bytes.readUInt32LE(40), count * 2);
  assert.equal(bytes.length, 44 + count * 2);
  return (i) => bytes.readInt16LE(44 + 2 * i);
}
const dense = Array(8).fill('1'.repeat(16));
const date = new Date(2026, 11, 28, 8, 1, 6);
test('The four printed tracks reconstruct the signed PCM mix exactly at every sample', () => {
  const trials = [
    initial,
    { ...initial, bpm: 92, kit: 1, swing: 58, bars: [beat, blank, beat], muted: '01000010' },
    { ...initial, bpm: 60, bars: [dense, beat, dense, blank], kit: 2, swing: 70 },
    { ...initial, bpm: 180, bars: [dense], swing: 70 },
    { ...initial, bpm: 137, bars: [blank, beat], muted: '11111111' },
  ];
  for (const s of trials) {
    const { mix, trim } = layers(s);
    const length = Math.round((240 * rate * s.bars.length) / s.bpm);
    const files = open(printTapes(s, date));
    assert.equal(files.size, 8);
    assert.deepEqual(parseLoop(files.get('LoopDeck/pattern.json').toString('utf8')), s);
    assert.deepEqual(files.get('LoopDeck/pattern.mid'), Buffer.from(midi(s)));
    assert.deepEqual(files.get('LoopDeck/mix.wav'), Buffer.from(wav(mix)));
    const master = sample(files.get('LoopDeck/mix.wav'), length);
    const read = buses.map((k) => sample(files.get('LoopDeck/' + k + '.wav'), length));
    assert.ok(trim > 0 && trim <= 1);
    const limit = Math.floor(32767 * Math.pow(10, -1 / 20));
    for (let i = 0; i < length; i++) {
      let p = 0,
        n = 0;
      for (const get of read) {
        const v = get(i);
        if (v > 0) p += v;
        else n += v;
      }
      if (p + n !== master(i) || p > limit || n < -limit) assert.fail('sample ' + i);
    }
  }
});

test('Muting a whole bus leaves the other tracks aligned. Loop edits touch a single row.', () => {
  const s = layers({ ...initial, bars: [dense], muted: '00000010' });
  assert.equal(s.peaks[3], 0);
  assert.ok(s.peaks.slice(0, 3).every((v) => v > 0));
  const a = editSteps(beat, 1, 'left');
  assert.deepEqual(editSteps(a, 1, 'right'), beat);
  assert.deepEqual(editSteps(editSteps(beat, 3, 'reverse'), 3, 'reverse'), beat);
  assert.deepEqual(
    editSteps(beat, 2, 'empty'),
    beat.map((s, i) => (i === 2 ? blank[2] : s)),
  );
  assert.throws(() => editSteps(beat, -1, 'empty'));
  assert.throws(() => editSteps(beat, 8, 'left'));
  assert.throws(() => editSteps([], 0, 'reverse'));
});

test('Only known musical fields survive import and export, including a legacy one-bar loop', () => {
  assert.deepEqual(parseLoop(JSON.stringify({ p: beat, b: 105 })), { ...initial, bpm: 105 });
  assert.deepEqual(parseLoop('\ufeff' + songText({ ...initial, label: 'local draft' })), initial);
  assert.ok(!songText({ ...initial, unrelated: 'local draft' }).includes('local draft'));
  for (const item of [
    { ...initial, bars: [[]] },
    { ...initial, bpm: 59 },
    { ...initial, swing: 55.5 },
    { ...initial, muted: '11111112' },
    { ...initial, kit: 4 },
    null,
    'x',
    [],
  ]) {
    assert.equal(parseLoop(JSON.stringify(item)), null);
    assert.throws(() => printTapes(item, date));
  }
  assert.equal(parseLoop('{'), null);
  assert.equal(parseLoop(' '.repeat(16500) + songText(initial)), null);
  assert.equal(validSong({ ...initial, bars: Array(3) }), false);
  assert.equal(validSong({ ...initial, bars: [Array(8)] }), false);
});

test('Package names are relative and bounded, with separate budgets for the two tools', () => {
  for (const bad of ['../foo', 'a/b/../c', 'a//b', '/root', 'a:\\x', 'a\0b', 'a'.repeat(191)])
    assert.throws(() => archive(new Map([[bad, new Uint8Array(0)]]), date));
  const files = new Map([['large', new Uint8Array(4 * 1024 * 1024)]]);
  assert.throws(() => archive(files, date));
  assert.equal(open(archive(files, date, 8)).get('large').length, 4 * 1024 * 1024);
  assert.throws(() => archive(files, new Date(NaN), 8));
  assert.throws(() => archive(new Map(), date));
});

test('Ember follows the lanterns and Luna follows the samples and final approach', () => {
  assert.deepEqual(
    [0, 2, 6, 7].map((lights) => intensity(false, { lights })),
    [0, 1, 2, 3],
  );
  assert.deepEqual(
    [0, 825, 1650, 2475, 3300].map((tick) => intensity(false, { tick })),
    [0, 1, 2, 3, 3],
  );
  assert.deepEqual(
    [54, 135, 235, 315].map((y) => intensity(true, { y })),
    [0, 1, 2, 3],
  );
  const survey = { rings: [{}, {}] };
  assert.deepEqual(
    [0, 1, 2].map((signals) => intensity(true, { survey, signals, y: 290 })),
    [0, 1, 2],
  );
  assert.equal(intensity(true, { survey, signals: 2, y: 320 }), 3);
  assert.equal(intensity(true, null), 0);
});

test('Transport starts four sample-identical spans on a shared clock, fades never restart playback', () => {
  const starts = [],
    stops = [],
    target = [];
  const line = { connect() {}, disconnect() {} };
  const audio = {
    currentTime: 50,
    destination: {},
    createBuffer: (_, length) => ({ getChannelData: () => new Float32Array(length) }),
    createGain: () => ({
      ...line,
      gain: {
        setValueAtTime() {},
        linearRampToValueAtTime() {},
        cancelScheduledValues() {},
        setTargetAtTime(v, t, tau) {
          target.push([v, t, tau]);
        },
      },
    }),
    createBufferSource: () => ({
      ...line,
      start(t, o) {
        starts.push([t, o, this.loopStart, this.loopEnd, this.loop]);
      },
      stop(t) {
        stops.push(t);
      },
    }),
  };
  const tape = layers({ ...initial, bpm: 120 });
  const p = playLayers(audio, tape, 2.25, 0);
  assert.deepEqual(starts, Array(4).fill([50.012, 0.25, 0, 2, true]));
  audio.currentTime = 51;
  p.setScene(3);
  p.setScene(3);
  p.setScene(1);
  assert.deepEqual(
    target.map((x) => x[0]),
    [1, 1, 1, 0, 0],
  );
  assert.ok(target.every((x) => x[1] === 51 && x[2] > 0));
  assert.ok(Math.abs(p.position() - 1.238) < 1e-8);
  p.stop();
  p.stop();
  p.setScene(2);
  assert.equal(starts.length, 4);
  assert.equal(target.length, 5);
  assert.deepEqual(stops, Array(4).fill(51.024));
});

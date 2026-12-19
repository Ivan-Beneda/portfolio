import test from 'node:test';
import assert from 'node:assert/strict';
import {
  beat,
  render,
  wav,
  rate,
  initial,
  blank,
  arrange,
  midi,
  stepsInSeconds,
  starts,
  validSong,
  readSong,
  stepAt,
  voice,
} from '../lib/music.ts';
test('one 120 bpm bar is two seconds of non-clipped audio', () => {
  const pcm = render(beat, 120);
  assert.equal(pcm.length, 2 * rate);
  assert.ok(pcm.some((v) => Math.abs(v) > 0.2));
  assert.ok(pcm.every((v) => Math.abs(v) < 1));
  const file = wav(pcm),
    dv = new DataView(file);
  assert.equal(Buffer.from(file).toString('ascii', 0, 4), 'RIFF');
  assert.equal(dv.getUint32(24, true), rate);
  assert.equal(dv.getUint32(40, true), pcm.byteLength / 2);
  assert.equal(file.byteLength, pcm.length * 2 + 44);
});
test('reject invalid patterns and silent grid remains silent', () => {
  assert.throws(() => render(beat, 0));
  assert.throws(() => render([], 120));
  assert.ok(
    render(
      beat.map(() => '0'.repeat(16)),
      90,
    ).every((v) => v === 0),
  );
});
test('The legacy one-bar format survives. Invalid arrangement data cannot reach audio buffers.', () => {
  assert.deepEqual(readSong({ p: beat, b: 110 }), initial);
  assert.equal(readSong({ p: beat, b: 0 }), null);
  for (const values of [
    { bpm: 180.1 },
    { bars: [] },
    { bars: [beat, beat, beat, beat, beat] },
    { swing: 71 },
    { muted: '00' },
    { kit: 3 },
    { bars: [null] },
    { kit: 1.55 },
  ]) {
    const s = { ...initial, ...values };
    assert.equal(validSong(s), false);
    assert.throws(() => arrange(s));
    assert.throws(() => midi(s));
  }
  assert.throws(() => voice(8, 0));
});
test('Swing delays the upbeat while keeping every downbeat, bar line and loop point exact', () => {
  const s = { ...initial, bpm: 120, bars: [beat, blank, beat], swing: 60 };
  const times = stepsInSeconds(s);
  assert.deepEqual(times.slice(0, 5), [0, 0.15, 0.25, 0.4, 0.5]);
  assert.deepEqual(starts(s).slice(0, 5), [0, 144, 240, 384, 480]);
  assert.equal(times[32], 4);
  assert.equal(times.at(-1), 6);
  assert.equal(stepAt(times, 0.14999), 0);
  assert.equal(stepAt(times, 0.15), 1);
  assert.equal(stepAt(times, 6.15), 1);
  assert.equal(stepAt(times, 6), 0);
  assert.equal(stepAt(times, 5.999), 47);
  assert.equal(arrange(s).length, rate * 6);
});
test('All instrument banks have different PCM, mute is global and export wraps the last note', () => {
  const a = arrange(initial),
    b = arrange({ ...initial, kit: 1 }),
    c = arrange({ ...initial, kit: 2 });
  assert.ok(a.some((v, i) => v !== b[i] && v !== c[i] && b[i] !== c[i]));
  assert.ok(arrange({ ...initial, bars: [beat, beat], muted: '11111111' }).every((v) => v === 0));
  const end = blank.slice();
  end[0] = '0'.repeat(15) + '1';
  const pcm = arrange({ ...initial, bars: [blank, end], kit: 2 });
  assert.ok(pcm.slice(0, 50).some((v) => v !== 0));
  assert.ok(pcm.slice(rate, 2 * rate).every((v) => v === 0));
  const loud = arrange({ ...initial, bars: [Array(8).fill('1'.repeat(16))], bpm: 180, swing: 70 });
  assert.ok(loud.every((v) => Number.isFinite(v) && Math.abs(v) < 1));
});
test('MIDI file is format 0 with PPQN 480 and one bounded track even for four empty bars', () => {
  const f = Buffer.from(midi({ ...initial, bars: [blank, blank, blank, blank] }));
  assert.equal(f.toString('ascii', 0, 4), 'MThd');
  assert.deepEqual([f.readUInt16BE(8), f.readUInt16BE(10), f.readUInt16BE(12)], [0, 1, 480]);
  assert.equal(f.readUInt32BE(18), f.length - 22);
  assert.equal(f.toString('ascii', 14, 18), 'MTrk');
  assert.equal(f.subarray(-5).toString('hex'), 'bc00ff2f00');
});

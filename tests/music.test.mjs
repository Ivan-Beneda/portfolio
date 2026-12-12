import test from 'node:test';
import assert from 'node:assert/strict';
import { beat, render, wav, rate } from '../lib/music.ts';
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

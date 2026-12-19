import test from 'node:test';
import assert from 'node:assert/strict';
import { inflateSync, crc32 } from 'node:zlib';
import {
  empty,
  stroke,
  bucket,
  rotateRight,
  flipX,
  validFrames,
  quantize,
  animatedPNG,
} from '../lib/pixels.ts';

const palette = Array.from({ length: 16 }, (_, i) => '#' + i.toString(16).repeat(6));
test('Interpolated and mirrored strokes do not wrap at a row boundary', () => {
  const diagonal = stroke(empty, 0, 255, 15, true);
  assert.equal(diagonal.split('f').length - 1, 32);
  assert.equal(flipX(diagonal), diagonal);
  assert.equal(stroke(empty, 15, 0, 10), 'a'.repeat(16) + empty.slice(16));
  assert.equal(stroke(empty, -1, 1, 1), empty);
  assert.equal(stroke(empty, 255, 255, 16), empty);
});
test('Bucket respects 4-neighbours and rotations are lossless', () => {
  const cut = stroke(empty, 0, 255, 1);
  const half = bucket(cut, 15, 3);
  assert.equal(half[16], '0');
  assert.equal(half.split('3').length - 1, 120);
  assert.equal(rotateRight(half)[255], '3');
  assert.equal(rotateRight(rotateRight(rotateRight(rotateRight(half)))), half);
  assert.equal(flipX(flipX(half)), half);
});
test('Import maps transparent pixels and rejects invalid stored frames', () => {
  assert.equal(validFrames([empty]), true);
  for (const sample of [null, [], [empty + '0'], [empty, 'f'], ['.', 'x'], Array(9).fill(empty)])
    assert.equal(validFrames(sample), false);
  const data = new Uint8ClampedArray(1024);
  data.set([220, 218, 221, 0, 254, 255, 246, 129, 28, 30, 30, 240]);
  assert.equal(quantize(data, palette).slice(0, 3), '0f2');
  assert.throws(() => quantize(data.slice(2), palette));
});
test('APNG contains a complete independent RGBA frame for every edit with valid CRCs and timing', async () => {
  const buf = Buffer.from(
    await animatedPNG(['f'.repeat(256), empty, stroke(empty, 17, 17, 4)], palette, 12),
  );
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  const chunks = [],
    frames = [];
  let seq = 0;
  for (let pos = 8; pos < buf.length;) {
    const n = buf.readUInt32BE(pos),
      name = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + n);
    assert.equal(buf.readUInt32BE(pos + 8 + n), crc32(buf.subarray(pos + 4, pos + 8 + n)));
    chunks.push(name);
    if (name === 'acTL') assert.deepEqual([data.readUInt32BE(0), data.readUInt32BE(4)], [3, 0]);
    if (name === 'fcTL' || name === 'fdAT') assert.equal(data.readUInt32BE(0), seq++);
    if (name === 'fcTL')
      assert.deepEqual(
        [data.readUInt16BE(20), data.readUInt16BE(22), data[24], data[25]],
        [1, 12, 0, 0],
      );
    if (name === 'fdAT' || name === 'IDAT')
      frames.push(inflateSync(data.subarray(name === 'IDAT' ? 0 : 4)));
    pos += n + 12;
  }
  assert.deepEqual(chunks, [
    'IHDR',
    'acTL',
    'fcTL',
    'IDAT',
    'fcTL',
    'fdAT',
    'fcTL',
    'fdAT',
    'IEND',
  ]);
  assert.equal(frames[0].length, 16 * 65);
  assert.equal(frames[0][4], 255);
  assert.ok(frames[1].every((x) => x === 0));
  assert.deepEqual(Array.from(frames[2].subarray(70, 74)), [68, 68, 68, 255]);
  await assert.rejects(animatedPNG([empty], palette, 25));
});

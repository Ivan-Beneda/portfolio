import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync, crc32 } from 'node:zlib';
import { palette } from '../app/draw.js';
import { reels } from '../app/cels.js';
import { bounds, excerpt, lift, translate, stamp, transform, figure } from '../lib/cel.ts';
import {
  empty,
  validFrames,
  flipX,
  rotateRight,
  previewFrame,
  animatedPNG,
  readAnimation,
  spriteFrames,
} from '../lib/pixels.ts';

test('The four hand-drawn loops export and reopen without colour or timing changes', async () => {
  for (const { frames, fps, holds } of reels) {
    assert.ok(validFrames(frames));
    assert.ok(new Set(frames).size >= 3);
    const png = await animatedPNG(frames, palette, fps, holds);
    const larger = Buffer.concat([Buffer.alloc(5), png, Buffer.alloc(2)]);
    const parsed = await readAnimation(larger.subarray(5, larger.length - 2), palette);
    assert.deepEqual(parsed, { frames, fps, holds });
    let tick = 0;
    for (let i = 0; i < frames.length; i++) {
      for (let j = 0; j < holds[i]; j++)
        assert.equal(previewFrame(holds, fps, (tick++ + 0.25) / fps), i);
    }
    assert.equal(previewFrame(holds, fps, (tick + 0.1) / fps), 0);
    assert.equal(previewFrame(holds, fps, 0, frames.length - 1), frames.length - 1);
    assert.equal(previewFrame(holds, fps, (holds.at(-1) + 0.1) / fps, frames.length - 1), 0);
  }
});

test('Single resource for Godot embeds one texture per distinct image', () => {
  const { frames, holds, fps } = reels[0];
  const file = spriteFrames(frames, palette, fps, holds);
  assert.equal((file.match(/type="ImageTexture"/g) || []).length, new Set(frames).size);
  assert.equal((file.match(/"duration":/g) || []).length, frames.length);
  assert.ok(!file.includes('ext_resource'));
  assert.match(file, /"speed": 6.0/);
  for (const hold of [[1], [], Array(8).fill(0), Array(8).fill(9), Array(8).fill(0.25)]) {
    assert.throws(() => spriteFrames(frames, palette, fps, hold));
  }
});

test('Box and oval are direction independent with exact reflected outlines in all 256 sizes', () => {
  for (let end = 0; end < 256; end++)
    for (const tool of ['box', 'oval']) {
      const a = figure(empty, tool, 0, end, 12);
      assert.equal(figure(empty, tool, end, 0, 12), a);
      const b = bounds(0, end);
      const rows = excerpt(a, b);
      assert.ok(rows.every((r) => r.includes('c')));
      assert.deepEqual(rows, [...rows].reverse());
      for (const row of rows) assert.equal(row, [...row].reverse().join(''));
      assert.equal(lift(a, b), empty);
      const mirrored = figure(empty, tool, 0, end, 12, true);
      assert.equal(mirrored, flipX(mirrored));
    }
});
test('Selection moves, copy and rotation retain samples and preserve unrelated pixels', () => {
  const b = bounds(34, 68);
  const src = figure(figure(empty, 'line', 34, 68, 4), 'line', 1, 1, 7);
  const { frame, box } = translate(src, b, 23, -8);
  assert.deepEqual(box, { x: 13, y: 0, w: 3, h: 3 });
  assert.equal(frame[15], '0');
  assert.equal(frame[13], '4');
  assert.equal(frame[47], '4');
  assert.equal(frame[1], '7');
  assert.equal(frame[34], '0');
  assert.equal(translate(src, b, 3, 3, true).frame[34], '4');
  assert.equal(translate(src, b, 1, 1).frame[51], '4');
  assert.equal(stamp(src, ['00'], 0, 0).frame[1], '7');
  assert.equal(stamp(src, ['00'], 0, 0, true).frame[1], '0');
  for (const { frames } of reels)
    for (const f of frames) {
      assert.equal(transform(f, bounds(0, 255), false).frame, flipX(f));
      assert.equal(transform(f, bounds(0, 255), true).frame, rotateRight(f));
    }
});

test('Animation parser checks integrity, dimensions, timings and inflated size before use', async () => {
  const { frames, fps, holds } = reels[1];
  const ok = Buffer.from(await animatedPNG(frames, palette, fps, holds));
  const value = (n) => {
    const a = Buffer.alloc(4);
    a.writeUInt32BE(n);
    return a;
  };
  const block = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    return Buffer.concat([value(data.length), body, value(crc32(body))]);
  };
  const replace = (name, data) => {
    const i = ok.indexOf(name) - 4;
    return Buffer.concat([
      ok.subarray(0, i),
      block(name, data),
      ok.subarray(i + 12 + ok.readUInt32BE(i)),
    ]);
  };
  const edit = (name, at, v) => {
    const i = ok.indexOf(name) - 4;
    const b = Buffer.from(ok.subarray(i + 8, i + 8 + ok.readUInt32BE(i)));
    b[at] = v;
    return replace(name, b);
  };
  for (const bytes of [
    ok.subarray(0, 30),
    ok.subarray(0, ok.length - 1),
    Buffer.concat([ok, Buffer.alloc(1)]),
    Buffer.alloc(524289),
    edit('IHDR', 3, 8),
    edit('IHDR', 7, 18),
    edit('IHDR', 8, 2),
    edit('acTL', 3, 9),
    edit('acTL', 7, 2),
    edit('fcTL', 21, 9),
    edit('fcTL', 23, 0),
    edit('fcTL', 25, 1),
    edit('fdAT', 3, 99),
    replace('IDAT', deflateSync(Buffer.alloc(1024 * 1024))),
    replace('IDAT', deflateSync(Buffer.alloc(3))),
    replace('IDAT', deflateSync(Buffer.alloc(1040, 1))),
  ])
    await assert.rejects(readAnimation(bytes, palette));
  const corrupt = Buffer.from(ok);
  corrupt[50] ^= 7;
  await assert.rejects(readAnimation(corrupt, palette));
  await assert.rejects(animatedPNG(frames, palette, 1000, holds));
  await assert.rejects(animatedPNG(frames, palette, fps, [0]));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import rows from '../lib/measurements.json' with { type: 'json' };
import { median, readFrames } from '../lib/stats.ts';

test('full factorial design with five independent repetitions', () => {
  assert.equal(rows.length, 120);
  for (const s of ['S1', 'S2', 'S3', 'S4'])
    for (const w of [1920, 2560])
      for (const v of ['L', 'N', 'R']) {
        const cell = rows.filter((x) => x.s === s && x.w === w && x.v === v);
        assert.deepEqual(cell.map((x) => x.i).sort(), [1, 2, 3, 4, 5]);
        assert.ok(cell.every((r) => r.f > 0 && r.p >= r.f && r.g > 0));
      }
  assert.equal(median(rows.slice(0, 5).map((x) => x.f)), 2.289887);
});
test('read comma decimal and reject malformed frame data', () => {
  const result = readFrames('FrameTime\r\n20,5\n19.5\n');
  assert.equal(result.fps, 50);
  assert.equal(result.median, 20);
  assert.equal(result.p99, 20.5);
  for (const data of ['ms\n-1\n2', '1\n0', '1', 'NaN\n2', '1;2\n3;4', ''])
    assert.equal(readFrames(data), null);
});

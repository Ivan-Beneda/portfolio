import test from 'node:test';
import assert from 'node:assert/strict';
import rows from '../lib/measurements.json' with { type: 'json' };
import { median, readFrames, scanFrames, budgetCSV, runCell } from '../lib/stats.ts';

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
test('The budget is strict, peak indices survive reduction and no frame can vanish', () => {
  const frames = [10, 20, 20, 31, 37, 5, 21, 21, 17, 7, 28, 30, 31, 50];
  const r = scanFrames(frames, 50, 5);
  assert.equal(r.budget, 20);
  assert.equal(r.peak, 13);
  assert.equal(r.worstStart, 10);
  assert.equal(r.over, 8);
  assert.equal(r.longest, 4);
  assert.equal(r.excess, 11 + 17 + 1 + 1 + 8 + 10 + 11 + 30);
  assert.deepEqual(
    r.bins.map((b) => b.peak),
    [1, 4, 6, 11, 13],
  );
  assert.equal(scanFrames([1, 4, 10], 100).worstStart, -1);
  assert.equal(scanFrames([1, 4, 10], 100).over, 0);
  assert.deepEqual(runCell([3, 5, 1, 1, 7]), { value: 3, low: 1, high: 7 });
  assert.throws(() => scanFrames([], 60));
  assert.throws(() => scanFrames([5], 0));
  assert.throws(() => scanFrames([0, 5]));
  const big = Array(100000).fill(16);
  big[50000] = 420.8;
  const chart = scanFrames(big);
  assert.equal(chart.over, 1);
  assert.ok(chart.bins.length <= 480);
  assert.equal(chart.bins.filter((b) => b.peak === 50000).length, 1);
  assert.equal(chart.bins.at(-1).last, 99999);
  assert.match(
    budgetCSV([10, 11, 13], 100),
    /^frame,ms,target_fps,over_budget,excess_ms\n1,10,100,0,0.000000\n2,11,100,1,1.000000\n3,13,100,1,3.000000$/,
  );
});

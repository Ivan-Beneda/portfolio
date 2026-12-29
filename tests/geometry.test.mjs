import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scenario, milliseconds } from '../lib/geometry.ts';
import { readBench, benchId, defaultBench, studySuffix } from '../lib/frame-links.js';

const runs = JSON.parse(readFileSync(new URL('../lib/measurements.json', import.meta.url), 'utf8'));
const scenes = ['S1', 'S2', 'S3', 'S4'];
const widths = [1920, 2560];
const metrics = ['f', 'g', 'p'];

test('Every benchmark point resolves to the same scene, resolution, statistic and run', () => {
  const paths = new Set();
  for (const scene of scenes)
    for (const res of widths)
      for (const metric of metrics)
        for (const run of [null, 0, 1, 2, 3, 4]) {
          const view = { scene, res, metric, run };
          const id = benchId(view);
          assert.deepEqual(readBench(id), view);
          const suffix = studySuffix('nanite', id);
          assert.equal(suffix, id ? '&study=nanite&point=' + id : '');
          paths.add(suffix);
        }
  assert.equal(paths.size, 144);
  for (const bad of [
    null,
    'S1.1440.p99.0',
    'S1.1440.frame.6',
    'S5.1080.gpu',
    'S2.720.frame',
    'S3.1080.g',
    'S4.1080.P99',
    'S1.1080.frame.1.1',
    'S1.1080.gpu&list=',
    ' S1.1080.frame',
    'S1.1440.p99\n',
    'S4.1440.frame.1#',
    'custom.csv',
    '__proto__',
    42,
    ['S4.1440.gpu'],
  ]) {
    assert.deepEqual(readBench(bad), defaultBench);
    assert.equal(studySuffix('nanite', bad), '');
  }
  assert.equal(benchId(defaultBench), '');
});

test('All 24 comparisons use the third per-run aggregate, rounded only at display time', () => {
  assert.equal(runs.length, 120);
  const input = runs.slice().reverse();
  for (const scene of scenes)
    for (const width of widths)
      for (const metric of metrics) {
        const { runs: subset, rows, diff } = scenario(input, scene, width, metric);
        assert.equal(subset.length, 15);
        assert.deepEqual(
          rows.map((r) => r.v),
          ['N', 'L', 'R'],
        );
        for (const row of rows) {
          const values = runs
            .filter((r) => r.v === row.v && r.w === width && r.s === scene)
            .sort((a, b) => a.i - b.i)
            .map((r) => r[metric]);
          assert.deepEqual(row.values, values);
          assert.equal(row.value, values[row.central]);
          assert.equal(values.filter((n) => n < row.value).length, 2);
          assert.equal(values.filter((n) => n > row.value).length, 2);
          assert.equal(row.low, Math.min(...values));
          assert.equal(row.high, Math.max(...values));
        }
        assert.ok(Math.abs(diff - ((rows[0].value - rows[1].value) * 100) / rows[1].value) < 1e-10);
      }
  assert.deepEqual(input, runs.slice().reverse());
});
test('GPU time falls in S1 while frame time and the frame P99 rise', () => {
  for (const [metric, lod, nanite, delta] of [
    ['g', 1.551135, 1.274334, '-17.8'],
    ['f', 2.289887, 3.256521, '42.2'],
    ['p', 3.952925, 5.729862, '45.0'],
  ]) {
    const { rows, diff } = scenario(runs, 'S1', 1920, metric);
    assert.equal(rows[1].value, lod);
    assert.equal(rows[0].value, nanite);
    assert.equal(diff.toFixed(1), delta);
  }
  assert.equal(milliseconds(1.551135, ','), '1,551');
  assert.equal(milliseconds(2.289887, '.'), '2.290');
  assert.equal(milliseconds(1.0005, '.'), '1.001');
});
test('Tied means stay deterministic, a duplicate or missing repetition fails closed', () => {
  const data = runs.filter((r) => r.s === 'S1' && r.w === 1920).map((r) => ({ ...r, f: 1 }));
  assert.deepEqual(
    scenario(data, 'S1', 1920, 'f').rows.map((r) => r.central),
    [2, 2, 2],
  );
  for (const bad of [
    data.slice(1),
    [...data, data[1]],
    data.map((r) => ({ ...r, i: 1 })),
    data.map((r) => ({ ...r, f: 0 })),
    data.map((r) => ({ ...r, f: NaN })),
  ]) {
    assert.throws(() => scenario(bad, 'S1', 1920, 'f'), /repetition/);
  }
});

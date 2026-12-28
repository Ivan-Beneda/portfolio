import test from 'node:test';
import assert from 'node:assert/strict';
import {
  trials,
  ports,
  tales,
  keys,
  attempt,
  align,
  restore,
  completed,
  lanterns,
} from '../lib/astrolabe.ts';

// Compute targets from the artwork, without calling the problem generator.
const answer = (r) => {
  const [a, b, c, d] = r.marks;
  switch (r.kind) {
    case 'water':
      return /minulo/.test(r.sk) ? (a * (c - b)) / c : (a * b) / c;
    case 'scale':
      return Array.from({ length: r.max + 1 }, (_, x) => x).find((x) => a * x + b === c * x + d);
    case 'angle':
      return a - b - c;
    case 'tile':
      return c ? b / 2 - a : b / a;
    case 'triangle':
      return Array.from({ length: r.max + 1 }, (_, x) => x).find((x) =>
        c ? a * a + x * x === b * b : a * a + b * b === x * x,
      );
  }
};
test('Atlas has 27 distinct, bilingual instrument readings and three bearings', () => {
  assert.equal(tales.length, 9);
  assert.equal(ports.length, 3);
  assert.equal(trials.length, 9);
  const all = trials.flat();
  for (const l of ['en', 'sk']) assert.equal(new Set(all.map((r) => r[l] + r.given)).size, 27);
  for (const r of all) {
    const goal = answer(r);
    assert.ok(goal > 0 && goal <= r.max && Number.isInteger(goal));
    assert.equal(r.solve, goal);
    for (const a of [r.cue, r.example, r.unit, r.explain])
      assert.ok(a.length === 2 && a.every((s) => s.trim()));
  }
  assert.deepEqual(keys, [243, 108, 59]);
});
test('Completion always requires the three independently earned lamps, in any island order', () => {
  let a = restore();
  for (const year of [2, 0, 1]) {
    for (const i of [1, 2, 0]) {
      const n = 3 * year + i;
      assert.equal(align(a, year, keys[year]), a);
      for (const r of trials[n]) {
        const before = JSON.stringify(a);
        for (const x of [NaN, Infinity, '', null, r.solve + 0.1, r.solve - 1, r.solve + 1])
          assert.equal(attempt(a, n, x), a);
        const next = attempt(a, n, answer(r));
        assert.notEqual(a, next);
        assert.equal(JSON.stringify(a), before);
        a = restore(JSON.parse(JSON.stringify(next)));
        assert.deepEqual(a, next);
      }
      assert.equal(attempt(a, n, answer(trials[n][2])), a);
    }
    assert.equal(lanterns(a, year), 3);
    const sum = a.trails.slice(3 * year, 3 * year + 3).reduce((s, t) => s + t[2], 0);
    assert.equal(align(a, year, sum + 1), a);
    assert.equal(align(a, year, '' + sum), a);
    a = align(a, year, sum);
    assert.equal(align(a, year, sum), a);
    assert.equal(a.lens[year], sum);
    assert.deepEqual(restore(a), a);
  }
  assert.equal(completed(a), 3);
  assert.equal(align(a, 3, undefined), a);
});
test('Invalid saved readings cannot skip an island, forge a bearing, or overwrite options', () => {
  const bad = restore({
    lens: keys,
    trails: [[16, 99, 68], null, [55, 72, 165], true, ''],
    ports: [42, 2.1, 1],
    sound: 'false',
    still: 1,
    bold: {},
  });
  assert.equal(completed(bad), 0);
  assert.deepEqual(bad.trails[0], [16]);
  assert.deepEqual(bad.trails[2], [55, 72, 165]);
  assert.deepEqual(bad.ports, [0, 0, 1]);
  assert.deepEqual([bad.sound, bad.still, bad.bold], [true, false, false]);
  for (const nonsense of [null, false, '', {}, 2, undefined, { trails: 'z' }])
    assert.deepEqual(restore(nonsense), restore());
  for (const n of [undefined, NaN, null, 1.2, -1, 9]) assert.equal(attempt(bad, n, 21), bad);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { drop, position, winning } from '../lib/flux.ts';
import { halls, plays, paths, proofAt, season, matchGrid, finished, rival } from '../lib/podium.ts';

// Independent game tree: play out every legal defence. No fork shortcuts.
const columns = [0, 1, 2, 3, 4, 5, 6];
function works(grid, x, turns) {
  const ours = drop(grid, x, 1);
  if (!ours) return false;
  if (winning(ours)) return true;
  if (turns === 1 || !ours.includes(0)) return false;
  return columns.every((y) => {
    const theirs = drop(ours, y, 2);
    if (!theirs) return true;
    if (winning(theirs) || !theirs.includes(0)) return false;
    return columns.some((z) => works(theirs, z, turns - 1));
  });
}
const wins = [
  '3040201',
  '4331414',
  '3364441035255',
  '523233221144431',
  '5042554223332',
  '03333425644522243203121',
];
const solutions = [
  '426',
  '312',
  '433',
  '223',
  '333',
  '656',
  '30340',
  '35363',
  '63443',
  '54433',
  '43324',
  '53556',
];
test('Combinations require exactly the advertised number of turns against every defence', () => {
  assert.equal(plays.length, 12);
  for (const [i, { seed, turns }] of plays.entries()) {
    const grid = position(seed).grid;
    const legal = columns.filter((x) => works(grid, x, turns));
    assert.deepEqual(legal, paths(grid, turns));
    assert.equal(legal.length, 1);
    assert.deepEqual(
      columns.filter((x) => works(grid, x, turns - 1)),
      [],
    );
    assert.equal(solutions[i].length, 2 * turns - 1);
    for (let n = 0; n < solutions[i].length; n++)
      assert.equal(finished(proofAt(i, solutions[i].slice(0, n))), 0);
    assert.equal(finished(proofAt(i, solutions[i])), 1);
    assert.equal(proofAt(i, solutions[i] + '0'), null);
    assert.equal(proofAt(i, String((legal[0] + 1) % 7)), null);
  }
  assert.deepEqual(paths(position('').grid, 10), []);
});
test('Six home courts have legal, repeatable gold medal routes and reject changes to the opponent', () => {
  assert.equal(halls.length, 6);
  for (const [i, home] of halls.entries()) {
    const trace = wins[i];
    assert.ok(trace.length <= home.par * 2);
    for (let n = 0; n < trace.length; n++) {
      const g = matchGrid(i, trace.slice(0, n));
      assert.equal(finished(g), 0);
      if (n % 2) assert.equal(rival(i, g), Number(trace[n]));
    }
    const final = matchGrid(i, trace);
    assert.equal(finished(final), 1);
    assert.equal(rival(i, final), -1);
    assert.equal(matchGrid(i, trace + '0'), null);
    assert.equal(matchGrid(i, trace[0] + ((Number(trace[1]) + 1) % 7)), null);
  }
});
test('Damaged saves cannot unlock later venues or insert unplayed combinations', () => {
  const data = { best: wins, current: wins, puzzles: solutions, single: '1'.repeat(12) };
  assert.deepEqual(season(data), data);
  const a = structuredClone(data);
  a.best[1] = '6'.repeat(42);
  a.puzzles[7] = 'x';
  a.single = '9';
  const restored = season(a);
  assert.deepEqual(restored.best, [wins[0], '', '', '', '', '']);
  assert.ok(restored.current.slice(2).every((m) => m === ''));
  assert.equal(restored.puzzles[7], '');
  assert.equal(restored.single, '0'.repeat(12));
  for (const data of [null, undefined, 123, {}, [], { current: [{}], best: [[]], puzzles: [true] }])
    assert.deepEqual(season(data), season());
});

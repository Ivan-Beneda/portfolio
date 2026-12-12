import test from 'node:test';
import assert from 'node:assert/strict';
import { shortest, decode, encode, levels, move, solved } from '../lib/crates.ts';
import { runner, runTick, lander, flyTick, track, runnerX, sites } from '../lib/arcade.ts';
import { opponent, drop, empty, winning } from '../lib/flux.ts';
import { replay } from '../lib/replay.ts';

for (const [stage, code] of levels.entries())
  test('map ' + (stage + 1) + ' has a complete shortest replay', () => {
    let board = decode(code);
    assert.equal(encode(board), code);
    const path = shortest(board);
    assert.ok(path?.length);
    for (const key of path) board = move(board, Number(key));
    assert.ok(solved(board));
    assert.equal(replay('crates', stage, path), 1000 - path.length);
    assert.equal(replay('crates', stage, path.slice(1)), null);
    assert.equal(replay('crates', stage, path + '0'), null);
  });
test('reject invalid, unbounded and deadlocked puzzles', () => {
  assert.equal(decode('bad'), null);
  assert.equal(decode('_' + levels[0].slice(1)), null);
  assert.equal(decode(levels[0].replace('b', 'p')), null);
  assert.equal(shortest(decode(levels[0].replace('b', '_').replace('_', 'b'))), null);
});
test('runner cannot jump three times', () => {
  const s = runner();
  runTick(s, true);
  runTick(s, true);
  const v = s.vy;
  runTick(s, true);
  assert.ok(s.vy > v);
  assert.equal(s.jumps, 2);
});
test('runner can finish and has a deterministic result', () => {
  let s = runner(),
    keys = '';
  while (!s.done) {
    const hit = track.hazards.find((h) => h.x > s.scroll + runnerX);
    const jump = s.jumps === 0 && hit && hit.x - s.scroll - runnerX < (4.5 + s.tick / 1100) * 13;
    runTick(s, !!jump);
    keys += jump ? '1' : '0';
  }
  assert.ok(s.win, 'stopped at ' + s.scroll);
  assert.equal(replay('ember', 0, keys), s.score);
  assert.equal(replay('ember', 0, keys + '0'), null);
});
test('a passive run fails and cannot continue', () => {
  let s = runner();
  while (!s.done) runTick(s, false);
  assert.ok(!s.win);
  assert.equal(replay('ember', 0, '0'.repeat(s.tick)), s.score);
  assert.equal(replay('ember', 0, '0'.repeat(s.tick + 1)), null);
});
for (const [stage, site] of sites.entries())
  test('ship can dock at site ' + (stage + 1), () => {
    let s = lander(stage),
      keys = '';
    while (!s.done) {
      const error = site.pad - s.x;
      const target = Math.min(3.35, Math.max(-3.35, error * 0.049));
      const dx = target - s.vx;
      const fall = Math.min(Math.abs(error) > 50 ? 1.12 : 2.6, 0.68 + (380 - s.y) * 0.04);
      let key = (s.vy > fall ? 1 : 0) + (dx > 0.08 ? 4 : dx < -0.08 ? 2 : 0);
      flyTick(s, key);
      keys += key;
    }
    assert.ok(s.win, JSON.stringify(s));
    assert.equal(replay('luna', stage, keys), s.score);
    assert.equal(replay('luna', stage, keys + '0'), null);
  });
test('AI blocks threats, takes immediate wins and never chooses full columns', () => {
  for (const player of [1, 2]) {
    let g = empty();
    for (let i = 0; i < 3; i++) g = drop(g, 0, player);
    assert.equal(opponent(g, 2), 0);
    assert.ok(winning(drop(g, 0, player)));
    for (let i = 3; i < 6; i++) g = drop(g, 0, 3 - player);
    assert.equal(drop(g, 0, 1), null);
    assert.notEqual(opponent(g, 2), 0);
  }
});
test('Flux rejects extra turns after a verified win', () => {
  assert.equal(replay('flux', 0, '0000'), 96);
  assert.equal(replay('flux', 0, '00000'), null);
});
test('diagonal wins and false row wrap', () => {
  const g = empty();
  for (const i of [35, 29, 23, 17]) g[i] = 2;
  assert.ok(winning(g));
  const h = empty();
  for (const i of [33, 34, 35, 36]) h[i] = 1;
  assert.equal(winning(h), undefined);
});
test('reject invalid or incomplete inputs', () => {
  for (const [name, stage, m] of [
    ['flux', 0, '333'],
    ['flux', 0, '7'],
    ['ember', 1, '0'],
    ['ember', 0, '0'],
    ['luna', 0, '0'.repeat(9999)],
    ['luna', 0, '0'.repeat(142)],
    ['crates', 0, '00'],
    ['bad', 1, '1'],
    ['crates', 0, {}],
    ['flux', -1, '7'],
  ])
    assert.equal(replay(name, stage, m), null);
});

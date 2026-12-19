import test from 'node:test';
import assert from 'node:assert/strict';
import { levels, decode, shortest, solved, move } from '../lib/crates.ts';
import {
  fromXSB,
  toXSB,
  trace,
  deadCells,
  paintCells,
  reflect,
  rotateMap,
  walk,
} from '../lib/trails.ts';

test('Sixteen original levels, their transformations and text exports preserve shortest distances', () => {
  assert.equal(levels.length, 16);
  for (const code of levels) {
    const start = decode(code);
    const p = shortest(start),
      plan = trace(start, p);
    assert.equal(fromXSB(toXSB(code)), code);
    assert.equal(fromXSB(toXSB(code).replaceAll('\n', '\r\n').replaceAll(' ', '-')), code);
    assert.equal(rotateMap(rotateMap(rotateMap(rotateMap(code)))), code);
    assert.equal(reflect(reflect(code)), code);
    assert.equal(shortest(decode(rotateMap(code))).length, p.length);
    assert.equal(shortest(decode(reflect(code))).length, p.length);
    assert.equal(plan.solution.replace(/[a-z]/g, '').length, plan.pushes);
    assert.equal(plan.frames.length, p.length + 1);
    assert.equal(solved(decode(plan.frames.at(-1))), true);
  }
  assert.equal(trace(decode(levels[0]), '11').solution, 'RR');
});
test('Dead squares cannot invalidate any step of a valid solution', () => {
  for (const level of levels) {
    const bad = deadCells(level);
    let b = decode(level);
    for (const step of shortest(b)) {
      b = move(b, +step);
      for (const cell of b.boxes) assert.equal(bad.has(cell), false);
    }
  }
  assert.equal(deadCells(levels[0]).has(8), true);
  assert.equal(deadCells(levels[0]).has(24), false);
});
test('Walking paths never push crates and a new player leaves their old goal intact', () => {
  let b = decode(levels[0]);
  assert.equal(walk(b, b.boxes[0]), null);
  const p = walk(b, 25);
  assert.equal(p.length, 4);
  const next = trace(b, p).board;
  assert.equal(next.player, 25);
  assert.deepEqual(next.boxes, b.boxes);
  const goal = paintCells(levels[0], [26], 'P');
  assert.equal(paintCells(goal, [9, 15], 'p')[26], 'o');
  assert.equal(paintCells(levels[0], [0, 7, 48, -1, 50, 14], '_'), levels[0]);
});
test('Invalid imports and malformed maps fail before editing', () => {
  for (const text of [
    'hello',
    toXSB(levels[0]).replace('@', '!'),
    toXSB(levels[0]).replace('#', '.'),
    '#'.repeat(65535),
    toXSB(levels[0]) + toXSB(levels[1]),
  ])
    assert.equal(fromXSB(text), null);
  assert.throws(() => toXSB('X'));
});

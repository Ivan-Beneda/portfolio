// An independent move-layer oracle. 25 interior bits, no push graph,
// assignment bound, game movement routine, or reverse dead-square pruning.
import test from 'node:test';
import assert from 'node:assert/strict';
import { alternatives, blueprint, readMoves, exercises } from '../lib/level-options.ts';
import { levels, shortest, decode, encode, solved } from '../lib/crates.ts';
import { trace, toXSB, fromXSB, reflect, rotateMap } from '../lib/trails.ts';

function census(code) {
  let walls = 0,
    crates = 0,
    goals = 0,
    player = -1;
  for (let i = 0; i < 25; i++) {
    const c = code[8 + Math.floor(i / 5) * 7 + (i % 5)];
    if (c === 'X') walls |= 1 << i;
    if ('bB'.includes(c)) crates |= 1 << i;
    if ('oBP'.includes(c)) goals |= 1 << i;
    if ('pP'.includes(c)) player = i;
  }
  function advance(cell, d) {
    const y = Math.floor(cell / 5) + d[0],
      x = (cell % 5) + d[1],
      i = 5 * y + x;
    return y < 0 || y >= 5 || x < 0 || x >= 5 || walls & (1 << i) ? -1 : i;
  }
  const adjacent = Array.from({ length: 25 }, (_, i) =>
    [
      [1, 0],
      [0, -1],
      [0, 1],
      [-1, 0],
    ].map((d) => advance(i, d)),
  );
  let layer = new Map([[crates * 32 + player, 0]]),
    upper = Infinity;
  const seen = new Map(layer),
    pairs = [];
  for (let moves = 0; layer.size; moves++) {
    const next = new Map();
    let value = Infinity;
    for (const [id, pushes] of layer) {
      if (pushes >= upper) continue;
      const boxes = id >>> 5,
        pos = id & 31;
      if (boxes === goals) {
        value = Math.min(value, pushes);
        continue;
      }
      for (let d = 0; d < 4; d++) {
        const adjacentCell = adjacent[pos][d];
        if (adjacentCell < 0) continue;
        let mask = boxes,
          n = pushes;
        if (boxes & (1 << adjacentCell)) {
          const beyond = adjacent[adjacentCell][d];
          if (beyond < 0 || boxes & (1 << beyond)) continue;
          n++;
          mask ^= (1 << adjacentCell) | (1 << beyond);
        }
        const key = mask * 32 + adjacentCell;
        if (n >= (seen.get(key) ?? Infinity)) continue;
        next.set(key, n);
        seen.set(key, n);
      }
    }
    if (value < upper) {
      upper = value;
      pairs.push([moves, value]);
    }
    layer = next;
  }
  return pairs;
}
function verify(code) {
  const board = decode(code);
  const a = alternatives(board),
    result = a.routes.map((r) => [r.path.length, r.pushes]);
  assert.deepEqual(result, census(code), code);
  assert.equal(shortest(board)?.length ?? null, result[0]?.[0] ?? null, code);
  for (const route of a.routes) {
    const replay = trace(board, route.path);
    assert.ok(solved(replay.board));
    assert.equal(readMoves(board, replay.solution), route.path);
    assert.equal(replay.pushes, route.pushes);
    assert.ok(route.pushes >= a.survey.minimum);
  }
  assert.equal(encode(board), code);
  return result;
}
test('Sixteen depots and six editor exercises agree with a separate step-by-step search', () => {
  for (const code of [...levels, ...exercises.map((x) => x.map)]) verify(code);
});
test('Three crates give four genuinely different optima under all eight symmetries', () => {
  let map = exercises[0].map;
  for (let i = 0; i < 4; i++) {
    for (const code of [map, reflect(map)]) {
      assert.deepEqual(verify(code), [
        [17, 9],
        [18, 7],
        [20, 5],
        [24, 3],
      ]);
      assert.equal(fromXSB('\ufeff' + toXSB(code).replaceAll('\n', '\r\n')), code);
    }
    map = rotateMap(map);
  }
});
test('A corner, competing destinations and a frozen pair need different explanations', () => {
  const models = ['corner', 'tie', 'jam'].map((key) =>
    decode(exercises.find((e) => e.key === key).map),
  );
  assert.deepEqual(
    models.map((b) => alternatives(b).reason),
    ['dead', 'conflict', 'blocked'],
  );
  assert.deepEqual(blueprint(models[0]).dead, [8]);
  const tie = blueprint(models[1]);
  assert.ok(tie.table.every((row) => row.some((n) => n >= 0)));
  assert.equal(tie.minimum, null);
  assert.equal(blueprint(models[2]).minimum, 4);
});
test('Walk notation proves which steps pushed, and must stop on completion', () => {
  const first = decode(levels[0]);
  assert.equal(readMoves(first, ' R\nR '), '11');
  for (const str of ['', 'R', 'rR', 'RRl', 'X', 'R'.repeat(65537), null])
    assert.equal(readMoves(first, str), null);
  const won = trace(first, '11').board;
  assert.equal(readMoves(won, ''), '');
  assert.deepEqual(verify(encode(won)), [[0, 0]]);
  assert.equal(decode(exercises[0].map.replace('_', 'b').replace('_', 'o')), null);
});
test('Generated maps include three crates, inaccessible floor, and goals under crates', () => {
  let seed = 7623881;
  const roll = (max) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed * (max / 4294967296));
  };
  const count = Number(process.env.LEVEL_CASES || 72);
  for (let n = 0; n < count; n++) {
    const rows = [...levels[0].replace(/[opb]/g, '_')];
    const place = (tile) => {
      const free = rows.flatMap((c, i) => (c === '_' ? [i] : []));
      rows[free[roll(free.length)]] = tile;
    };
    for (let i = roll(7); i > 0; i--) place('X');
    place('p');
    for (let i = 0; i < 1 + (n % 3); i++) {
      if (roll(5) === 0) place('B');
      else {
        place('b');
        place('o');
      }
    }
    verify(rows.join(''));
  }
});

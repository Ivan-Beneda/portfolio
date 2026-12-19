import test from 'node:test';
import assert from 'node:assert/strict';
import {
  position,
  drills,
  answers,
  threats,
  evaluateMove,
  drop,
  winning,
  order,
} from '../lib/flux.ts';
import { replay } from '../lib/replay.ts';

for (const [i, d] of drills.entries()) {
  test('Tactic ' + (i + 1) + ' has exactly one legal solution with concrete follow-up', () => {
    assert.equal(d.moves.length % 2, 0);
    const { grid } = position(d.moves);
    assert.equal(winning(grid), undefined);
    const a = answers(grid, d.goal);
    assert.equal(a.length, 1);
    const chosen = evaluateMove(grid, a[0]);
    assert.ok(chosen[d.goal]);
    if (d.goal === 'win') assert.equal(chosen.next[winning(chosen.next)[0]], 1);
    if (d.goal === 'block') {
      assert.equal(threats(grid, 2).length, 1);
      assert.equal(threats(chosen.next, 2).length, 0);
    }
    if (d.goal === 'fork')
      for (const reply of order) {
        const response = drop(chosen.next, reply, 2);
        if (!response) continue;
        assert.equal(winning(response), undefined);
        assert.ok(threats(response, 1).length > 0);
      }
  });
}
test('Hard mode is replayed with four plies by the server, existing CPU games retain their original rules', () => {
  const fixtures = ['0000', '1513345531464', '033264223011'];
  for (const [rank, game] of fixtures.entries()) {
    assert.equal(replay('flux', rank, game), 100 - game.length);
    assert.equal(replay('flux', rank, game + '0'), null);
  }
  assert.equal(replay('flux', 3, '0000'), null);
  assert.throws(() => position('01010101'));
  assert.throws(() => position('0000000'));
});

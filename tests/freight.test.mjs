import test from 'node:test';
import assert from 'node:assert/strict';
import {
  approach,
  checkRoute,
  coordinate,
  crossings,
  delivered,
  dispatch,
  haul,
  lostGround,
  mill,
  replay,
} from '../lib/funicular.ts';

// A deliberately separate rules implementation. Use coordinates, a queue of
// arrays and no pruning. The game solver uses arithmetic keys and dead squares.
function trial(m, who, choice) {
  const next = who.slice(),
    [hand, red, blue] = who;
  if (m.docks[0] === red && m.docks[1] === blue) return null;
  if (choice >= 4) {
    const stops = m.stops[choice - 4];
    if (!stops) return null;
    const riders = who.filter((k) => stops.includes(k));
    if (riders.length !== 1) return null;
    next[who.indexOf(riders[0])] = stops.find((k) => k !== riders[0]);
  } else {
    let x = hand % 7,
      y = Math.floor(hand / 7);
    const [dx, dy] = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ][choice];
    x += dx;
    y += dy;
    if (x < 0 || y < 0 || x > 6 || y > 6) return null;
    next[0] = y * 7 + x;
    const idx = who.indexOf(next[0]);
    if (idx > 0) {
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x > 6 || y > 6) return null;
      next[idx] = y * 7 + x;
    }
  }
  if (new Set(next).size !== 3 || !next.filter((v) => v !== 49).every((k) => m.walkable[k]))
    return null;
  return next;
}
const expected = [6, 12, 6, 11, 8, 16, 15, 23, 25, 28, 22, 26, 52, 43, 59, 58];

test('the 16 freight runs have independent shortest-path witnesses', () => {
  assert.equal(crossings.length, 16);
  for (const [stage, m] of crossings.entries()) {
    const first = [m.enter.porter, m.enter.red, m.enter.blue];
    const queue = [[first, 0]],
      seen = new Set([first.join('/')]);
    let best;
    for (let i = 0; i < queue.length; i++) {
      const [who, dist] = queue[i];
      if (who[1] === m.docks[0] && who[2] === m.docks[1]) {
        best = dist;
        break;
      }
      for (let action = 0; action < 6; action++) {
        const n = trial(m, who, action);
        const key = n?.join('/');
        if (!n || seen.has(key)) continue;
        seen.add(key);
        queue.push([n, dist + 1]);
      }
    }
    assert.equal(best, expected[stage], m.title[1]);
    const path = dispatch(m);
    assert.equal(path?.length, best);
    let current = m.enter;
    const dead = m.docks.map((k) => (k > 48 ? new Set() : lostGround(m, k)));
    for (const [j, key] of Array.from(path).entries()) {
      const who = [current.porter, current.red, current.blue];
      for (let action = 0; action < 6; action++) {
        const v = haul(m, current, action);
        assert.deepEqual(v ? [v.porter, v.red, v.blue] : null, trial(m, who, action));
      }
      assert.ok(!dead[0].has(current.red) && !dead[1].has(current.blue));
      current = haul(m, current, Number(key));
      assert.ok(current);
      if (j === Math.floor(path.length / 2))
        assert.equal(dispatch(m, current)?.length, path.length - j - 1);
    }
    assert.ok(delivered(m, current));
    assert.equal(dispatch(m, current), '');
    assert.equal(replay(m, path).state.porter, current.porter);
    assert.equal(checkRoute(m, path, true), path);
    assert.equal(checkRoute(m, path.slice(1), true), '');
    assert.equal(replay(m, path + '0'), null);
    assert.ok(replay(m, path).rings > 0);
  }
});
test('simultaneous occupancy, walking and the gap between opposite edges', () => {
  const m = crossings[4];
  const [a, b] = m.stops[0];
  const blocked = { ...m.enter, red: a, blue: b };
  assert.equal(haul(m, blocked, 4), null);
  assert.equal(haul(m, { ...m.enter, porter: 6 }, 1), null);
  assert.equal(haul(m, { ...m.enter, porter: 7 }, 3), null);
  assert.equal(haul(m, { ...m.enter, porter: 5, blue: 6 }, 1), null);
  assert.equal(approach(m, blocked, blocked.red), null);
  const cross = crossings[0];
  assert.equal(approach(cross, cross.enter, 26), '1111');
  assert.equal(approach(cross, cross.enter, cross.enter.porter), '');
  const impasse = crossings[2];
  assert.equal(approach(impasse, impasse.enter, 26), null);
  assert.equal(dispatch(impasse, { ...impasse.enter, red: 0 }), null);
  assert.equal(coordinate(48), 'G7');
});
test('local bookmarks and maps reject malformed input before playback', () => {
  const m = crossings[3];
  for (const input of ['X', '00V', '0'.repeat(4097), '💥', null, {}, [], 1, '9']) {
    assert.equal(checkRoute(m, input), '');
  }
  assert.equal(checkRoute(m, '000'), '000');
  assert.equal(checkRoute(m, '000', true), '');
  for (const d of [-1, 8, 1.3, NaN]) assert.equal(haul(m, m.enter, d), null);
  const point = (...args) => mill(['X', 'Example'], ['a', 'b'], ...args);
  assert.throws(() => point('A1 E9', 'A5', [2], [4]));
  assert.throws(() => point('A2 B1', 'F6', [4], [4]));
  assert.throws(() => point('A2 B1', 'F6', [1, 1], [4]));
  assert.throws(() => point('A2 B1', 'F6', [1], [4], 'F1'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  paths,
  posts,
  surveys,
  samplingStart,
  postStart,
  sampleTick,
  postTick,
  grades,
  readMedals,
  openRoute,
  governor,
  lampCount,
} from '../lib/campaigns.ts';
import { approachTape, postTape } from './campaign-inputs.mjs';

test('Every trail can be completed in one go with all three lamps', () => {
  for (let i = 0; i < posts.length; i++) {
    const s = postStart(i);
    const tape = postTape(i);
    for (const key of tape) {
      postTick(s, key);
      if (paths[i].ticks.slice(1, -1).includes(s.tick)) {
        assert.equal(s.saveAt, s.tick);
        assert.equal(s.jumps, 0);
      }
    }
    assert.equal(s.win, true);
    assert.equal(s.tick, paths[i].end);
    assert.equal(s.lights, 7);
    assert.equal(s.taken.size, paths[i].gems.length);
    assert.equal(grades(s), 3);
    const score = s.score;
    postTick(s, 2);
    assert.equal(s.score, score);
    const still = postStart(i);
    for (const key of tape) postTick(still, 0);
    assert.ok(still.done && !still.win && still.fault);
  }
  assert.equal(lampCount(0b101), 2);
});
test('Both branches lead to the pass. Data from a newer or corrupt save cannot forge a medal', () => {
  let medals = readMedals(false, 'anything');
  assert.equal(openRoute(false, 0, medals), true);
  assert.equal(openRoute(false, 1, medals), false);
  assert.equal(openRoute(true, -1, medals), false);
  assert.deepEqual(readMedals(false, [4, -1, 1.1, null, '3', 3, 2, 1]), [0, 0, 0, 0, 0, 3, 2]);
  assert.equal(openRoute(true, 6, medals), false);
  for (const a of [1, 2])
    for (const b of [4, 5]) {
      medals = readMedals(false, []);
      for (const i of [0, a, 3, b, 6]) {
        assert.ok(openRoute(false, i, medals));
        medals[i] = 2;
      }
    }
});
test('An unavailable jump is queued briefly and fires on the first grounded tick', () => {
  const s = postStart(0);
  postTick(s, 1);
  postTick(s, 1);
  while (s.y < 377) postTick(s, 0);
  postTick(s, 1);
  postTick(s, 0);
  assert.ok(s.vy < 0 && s.jumps === 1);
});
test('Each survey has a manual and a rate-hold solution. An empty flight fails.', () => {
  for (let i = 0; i < surveys.length; i++) {
    const empty = samplingStart(i);
    while (!empty.done) sampleTick(empty, 0);
    assert.ok(!empty.win);
    const tape = approachTape(i);
    for (const hold of [true, false]) {
      const s = samplingStart(i);
      for (let j = 0; !s.done; j++) {
        const key = hold ? governor(s, (tape[j] ?? 0) & 6) : (tape[j] ?? 0);
        const before = s.fuel;
        sampleTick(s, key);
        assert.ok(s.fuel <= before && s.fuel >= 0);
      }
      assert.equal(s.signals, s.survey.rings.length);
      assert.equal(s.win, true);
      assert.equal(grades(s), 3);
    }
  }
});
test('A soft landing does not replace a missed measurement', () => {
  const s = samplingStart(2);
  s.x = s.site.pad;
  s.y = 378;
  s.vy = 0.6;
  for (let i = 0; i < 8; i++) sampleTick(s, 0);
  assert.ok(s.done && s.landed && !s.win && s.score === 0);
  assert.equal(grades(s), 0);
  assert.throws(() => samplingStart(30));
  assert.throws(() => postStart(-1));
});

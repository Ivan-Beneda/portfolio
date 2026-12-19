import test from 'node:test';
import assert from 'node:assert/strict';
import { runner, lander, runTick, flyTick, runnerX, track, sites } from '../lib/arcade.ts';
import {
  sections,
  practiceStart,
  runSection,
  sectionAt,
  approach,
  trajectory,
  flightTrace,
  rewindIndex,
} from '../lib/training.ts';

test('Each practice section uses the live course at identical speed and is playable from rest', () => {
  const full = runner();
  for (let i = 0; i < 4; i++) {
    const s = practiceStart(i);
    assert.equal(s.tick, full.tick);
    assert.equal(s.scroll, full.scroll);
    assert.equal(sectionAt(s.tick), i);
    while (!s.done) {
      const h = track.hazards.find((h) => h.x > s.scroll + runnerX);
      const jump = !!h && !s.jumps && h.x - s.scroll - runnerX < (4.5 + s.tick / 1100) * 13;
      runSection(s, jump, i);
      runTick(full, jump);
      assert.equal(s.scroll, full.scroll);
      assert.equal(s.y, full.y);
    }
    assert.equal(s.win, true);
    assert.equal(s.tick, sections[i + 1]);
  }
  assert.ok(full.win);
  assert.throws(() => practiceStart(4));
});
test('Jump guide follows the same fixed-step rules and never collects a gem in the live state', () => {
  const actor = runner();
  for (let i = 0; i < 112; i++) runTick(actor, false);
  const clone = structuredClone(actor);
  const points = trajectory(actor);
  assert.deepEqual(actor, clone);
  for (let i = 0; i < 60 && !clone.done; i++) {
    runTick(clone, i === 0);
    if (!clone.jumps) break;
  }
  assert.equal(points.at(-1).y, clone.y);
  assert.ok(clone.taken.size > actor.taken.size);
});
test('Brake projection matches 90 real steps at every landing site and for every input mask', () => {
  for (let stage = 0; stage < sites.length; stage++)
    for (let m = 0; m < 8; m++) {
      const ship = lander(stage);
      for (let n = 0; n < 65; n++) flyTick(ship, 0);
      const a = structuredClone(ship),
        path = flightTrace(ship, m);
      assert.deepEqual(ship, a);
      for (let n = 0; n < 90 && !a.done; n++) flyTick(a, m);
      assert.equal(path.at(-1).x, a.x);
      assert.equal(path.at(-1).y, a.y);
      assert.equal(path.at(-1).hit, a.done && !a.win);
    }
});
test('Post-flight advice distinguishes drift, fall, fast lateral velocity and a missed pad', () => {
  const s = lander(0);
  assert.equal(approach({ ...s, x: 3 }).reason, 'drift');
  assert.equal(approach({ ...s, x: 300 }).reason, 'target');
  assert.equal(approach({ ...s, vy: 4 }).reason, 'fall');
  assert.equal(approach({ ...s, vx: -2 }).reason, 'side');
  assert.equal(approach({ ...s, win: true }).reason, 'safe');
  assert.equal(rewindIndex(119), 0);
  assert.equal(rewindIndex(200), 80);
});

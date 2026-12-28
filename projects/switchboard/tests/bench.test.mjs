import test from 'node:test';
import assert from 'node:assert/strict';
import {
  begin,
  step,
  par,
  score,
  JOBS,
  PARTS,
  SETTINGS,
  job,
  leds,
  nextIssue,
  detect,
  bios,
  canLoad,
  busy,
  powered,
  saveForLater,
} from '../src/logic.mjs';
import { readProgress, writeProgress, LOCAL } from '../src/progress.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const act = (s, type, patch) => step(s, { type, patch });
function settle(s) {
  for (let i = 0; i < 18 && busy(s); i++) s = act(s, 'tick');
  assert.equal(busy(s), false);
  return s;
}
const start = (s) => settle(act(s, 'power'));
const testLoad = (s) => settle(act(s, 'load'));

test('Eight incomplete contracts exercise distinct first failures', () => {
  assert.equal(JOBS.length, 8);
  assert.deepEqual(
    JOBS.map((_, i) => nextIssue(begin(i + 1))),
    ['ram', 'eps', 'm2', 'power', 'fan', 'boot', 'gpu', 'eps'],
  );
  assert.equal(PARTS.length, 7);
  for (let i = 1; i <= 8; i++) {
    const s = testLoad(start(begin(i)));
    assert.ok(['halt', 'failed'].includes(s.phase));
  }
});
test('POST follows the physical checks and reports only the first hard stop', () => {
  let s = start(begin(8));
  for (const [issue, patch, lamps] of [
    ['eps', { eps: true }, ['fail', '', '', '']],
    ['ram', { ram: 'pair' }, ['pass', 'fail', '', '']],
    ['gpu', { gpu: true }, ['pass', 'pass', 'fail', '']],
    ['fan', { fan: 'cpu' }, ['pass', 'pass', 'pass']],
    ['m2', { m2: 'A' }, ['pass', 'pass', 'pass', 'fail']],
  ]) {
    assert.equal(s.issue, issue);
    assert.deepEqual(leds(s), lamps);
    s = start(act(act(s, 'power'), 'fit', patch));
  }
  assert.equal(s.issue, 'boot');
  assert.ok(bios(s));
  assert.equal(s.hw.power, false);
});
test('Power interlock and firmware guard refuse illegal patches atomically', () => {
  const off = begin(1),
    cold = JSON.stringify(off);
  const live = start(off);
  for (const [type, patch] of [
    ['fit', { ram: 'pair' }],
    ['firmware', { profile: 'quiet' }],
    ['load'],
    ['close'],
  ]) {
    assert.equal(act(live, type, patch), live);
  }
  for (const fields of [
    { fan: 'x' },
    null,
    { boot: 'sata' },
    { ram: 'single', profile: 'boost' },
    { sata: '2' },
    { constructor: 9 },
    [],
  ])
    assert.equal(act(off, 'fit', fields), off);
  assert.equal(JSON.stringify(off), cold);
  assert.deepEqual(leds(act(live, 'power')), []);
});
test('BIOS reports the missing device and prevents a new boot selection for a missing volume', () => {
  const s = start(begin(4));
  assert.equal(s.issue, 'power');
  assert.equal(bios(s), true);
  assert.equal(detect(s).sata, false);
  assert.equal(act(s, 'firmware', { boot: 'sata' }), s);
  const fresh = act(s, 'firmware', { profile: 'boost' });
  assert.equal(fresh.phase, 'post');
  assert.equal(fresh.changes, 1);
});
test('Combined socket displaces SATA 1, but only with the SATA module', () => {
  let s = begin(3);
  assert.deepEqual([detect(s).m2, detect(s).sata], [false, true]);
  s = act(s, 'fit', { m2: 'A' });
  assert.deepEqual([detect(s).m2, detect(s).sata], [true, false]);
  s = testLoad(start(s));
  assert.equal(s.phase, 'failed');
  assert.equal(s.issue, 'share');
  assert.equal(detect(act(begin(1), 'fit', { m2: 'A', sata: 1 })).total, 2);
  assert.equal(detect(act(begin(1), 'fit', { m2: 'B', sata: 1 })).total, 2);
});
test('Thermal cutout and quiet curve require separate observations', () => {
  let s = begin(5);
  s = act(s, 'fit', { fan: 'cpu' });
  s = start(s);
  s = settle(act(s, 'firmware', { profile: 'quiet' }));
  s = testLoad(s);
  assert.equal(s.issue, 'air');
  assert.ok(s.samples.length < 12);
  assert.ok(s.samples.at(-1).degrees >= 90);
  let highFan = start(act(begin(5), 'fit', { fan: 'cpu', air: 'out' }));
  assert.equal(testLoad(highFan).issue, 'noise');
  const ready = settle(act(highFan, 'firmware', { profile: 'quiet' }));
  const graded = testLoad(ready);
  assert.equal(graded.phase, 'passed');
  assert.deepEqual(graded.samples.at(-1), { degrees: 76, rpm: 1250 });
  assert.equal(graded.samples.length, 12);
});
test('Unique hints, optional diagnoses, over-repair and signed tickets', () => {
  let s = begin(1);
  s = act(act(s, 'hint'), 'hint');
  assert.equal(s.helped.length, 1);
  s = act(s, 'fit', { ram: 'single' });
  s = testLoad(start(s));
  assert.equal(s.issue, 'single');
  assert.equal(score(s), 0);
  s = act(act(s, 'power'), 'fit', { ram: 'pair' });
  const good = testLoad(start(s));
  assert.equal(score(good), 93);
  assert.equal(act(good, 'power'), good);
  const closed = act(good, 'close');
  assert.equal(powered(closed), false);
  for (const action of ['power', 'load', 'tick', 'hint', 'fit', 'firmware', 'close'])
    assert.equal(act(closed, action), closed);
});
test('Snapshot excludes runtime circuitry, validates types and resets power safely', () => {
  const active = start(begin(4)),
    copy = saveForLater(active);
  assert.equal('phase' in copy, false);
  assert.equal('samples' in copy, false);
  const resumed = begin(4, copy);
  assert.equal(resumed.phase, 'off');
  assert.deepEqual(resumed.hw, active.hw);
  const bogus = begin(-2, {
    hw: { sata: '99', air: 'breeze' },
    changes: -30,
    helped: [{}, 'eps', 'eps'],
  });
  assert.equal(bogus.id, 1);
  assert.equal(bogus.hw.sata, 2);
  assert.equal(bogus.changes, 0);
  assert.deepEqual(bogus.helped, ['eps']);
});
test('Storage denial, corrupted records and invalid settings leave it playable', () => {
  globalThis.localStorage = {
    getItem() {
      throw Error('offline');
    },
    setItem() {
      throw Error('offline');
    },
  };
  const offline = readProgress(false);
  assert.equal(offline.stored, false);
  assert.equal(offline.options.motion, false);
  assert.doesNotThrow(() => writeProgress(offline));
  let raw = JSON.stringify({
    current: 90,
    options: { quality: 'x', motion: 2 },
    saved: { 4: { hw: { ram: 'single' } } },
    best: [100, -14, true],
  });
  globalThis.localStorage = {
    getItem: () => raw,
    setItem: (k, v) => {
      assert.equal(k, LOCAL);
      raw = v;
    },
  };
  const data = readProgress(false);
  assert.equal(data.current, 1);
  assert.equal(data.options.motion, false);
  assert.equal(data.options.quality, 'normal');
  assert.equal(data.saved[4].hw.ram, 'single');
  assert.deepEqual(data.best, [100, 0, 0, 0, 0, 0, 0, 0]);
  data.current = 4;
  writeProgress(data);
  assert.equal(readProgress().current, 4);
  raw = '<<';
  assert.equal(readProgress().stored, false);
});
function combinations() {
  let output = [{}];
  for (const [k, values] of Object.entries(SETTINGS))
    output = output.flatMap((o) => values.map((v) => ({ ...o, [k]: v })));
  return output;
}
test('Exhaustive end conditions agree with independent acceptance checks and minimum edit counts', () => {
  const variants = combinations();
  assert.equal(variants.length, 3456);
  let evaluated = 0;
  for (let id = 1; id <= 8; id++) {
    const order = job(begin(id));
    let min = Infinity,
      accepted = 0;
    for (const hw of variants) {
      const result = testLoad(start(begin(id, { hw })));
      evaluated++;
      const m2 = order.drive === 'nvme' || hw.m2 === 'A';
      const archive = hw.power && (hw.sata === 2 || (hw.sata === 1 && order.drive === 'nvme'));
      const acceptedBySpec =
        hw.eps &&
        hw.gpu &&
        m2 &&
        archive &&
        hw.ram === 'pair' &&
        hw.fan === 'cpu' &&
        hw.air === 'out' &&
        hw.boot === order.system &&
        { boost: 59, quiet: 75, normal: 66 }[hw.profile] + order.offset <= order.cap &&
        (id !== 5 || hw.profile === 'quiet');
      assert.equal(result.phase === 'passed', acceptedBySpec, 'job ' + id + ' / ' + JSON.stringify(hw));
      if (!acceptedBySpec) continue;
      accepted++;
      const distance = Object.keys(hw).filter((k) => hw[k] !== order.initial[k]).length;
      min = Math.min(min, distance);
    }
    assert.ok(accepted > 0);
    assert.equal(min, par(begin(id)));
  }
  assert.equal(evaluated, 27648);
});
test('Blender library indexes all surfaces without invalid vertices or unknown materials', () => {
  const packed = readFileSync(new URL('../models/bench.sbz', import.meta.url));
  const model = JSON.parse(gunzipSync(packed));
  assert.equal(model.version, 1);
  assert.equal(Object.keys(model.assemblies).length, 18);
  for (const [verts, triangles] of model.geometry) {
    assert.equal(verts.length % 6, 0);
    assert.equal(triangles.length % 3, 0);
    assert.ok(verts.every((v) => Number.isSafeInteger(v)));
    assert.ok(triangles.every((n) => n >= 0 && n < verts.length / 6));
  }
  for (const [, parts] of Object.values(model.assemblies))
    for (const [mesh, color] of parts) {
      assert.ok(model.geometry[mesh]);
      assert.ok(model.palette[color]);
    }
});

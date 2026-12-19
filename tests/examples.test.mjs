import test from 'node:test';
import assert from 'node:assert/strict';
import { expedition, events, taskNames, attach, loanSnapshot, loanLink } from '../lib/examples.js';
import { parsePicks, shiftPick, pickPath } from '../lib/picks.js';
import { collection } from '../lib/projects.js';
import { crossingSound } from '../lib/crossing.js';

test('A field guide accepts textbook only after the visit. Each reward is independent and taken once', () => {
  let data = {};
  for (const grade of [7, 8, 9])
    for (const island of [0, 1, 2]) {
      const add = (kind) => expedition(data, grade, island, kind);
      assert.equal(add('book'), data);
      assert.equal(add('claim'), data);
      for (const event of ['pass', 'visit', 'book', 'claim']) {
        const fresh = add(event);
        assert.notEqual(fresh, data);
        data = fresh;
        assert.equal(add(event), data);
        assert.equal(expedition(data, 6, island, event), data);
        assert.equal(expedition(data, grade, 3, event), data);
      }
    }
  assert.equal(Object.keys(data).length, 9);
  assert.equal(Object.values(data).filter((x) => x === 15).length, 9);
  assert.deepEqual(events, ['visit', 'book', 'pass', 'claim']);
});

test('SATA cables fit in either order. The NVMe fastener follows lowering', () => {
  for (const [type, stages] of [
    ['sata', ['mount', 'data', 'power', 'boot']],
    ['sata', ['mount', 'power', 'data', 'boot']],
    ['m2', ['insert', 'lower', 'fix', 'boot']],
  ]) {
    let d = [];
    assert.equal(attach(type, d, 'boot'), d);
    assert.equal(attach(type, d, 'fix'), d);
    assert.equal(attach(type, d, 'power'), d);
    for (const op of stages) {
      const n = attach(type, d, op);
      assert.equal(n.length, d.length + 1);
      assert.equal(attach(type, n, op), n);
      d = n;
    }
    assert.deepEqual(d, stages);
    assert.equal(attach(type, d, 'error'), d);
  }
  assert.deepEqual(taskNames('constructor'), []);
});

test('Loan links contain only a demonstration stage, item index and duration', () => {
  for (const index of [0, 1, 2])
    for (const days of [3, 7, 14])
      for (const step of [1, 2, 3]) {
        const obj = { index, days, step };
        const url = new URL(loanLink(obj, true), 'https://example.test');
        assert.equal(url.searchParams.get('lang'), 'en');
        assert.deepEqual(loanSnapshot(url.searchParams.get('demo')), obj);
      }
  for (const s of ['0-7-0', '1-3-7', '-2-1-0', '3-7-1', '1-250-1', '2-14-1x', 'x', '<svg>'])
    assert.equal(loanSnapshot(s).step, 0);
});

test('Selection links reject invented project names, duplicates and overlong lists safely', () => {
  const projects = collection((s) => s);
  const valid = ['frame', 'numerion', 'loans', 'tune', 'cabin', 'pixels'];
  const order = parsePicks(valid.join(','), projects);
  assert.deepEqual(order, valid);
  assert.deepEqual(parsePicks('loans,loans,frame', projects), ['loans', 'frame']);
  for (const bad of [
    '__proto__',
    'frame,not-valid',
    'https://example.org',
    'clockwork,' + valid.join(','),
    null,
    'a'.repeat(181),
  ])
    assert.deepEqual(parsePicks(bad, projects), []);
  assert.deepEqual(shiftPick(order, 0, 1).slice(0, 2), ['numerion', 'frame']);
  assert.equal(shiftPick(order, 0, -1), order);
  assert.equal(shiftPick(order, 5, 1), order);
  assert.equal(pickPath(order, true), '/?lang=en&list=' + valid.join(','));
});

test('The bridge track fades both ends and leaves stereo headroom', () => {
  const out = crossingSound({
    createBuffer(count, size, sr) {
      assert.equal(count, 2);
      assert.equal(size / sr, 16);
      const data = [new Float32Array(size), new Float32Array(size)];
      return { getChannelData: (c) => data[c] };
    },
  });
  for (const key of [0, 1]) {
    const pcm = out.getChannelData(key);
    assert.ok(Math.abs(pcm[0]) < 1e-5 && Math.abs(pcm.at(-1)) < 0.001);
    assert.ok(pcm.every((x) => Number.isFinite(x) && Math.abs(x) < 0.91));
    assert.ok(pcm.some((x) => Math.abs(x) > 0.05));
  }
  assert.notEqual(out.getChannelData(0)[162888], out.getChannelData(1)[162888]);
});

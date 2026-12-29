import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isSurvey, studySuffix } from '../lib/frame-links.js';
import {
  menuBanks,
  menuOrder,
  menuMeasures,
  menuHome,
  markerId,
  readMarker,
  readMenu,
  durationAt,
  menuCsv,
} from '../lib/menu-timings.ts';

const files = Object.fromEntries(
  menuBanks.map(({ file, url, sha }) => {
    const bytes = readFileSync(new URL('../public' + url, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, file);
    assert.ok(url === '/timings/menu/' + file + '.csv');
    return [file, bytes.toString('utf8')];
  }),
);
const runs = readMenu(files);
const raw = (s) =>
  s
    .trimEnd()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split(','));
test('Separate menu experiments preserve run order, clocks and the first and last counters', () => {
  assert.equal(Object.keys(files).length, 13);
  assert.deepEqual(
    runs.map((r) => r.id),
    ['A1', 'B1', 'B2', 'A2', 'A3', 'B3', 'B4', 'A4'],
  );
  assert.deepEqual(
    runs.map((r) => r.series),
    [1, 1, 1, 1, 2, 2, 2, 2],
  );
  assert.deepEqual(
    runs.map((r) => r.firstRequests),
    [4533, 318, 0, 0, 4536, 308, 1, 40],
  );
  assert.deepEqual(
    runs.map((r) => r.lastRequests),
    [3824, 0, 0, 0, 3647, 0, 0, 0],
  );
  assert.deepEqual(
    runs.map((r) => durationAt(r, 'exit')),
    [67141, 1713, 1052, 1228, 66009, 1017, 1098, 985],
  );
  assert.equal(
    runs.reduce((n, r) => n + r.intervals.length, 0),
    1302,
  );
  for (const r of runs) {
    assert.equal(r.early, r.id[0] === 'A');
    assert.equal(r.tail, r.end - r.close);
    assert.equal(r.after, r.end - r.request);
    const full = raw(files['menu-' + r.id]);
    assert.equal(+full.at(-1)[6], r.lastRequests);
    for (const [k, v] of r.intervals.entries()) {
      assert.equal(+full[k][0], k + 2);
      assert.equal(+full[k][1], v);
    }
  }
});
test('Three unusual intervals in B1 stay separate from the twelve later measurements', () => {
  const changes = ['140', '153', '155'];
  assert.deepEqual(
    changes.map((m) => durationAt(runs[1], m)),
    [159.7346, 141.1587, 104.1135],
  );
  assert.deepEqual(
    changes.map((m) => durationAt(runs[2], m)),
    [33.2997, 33.3462, 33.3164],
  );
  const nested = runs.flatMap((r) => Object.values(r.costs));
  assert.equal(nested.length, 12);
  assert.equal(Math.max(...nested.map((c) => c.submit)), 17.1657);
  assert.equal(Math.min(...nested.map((c) => c.submit)), 7.4192);
  for (const r of runs.slice(0, 4)) assert.equal(Object.keys(r.costs).length, 0);
  for (const r of runs.slice(4)) {
    assert.equal(r.costs[155].commits, 2);
    for (const n of changes) {
      const ms = durationAt(r, n),
        c = r.costs[n];
      assert.ok(ms >= 33.2422 && ms <= 33.3785);
      assert.ok(c.flush <= c.write && c.write <= c.submit && c.submit < ms);
      assert.ok(Math.abs(ms - c.submit - c.outside) < 1e-7);
    }
  }
});
test('Every interval and optional instrument in the menu download matches its original data', () => {
  const result = raw(menuCsv(runs));
  assert.equal(result.length, 56);
  assert.equal(new Set(result.map((a) => a[1] + '_' + a[7])).size, 56);
  const waits = raw(files.waits);
  const ends = raw(files.exit).concat(raw(files['extra-exit']));
  for (const row of result) {
    assert.equal(row.length, 14);
    const [series, id, flag, first, last, tail, after, tick, ms, ...metrics] = row;
    const cfg = raw(files[series === '1' ? 'start' : 'extra-start']).find(
      (r) => r[0] === 'menu' && r[1] === id,
    );
    const trace = raw(files['menu-' + id]);
    const e = ends.find((a) => a[0] === id);
    assert.deepEqual(
      [flag, first, last, tail, after],
      [cfg[2], cfg[10], trace.at(-1)[6], e[9], e[8]],
    );
    assert.equal(ms, trace.find((a) => a[0] === tick)[1]);
    const nested = waits.find((r) => r[0] === id && r[1] === tick);
    assert.deepEqual(metrics, nested ? nested.slice(3) : Array(5).fill(''));
  }
});
test('Each of the 72 menu positions reopens with the right axis and row', () => {
  const seen = new Set();
  assert.ok(isSurvey('pipeline'));
  assert.equal(markerId(menuHome), '');
  for (const run of menuOrder)
    for (const measure of menuMeasures)
      for (const zoom of measure === 'exit' ? [false, true] : [false]) {
        const m = { run, measure, zoom };
        const suffix = studySuffix('pipeline', markerId(m));
        seen.add(suffix);
        const params = new URLSearchParams('p=frame' + suffix);
        assert.equal(params.get('study'), 'pipeline');
        assert.deepEqual(readMarker(params.get('point')), m);
      }
  assert.equal(seen.size, 72);
  for (const bad of [
    null,
    '',
    ' A1.exit',
    'A3.0140',
    'B1.140.zoom',
    'A0.141',
    'A4.142',
    'A3',
    'a3.exit',
    'B4.exit.Zoom',
    'B2.exit.zoom.',
    '1.14.2',
    'B2.140;x',
    'constructor.exit',
    '__proto__.2',
    'A1.exit.',
    'A1.2?',
    'B1.128'.repeat(12),
  ])
    assert.deepEqual(readMarker(bad), menuHome);
});
test('Fail closed on missing, inconsistent, truncated or mixed traces', () => {
  const fails = (ed) => assert.throws(() => readMenu({ ...files, ...ed }), /Inconsistent/);
  for (const name of Object.keys(files)) fails({ [name]: '' });
  fails({ exit: files.exit.replace('67141', '67142') });
  fails({ 'extra-start': files['extra-start'].replace('menu,B4,0,', 'menu,B4,1,') });
  fails({ 'menu-B1': files['menu-A1'] });
  fails({ 'menu-B2': files['menu-B2'].replace('140,33.29970,0,', '140,33.29970,2,') });
  fails({ 'menu-A1': files['menu-A1'].replace('126,137.84280,1,2,', '126,137.84280,1,0,') });
  fails({ 'menu-B4': files['menu-B4'].replace('33.30240', '33.30239') });
  fails({ waits: files.waits.replace('5.44830', '35.44830') });
  fails({ waits: files.waits.replace('24.18550', '24.19550') });
  fails({ 'menu-A2': files['menu-A2'] + 'x'.repeat(96000) });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { shots } from '../lib/survey-shots.js';
import { readSurvey, pairSurvey } from '../lib/survey-timing.ts';
import { isSurvey, studySuffix } from '../lib/frame-links.js';
import {
  saveBanks,
  saveActions,
  centre,
  inspectCadence,
  aroundAction,
  compareVersions,
  actionsCsv,
  initialSpot,
  spotId,
  readSpot,
} from '../lib/save-timing.ts';

const close = (a, b) => assert.ok(Math.abs(a - b) < 0.000006, String(a) + ' ≠ ' + b);
const files = Object.fromEntries(
  saveBanks.map((bank) => {
    const file = readFileSync(new URL('../public' + bank.url, import.meta.url));
    assert.equal(createHash('sha256').update(file).digest('hex'), bank.sha, bank.run);
    return [bank.run, file.toString('utf8')];
  }),
);
const runs = Object.fromEntries(
  Object.entries(files).map(([id, raw]) => [
    id,
    readSurvey(
      raw,
      shots.map((row) => row[0]),
    ),
  ]),
);
const data = compareVersions(runs);

test('Two actual releases, four traces and two distinct kinds of E input', () => {
  assert.deepEqual(Object.keys(runs), ['A1', 'B1', 'B2', 'A2']);
  assert.equal(new Set(saveBanks.map((x) => x.sha)).size, 4);
  assert.deepEqual(data.all, { perBuild: 3358, slowA: 12, slowB: 0 });
  assert.equal(data.saves.count, 12);
  assert.equal(data.saves.shorter, 12);
  assert.equal(data.controls.count, 4);
  assert.equal(data.windows.length, 16);
  assert.deepEqual(
    data.windows.filter((w) => !w.change).map((w) => [w.take, w.frame]),
    [
      [6, 35],
      [14, 10],
      [6, 35],
      [14, 10],
    ],
  );
  // Values independently calculated from the release study's CSV tables.
  for (const [key, a, b] of [
    ['at', 48.5409, 33.3494],
    ['next', 18.21755, 33.32155],
    ['peak', 48.5409, 33.60005],
    ['total', 300.00275, 300.0264],
    ['error', 31.24712, 0.82155],
  ]) {
    close(data.saves.a[key], a);
    close(data.saves.b[key], b);
  }
  close(data.controls.a.at, 33.3433);
  close(data.controls.b.at, 33.3641);
  close(data.saves.minDelta, 5.2989);
  close(data.saves.maxDelta, 19.0454);
  close(data.saves.medianDelta, 15.17705);
  assert.ok(Math.abs(data.saves.medianDelta - (data.saves.a.at - data.saves.b.at)) > 0.01);
  const changes = data.windows.filter((w) => w.change);
  assert.equal(changes.filter((w) => w.a.at > 1000 / 24).length, 10);
  const totals = changes.map((w) => w.a.total - w.b.total);
  close(Math.min(...totals), -0.2008);
  close(Math.max(...totals), 0.2404);
});

test('All 144 exported pairs point to exact source rows without crossing cuts', () => {
  const text = actionsCsv(data.windows);
  const [header, ...lines] = text.trimEnd().split('\r\n');
  assert.equal(
    header,
    'pair,take_id,action_frame,revision_change,offset,frame,v100_ms,v101_ms,v100_minus_v101_ms',
  );
  assert.equal(lines.length, 144);
  const id = new Set();
  for (const raw of lines) {
    const [pair, take, base, save, offset, frame, a, b, delta] = raw.split(',').map(Number);
    assert.ok(offset >= -2 && offset <= 6);
    assert.equal(base + offset, frame);
    const key = [pair, take, frame].join(':');
    assert(!id.has(key));
    id.add(key);
    const row = saveActions.find((x) => x.take === take);
    assert.equal(row.frame, base);
    assert.equal(Number(row.change), save);
    for (const [name, value] of [
      ['A', a],
      ['B', b],
    ]) {
      const label = take + ',' + frame + ',';
      assert.equal(
        files[name + pair].split('\n').find((l) => l.startsWith(label)),
        label + value.toFixed(5),
      );
    }
    close(a - b, delta);
  }
  const action = data.windows.find((w) => w.pair === 1 && w.take === 9);
  close(action.a.at, 52.1946);
  close(action.a.next, 14.6765);
  close(action.b.at, 33.1492);
  close(action.b.next, 33.2827);
});

test('Partial pairs, end-of-take steps and invalid input fail before analysis', () => {
  assert.equal(centre([2, 4, 0, 1]), 1.5);
  assert.equal(centre([42, 4, 0]), 4);
  for (const values of [[], [NaN], [1, Infinity]]) assert.throws(() => centre(values));
  assert.throws(() => inspectCadence([0, 2, 3]));
  for (const n of [0, -1, NaN, Infinity])
    assert.throws(() => inspectCadence([1, 1, 1, 1, n, 1, 1, 1, 1]));
  const valid = inspectCadence(Array(9).fill(1000 / 30));
  close(valid.total, 300);
  close(valid.error, 0);
  assert.throws(() => compareVersions({ ...runs, B1: runs.B1.slice(0, -1) }));
  assert.throws(() =>
    compareVersions({ ...runs, B2: runs.B2.slice(0, -1), A2: runs.A2.slice(0, -1) }),
  );
  assert.throws(() => compareVersions({ ...runs, A2: runs.A2.toReversed() }));
  const rows = pairSurvey(runs.A1, runs.B1);
  const pos = rows.findIndex((p) => p.take === 9 && p.frame === 158);
  for (const offset of [-2, -1, 0, 1, 2, 3, 4, 5, 6]) {
    const broken = rows.slice();
    broken.splice(pos + offset, 1);
    assert.throws(() => aroundAction(broken, { take: 9, frame: 158, change: true }, 1));
  }
  for (const frame of [4, 5, 183, 184])
    assert.throws(() => aroundAction(rows, { take: 9, frame, change: true }, 1));
});

test('URLs reopen every paired step, keep other studies separate and reject made-up observations', () => {
  const seen = new Set();
  for (const { take, pair } of data.windows)
    for (let offset = -2; offset <= 6; offset++) {
      const spot = { take, pair, offset };
      const suffix = studySuffix('checkpoint', spotId(spot));
      assert(!seen.has(suffix));
      seen.add(suffix);
      const params = new URLSearchParams('p=frame' + suffix);
      assert.equal(params.get('study'), 'checkpoint');
      assert.deepEqual(readSpot(params.get('point')), spot);
    }
  assert.equal(seen.size, 144);
  assert.equal(spotId(initialSpot), '');
  for (const item of [
    null,
    '',
    '2.1.1',
    '2.03.1',
    '2.10.2',
    '3.7.0',
    '1.14.9',
    '2.6.-3',
    '2.4.0?',
    'nan',
    '__proto__',
    '1.4.1&x=3',
  ])
    assert.deepEqual(readSpot(item), initialSpot);
  assert.equal(studySuffix('medznik', '2.14.1'), '&study=medznik');
  assert.equal(studySuffix('protisvit', '2.14.1'), '&study=protisvit');
  assert.equal(studySuffix('unknown', '2.14.1'), '');
  assert(!isSurvey('protisvit'));
});

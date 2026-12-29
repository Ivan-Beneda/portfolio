import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  readSurvey,
  pairSurvey,
  paceScale,
  paceSummary,
  sharedSpikes,
  otherSpike,
  compareCsv,
  paceCeiling,
} from '../lib/survey-timing.ts';
import { shots, banks } from '../lib/survey-shots.js';
import { thumbnailUrl } from '../lib/screens.js';
import { decodeTrace } from '../lib/trace-data.ts';

const lengths = shots.map((s) => s[0]);
const load = (url) => readFileSync(new URL('../public' + url, import.meta.url));
const raw = banks.map(({ url }) => load(url).toString('utf8'));
const trials = raw.map((x) => readSurvey(x, lengths));
const pairs = pairSurvey(...trials);
const point = (i) => [pairs[i].take, pairs[i].frame];

test('The two timing tables retain all 1,679 original intervals and identifiable stills', () => {
  assert.equal(lengths.length, 16);
  assert.equal(pairs.length, 1679);
  for (const [i, { url, sha }] of banks.entries()) {
    assert.equal(createHash('sha256').update(load(url)).digest('hex'), sha);
    assert.deepEqual(readSurvey(raw[i].replaceAll('\n', '\r\n'), lengths), trials[i]);
    assert.deepEqual(
      decodeTrace(raw[i]).values,
      trials[i].map((r) => r.ms),
    );
  }
  for (const [n, sk, en, k] of shots) {
    assert.ok(n > 1 && sk !== en);
    for (const english of [false, true])
      assert.equal(load(thumbnailUrl('medznik', k, english)).toString('ascii', 8, 12), 'WEBP');
  }
});
test('Reject a missing line, duplicate ID, changed frame, unwanted column or non-numeric data', () => {
  const good = 'take_id,frame,ms\n1,4,0.25000\n1,5,50.50000\n2,4,40.00000';
  const a = readSurvey(good, [2, 1]);
  for (const bad of [
    good.split('\n').slice(0, 3).join('\n'),
    good.replace('2,4', '1,4'),
    good.replace('1,5', '1,4'),
    good.replace('0.25000', '0.250,00'),
    good.replace('40.00000', '-2'),
    good.replace('40.00000', '0.0'),
    good.replace('40.00000', 'NaN'),
    good.replace('40.00000', 'Infinity'),
    good + ',secret',
    good + '\n\n2,5,42',
    good.replace('take_id', 'name'),
    'X'.repeat(96001),
  ])
    assert.throws(() => readSurvey(bad, [2, 1]));
  assert.throws(() => pairSurvey(a, a.slice(1)));
  assert.throws(() => pairSurvey(a, a.slice().reverse()));
  assert.deepEqual(sharedSpikes(pairSurvey(a, a), 40), [1]);
  assert.equal(otherSpike([], 3, -1), 3);
});
test('Pacing observations match the Windows table and count coincidences strictly over a threshold', () => {
  const a = paceSummary(pairs, 'a', 40),
    b = paceSummary(pairs, 'b', 40);
  assert.deepEqual(
    [a.median, a.p95, a.p99, a.min, a.max, a.above, ...point(a.peak)],
    [33.3337, 33.5263, 33.7496, 14.1637, 52.6585, 6, 9, 158],
  );
  assert.deepEqual(
    [b.median, b.p95, b.p99, b.min, b.max, b.above, ...point(b.peak)],
    [33.3337, 33.549, 34.1616, 14.7817, 51.8845, 10, 11, 44],
  );
  for (const [lim, first, second] of [
    [34, 10, 17],
    [1000 / 24, 6, 8],
    [50, 3, 2],
    [1000 / 15, 0, 0],
  ]) {
    assert.equal(paceSummary(pairs, 'a', lim).above, first);
    assert.equal(paceSummary(pairs, 'b', lim).above, second);
  }
  const hits = sharedSpikes(pairs, 40);
  assert.deepEqual(hits.map(point), [
    [3, 10],
    [4, 33],
    [5, 32],
    [7, 82],
    [9, 158],
    [11, 44],
  ]);
  assert.deepEqual(hits, sharedSpikes(pairs, 1000 / 24));
  for (let k = 0; k < hits.length; k++) {
    assert.equal(otherSpike(hits, hits[k], 1), hits[(k + 1) % hits.length]);
    assert.equal(otherSpike(hits, hits[k], -1), hits[(k + hits.length - 1) % hits.length]);
  }
});
test('Matched selection never clips its peaks and CSV round trips every take and frame', () => {
  for (let take = 0; take <= 16; take++) {
    const rows = take ? pairs.filter((r) => r.take === take) : pairs;
    const { bottom, top } = paceScale(rows);
    assert.ok(bottom >= 0 && bottom < paceCeiling && top > paceCeiling);
    for (const { a, b } of rows) assert.ok(a >= bottom && a <= top && b >= bottom && b <= top);
    const [header, ...lines] = compareCsv(rows).trimEnd().split('\r\n');
    assert.equal(header, 'take_id,frame,medium_ms,high_ms');
    assert.deepEqual(
      lines.map((line) => line.split(',').map(Number)),
      rows.map(({ take, frame, a, b }) => [take, frame, a, b]),
    );
  }
});

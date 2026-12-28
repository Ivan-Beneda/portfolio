import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  example,
  markers,
  rooms,
  frameKey,
  newSession,
  summary,
  inspectStep,
  resizeSession,
  slide,
  zoomSession,
  envelope,
  nearestMark,
  nextPosition,
} from '../lib/trace-window.ts';
import { decodeTrace, traceEvents, inspectCSV } from '../lib/trace-data.ts';
const input = (key) =>
  readFileSync(new URL('../public/timings/' + key + '.csv', import.meta.url), 'utf8');

test('All six public captures share steps, markers and captions, with one reviewed shot per request', async () => {
  let over = [0, 0];
  const sizes = [];
  let baseline;
  for (const letter of 'abc')
    for (const [i, tag] of ['image', 'clean'].entries()) {
      const key = tag + '-' + letter;
      const text = input(key);
      const trace = await example(key, text);
      const lines = text
        .trim()
        .split(/\r?\n/)
        .slice(1)
        .map((l) => l.split(',').map(Number));
      const signature = lines.map((r) => r.slice(4, 8));
      if (!baseline) baseline = signature;
      assert.deepEqual(signature, baseline);
      assert.deepEqual(
        lines.filter((r) => r[7]).map((r) => r[4]),
        markers,
      );
      assert.ok(
        lines.every(
          (r, j) =>
            r[8] === 1 - i &&
            r[4] === j + 1 &&
            r[5] === rooms.findIndex((room) => j + 1 <= room[3]) + 1,
        ),
      );
      over[i] += markers.filter((k) => trace.values[k - 1] > 1000 / 60).length;
      assert.equal(trace.values.length, 3178);
      assert.equal(frameKey.length, 41);
      if (i === 0)
        for (const step of markers) {
          const buf = readFileSync(
            new URL('../public/timings/snap/' + letter + '-' + step + '.webp', import.meta.url),
          );
          assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
          assert.equal(buf.readUInt32LE(4), buf.length - 8);
          assert.equal(buf.toString('ascii', 12, 16), 'VP8 ');
          assert.equal(buf.readUInt16LE(26), 640);
          assert.equal(buf.readUInt16LE(28), 360);
          sizes.push(buf.length);
        }
      await assert.rejects(example(key, text + '0'), /integrity/);
    }
  assert.deepEqual(over, [123, 1]);
  assert.equal(sizes.length, 123);
});
test('Atrium labels, frame time, GPU time and incident exports line up', async () => {
  const a = await example('image-a', input('image-a'));
  const b = await example('clean-a', input('clean-a'));
  const s = newSession(a, true);
  assert.deepEqual(s.range, [211, 285]);
  assert.deepEqual([a.values[247], b.values[247]], [188.204, 9.2337]);
  const m = summary(a, s.range, 60);
  assert.equal(m.stats.n, 75);
  assert.equal(m.peak, 250);
  assert.equal(a.values[m.peak], 191.8427);
  const out = decodeTrace(inspectCSV(a, s.range, 60));
  assert.equal(out.offset, 211);
  assert.equal(out.values[36], a.values[247]);
  const events = JSON.parse(
    traceEvents(
      [a, b].map((trace, slot) => ({ trace, slot, range: s.range })),
      60,
    ),
  ).traceEvents.filter((e) => e.ph === 'X');
  assert.equal(events.length, 150);
  assert.equal(events[36].args.frame, 248);
  assert.equal(events[111].args.gpu_ms, b.tracks.gpu[247]);
  assert.equal(events[111].args.excess_ms, 0);
});
test('Every drag, zoom and pan stays inside real samples and retains the selected step', () => {
  let seed = 12345678;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (let n of [2, 3, 101, 100000]) {
    let s = newSession({ values: Array(n).fill(17), offset: 0, tracks: {}, source: 'ms' });
    const move = () => Math.round(rand() * n * 1.6 - 0.3 * n);
    for (let i = 0; i < 1000; i++) {
      s = [
        () => slide(s, move()),
        () => zoomSession(s, move(), move(), move()),
        () => resizeSession(s, rand() * 3),
        () => inspectStep(s, move()),
      ][i % 4]();
      const [a, b] = s.range;
      assert.ok(a >= 0 && a < b && b < n && s.cursor >= a && s.cursor <= b);
    }
  }
  assert.equal(nearestMark(247), 248);
  assert.equal(nextPosition([2, 100, 5], 5, 1), 100);
  assert.equal(nextPosition([2, 100, 5], 2, -1), 100);
  assert.equal(nextPosition([], 12, 1), 12);
});
test('Overview buckets preserve local peaks and gaps. Weighted runs use source ordinals.', () => {
  const data = Array(100000).fill(7);
  data[31417] = 111;
  data[31418] = 115;
  data[34012] = 162;
  assert.ok(envelope(data, [0, data.length - 1], 239).includes(31418));
  assert.deepEqual(envelope([2, 1, null, 3], [0, 3], 12), [0, 1, null, 3]);
  const m = summary({ values: data }, [30001, 38909], 60);
  assert.equal(m.incidents[0].peak, 31418);
  assert.equal(m.worstStart, 31417);
  assert.equal(m.peak, 34012);
  assert.equal(m.over, 3);
});

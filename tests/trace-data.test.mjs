import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeTrace,
  TraceError,
  traceStats,
  stalls,
  clipRange,
  windowAround,
  inspectCSV,
  traceEvents,
} from '../lib/trace-data.ts';

const fails = (s, code, line) =>
  assert.throws(
    () => decodeTrace(s),
    (e) => e instanceof TraceError && e.code === code && (line === undefined || line === e.line),
  );
test('A familiar single column, comma decimals, quoted headers and blank GPU times', () => {
  for (const name of ['Frame', 'ms', 'FrameTime', 'FrameTime (ms)', 'frame_ms', '"ms"', '']) {
    const frames = decodeTrace('\uFEFF' + name + '\r\n16,0\r\n14.5\r\n');
    assert.deepEqual(frames.values, [16, 14.5]);
  }
  const cap = decodeTrace(
    '"label";"CPUFrameTime";"GPUFrameTime";cpuMainThreadFrameTime;cpuRenderThreadFrameTime\n"garden;west";15,7;0;4;1\n"""north""";17,1;11,5;12,2;N/A',
  );
  assert.equal(cap.source, 'CPUFrameTime');
  assert.deepEqual(cap.values, [15.7, 17.1]);
  assert.deepEqual(cap.tracks, { game: [4, 12.2], render: [1, null], gpu: [null, 11.5] });
  assert.equal(JSON.stringify(cap).includes('north'), false);
});
test('Unreal trailing metadata and unused fields stay outside both the model and the exported selection', () => {
  const header = 'FrameTime,GameThreadTime,RenderThreadTime,GPUTime,Unused';
  const cap = decodeTrace(
    header +
      '\n8,1,1.5,2,"map, reveal"\n12,4,0,,x\n33.01,6,9,20,=text\n' +
      header +
      '\n[Metadata],anything,"x',
  );
  const body = inspectCSV(cap, [1, 2], 50);
  assert.equal(
    body,
    'frame,ms,target_fps,over_budget,excess_ms,gpu_ms,game_ms,render_ms\n2,12,50,0,0.000000,,4,\n3,33.01,50,1,13.010000,20,6,9',
  );
  assert.deepEqual(decodeTrace(body), {
    values: [12, 33.01],
    tracks: { gpu: [null, 20], game: [4, 6], render: [null, 9] },
    source: 'ms',
    offset: 1,
  });
  assert.equal(inspectCSV(decodeTrace(body), [0, 1], 50), body);
  assert(!JSON.stringify(cap).includes('map'));
  assert.throws(() => inspectCSV(cap, [1, 3], 50));
});
test('PresentMon CSV uses a single swap chain with a named timing metric, never an average of applications', () => {
  const head =
    'Application,ProcessID,SwapChainAddress,MsBetweenPresents,msGPUActive\nfoo.exe,22,0x2a,15,12\n';
  const next = 'foo.exe,22,0x2a,17,14';
  const cap = decodeTrace(head + next);
  assert.equal(cap.source, 'MsBetweenPresents');
  assert.deepEqual(cap.values, [15, 17]);
  assert.deepEqual(cap.tracks.gpu, [12, 14]);
  fails(head + next.replace('0x2a', '0x2b'), 'mixed', 3);
  fails(head + next.replace(',22', ',24'), 'mixed', 3);
  const ts = decodeTrace('FrameTime\tGPUTime\n4\t2\n5\tN/A');
  assert.deepEqual(ts.tracks.gpu, [2, null]);
});
test('Malformed or ambiguous inputs give a location without quoting raw data', () => {
  for (const v of ['-2', '0', '1.2.3', '1/3', '∞', 'N/A', '=10', '100000', '6e999'])
    fails('ms\n1\n' + v, 'duration', 3);
  fails('ms,ms\n1,1\n2,2', 'columns', 1);
  fails('foo,gpu_ms\n1,1\n2,2', 'columns', 1);
  fails('timeNs\n1\n2', 'columns', 1);
  fails('frame,ms\n1,2\n3', 'row', 3);
  fails('frame,ms\n1,2\n"3,4', 'row', 3);
  fails('ms\n1', 'length');
  fails('ms\n' + '16\n'.repeat(100001), 'length');
  assert.deepEqual(decodeTrace('frame_ms,GPUTime\n8,-\n9,0').tracks, {});
});
test('Nearest-rank percentiles, elapsed time FPS, grouped budget overruns and ties', () => {
  const result = traceStats(Array.from({ length: 100 }, (_, i) => 100 - i));
  assert.equal(result.fps, 100000 / 5050);
  assert.equal(result.mean, 50.5);
  assert.equal(result.median, 50.5);
  assert.equal(result.p95, 95);
  assert.equal(result.p99, 99);
  assert.equal(result.max, 100);
  assert.equal(traceStats([7, 3, 200]).median, 7);
  assert.throws(() => traceStats([]));
  assert.deepEqual(stalls([10, 11, 13, 10, 20, 20, 10, 14], 100), [
    { first: 4, last: 5, peak: 4, excess: 20 },
    { first: 1, last: 2, peak: 2, excess: 4 },
    { first: 7, last: 7, peak: 7, excess: 4 },
  ]);
});
test('Selected windows are inclusive, clamped to the source timeline and preserve the original frame numbers', () => {
  for (const n of [2, 3, 4, 5, 21, 32, 1043, 100000]) {
    for (const k of [0, 1, n - 1, Math.floor(n / 2)])
      for (const size of [2, 3, 7, 60, 601, 100002]) {
        const [a, b] = windowAround(k, n, size);
        assert(a >= 0 && a <= k && k <= b && b < n);
        assert.equal(b - a + 1, Math.min(size, n));
        assert.deepEqual(clipRange(b, a, n), [a, b]);
      }
  }
  assert.deepEqual(clipRange(7, 7, 8), [6, 7]);
  assert.deepEqual(clipRange(-1, 2000, 44), [0, 43]);
  assert.throws(() => windowAround(19, 5, 5));
  const large = decodeTrace('ms\n' + '10\n'.repeat(99999) + '650');
  const slice = decodeTrace(inspectCSV(large, [99700, 99999], 60));
  assert.equal(slice.offset, 99700);
  assert.equal(slice.values.at(-1), 650);
});
test('Trace Event export preserves measured durations, never invents GPU start times or exports metadata', () => {
  const trace = decodeTrace(
    'FrameTime,GameThreadTime,GPUTime,Map\n7,5,3,north\n12.12345,6,7,cellar\n20,3,7,loft',
  );
  const text = traceEvents([{ trace, slot: 1, range: [1, 2] }], 60);
  assert(!/cellar|north|loft/.test(text));
  const game = JSON.parse(text).traceEvents.filter((e) => e.ph === 'X');
  assert.equal(game.length, 2);
  assert.deepEqual(
    game.map((e) => [e.ts, e.dur, e.args.frame, e.args.gpu_ms, e.pid, e.name]),
    [
      [0, 12123.45, 2, 7, 2, 'Frame'],
      [12123.45, 20000, 3, 7, 2, 'Over budget'],
    ],
  );
});
test('An expanding UE counter list needs a matching shape from the closing header', () => {
  const header = 'FrameTime,GameThreadTime';
  const lines = header + '\n8,3\n9,2,1.3\n10,4,0.5\n';
  const last = '\n[HasHeaderRowAtEnd],1,[EventTimestamps],1,[platform],ignored';
  const a = decodeTrace(lines + header + ',GPUTime' + last);
  assert.deepEqual(a.values, [8, 9, 10]);
  assert.deepEqual(a.tracks.gpu, [null, 1.3, 0.5]);
  fails(lines + header + ',RenderThreadTime' + last.replace(',1,', ',0,'), 'row', 3);
  fails(lines + 'GPUTime,GameThreadTime,FrameTime' + last, 'columns', 5);
  fails(lines + header + ',GPUTime' + last.replace('[HasHeaderRowAtEnd]', '[Metadata]'), 'row', 3);
});

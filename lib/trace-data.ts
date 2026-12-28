// Local frame inspection. Never retain metadata, process IDs, executable names or CSV text.
export const maxBytes = 24 * 1024 * 1024;
export const maxFrames = 100000;
export type TimeLane = 'gpu' | 'game' | 'render';
export type Trace = {
  source: 'FrameTime' | 'MsBetweenPresents' | 'CPUFrameTime' | 'ms';
  values: number[];
  tracks: Partial<Record<TimeLane, (number | null)[]>>;
  offset: number;
};
type Failure = 'size' | 'columns' | 'duration' | 'mixed' | 'row' | 'length';
export class TraceError extends Error {
  code: Failure;
  line: number;
  constructor(code: Failure, line = 0) {
    super(code);
    this.code = code;
    this.line = line;
  }
}
function number(cell: string, allowComma: boolean) {
  const ms = allowComma ? cell.trim().replace(',', '.') : cell.trim();
  return /^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(ms) ? Number(ms) : NaN;
}
function fields(line: string, separator: string, pos: number) {
  if (!line.includes('"')) return line.split(separator);
  const values: string[] = [];
  let start = 0,
    quoted = false;
  for (let i = 0; i <= line.length; i++) {
    if (i === line.length || (!quoted && line[i] === separator)) {
      let value = line.slice(start, i).trim();
      if (value.includes('"')) {
        if (value.length < 2 || value[0] !== '"' || value.at(-1) !== '"')
          throw new TraceError('row', pos);
        value = value.slice(1, -1).replaceAll('""', '"');
      }
      values.push(value);
      start = i + 1;
    } else if (line[i] === '"') {
      if (quoted && line[i + 1] === '"') i++;
      else quoted = !quoted;
    }
  }
  if (quoted) throw new TraceError('row', pos);
  return values;
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[\s_()\-]/g, '');
const primary: [Trace['source'], string[]][] = [
  ['FrameTime', ['frametime', 'frametimems', 'framems']],
  ['MsBetweenPresents', ['msbetweenpresents']],
  ['CPUFrameTime', ['cpuframetime', 'cpuframetimems']],
  ['ms', ['ms']],
];
const aliases: Record<TimeLane, string[]> = {
  gpu: ['gputime', 'gpuframetime', 'gpums', 'gputimems', 'gpuframetimems', 'msgpuactive'],
  game: ['gamethreadtime', 'gamethreadms', 'gamethreadtimems', 'cpumainthreadframetime', 'gamems'],
  render: [
    'renderthreadtime',
    'renderthreadms',
    'renderthreadtimems',
    'cpurenderthreadframetime',
    'renderms',
  ],
};
export const lanes = Object.keys(aliases) as TimeLane[];
function column(header: string[], names: string[], pos: number) {
  for (const name of names) {
    const first = header.indexOf(name);
    if (first >= 0) {
      if (header.lastIndexOf(name) !== first) throw new TraceError('columns', pos);
      return first;
    }
  }
  return -1;
}
export function decodeTrace(input: string): Trace {
  if (!input.length || input.length > maxBytes) throw new TraceError('size');
  const raw = input.replace(/^\uFEFF/, '').trim();
  if (!raw || raw.includes('\u0000')) throw new TraceError('columns', 1);
  // A text file may use a decimal comma. Do not treat it as a pair of unlabeled columns.
  const text = raw.split(/\r?\n/);
  if (text.length > maxFrames + 5) throw new TraceError('length');
  const line = text[0].trim();
  const bare = Number.isFinite(number(line, true));
  const hasHeader = !bare;
  const sep = bare
    ? ''
    : line.includes('\t')
      ? '\t'
      : line.includes(';')
        ? ';'
        : line.includes(',')
          ? ','
          : '';
  const single = !sep;
  const first = single ? [bare ? 'ms' : line.replace(/^"([^"]+)"$/, '$1')] : fields(line, sep, 1);
  let header = first.map(normalize);
  if (single && header[0] === 'frame') header = ['ms'];
  if (header.length > 8192) throw new TraceError('columns', 1);
  const start = hasHeader ? 1 : 0;
  let end = text.length;
  // Unreal can append counters during capture. Only accept trailing columns when
  // a complete closing header agrees with the opening one. Ignore metadata values.
  const finalHeader = !single && /^\s*"?\[HasHeaderRowAtEnd\]"?,1(?:,|$)/i.test(text[end - 1]);
  if (finalHeader || (!single && /^\s*"?\[metadata\]/i.test(text[end - 1]))) end--;
  const firstWidth = header.length;
  if (finalHeader) {
    if (end < 2 || !text[end - 1].startsWith(line)) throw new TraceError('columns', end);
    const complete = fields(text[end - 1], sep, end).map(normalize);
    if (complete.length > 8192 || !header.every((c, i) => c === complete[i]))
      throw new TraceError('columns', end);
    header = complete;
    end--;
  } else if (!single && end > start && text[end - 1].trim() === line) end--;
  if (end - start < 2 || end - start > maxFrames) throw new TraceError('length');
  const metric = primary.find(([, matches]) => column(header, matches, 1) >= 0);
  if (!metric) throw new TraceError('columns', 1);
  const valueIndex = column(header, metric[1], 1);
  const streamKeys = ['processid', 'swapchainaddress']
    .map((k) => column(header, [k], 1))
    .filter((i) => i >= 0);
  const stream: string[] = [];
  const values: number[] = [];
  const columns = lanes
    .map((lane) => [lane, column(header, aliases[lane], 1)] as const)
    .filter(([, i]) => i >= 0);
  const tracks: Trace['tracks'] = {};
  for (const [lane] of columns) tracks[lane] = [];
  const rowId = column(header, ['frame'], 1);
  let offset = 0;
  const exported = header.slice(0, 5).join(',') === 'frame,ms,targetfps,overbudget,excessms';
  for (let i = start; i < end; i++) {
    const row = single ? [text[i].trim()] : fields(text[i], sep, i + 1);
    if (row.length < firstWidth || row.length > header.length || valueIndex >= row.length)
      throw new TraceError('row', i + 1);
    for (const key of streamKeys) {
      const v = (row[key] ?? '').trim();
      if (i === start) stream[key] = v;
      else if (v !== stream[key]) throw new TraceError('mixed', i + 1);
    }
    const value = number(row[valueIndex], sep !== ',');
    if (!(value > 0 && value <= 60000)) throw new TraceError('duration', i + 1);
    if (exported && rowId === 0) {
      const id = number(row[0], false);
      if (!Number.isSafeInteger(id) || id < 1 || id > maxFrames) throw new TraceError('row', i + 1);
      if (i === start) offset = id - 1;
      if (id !== offset + values.length + 1) throw new TraceError('row', i + 1);
    }
    values.push(value);
    for (const [lane, c] of columns) {
      const cell = (row[c] ?? '').trim();
      const ms = number(cell, sep !== ',');
      const missing = /^(?:na|n\/a|nan|null|-)?$/i.test(cell) || ms === 0;
      if (!missing && !(ms > 0 && ms <= 60000)) throw new TraceError('duration', i + 1);
      tracks[lane]!.push(missing ? null : ms);
    }
  }
  for (const lane of lanes) if (tracks[lane]?.every((v) => v === null)) delete tracks[lane];
  return { values, source: metric[0], tracks, offset };
}
export function traceStats(values: number[]) {
  const n = values.length;
  if (!n || n > maxFrames || values.some((ms) => !(ms > 0 && ms <= 60000)))
    throw new RangeError('Durations');
  const sorted = values.slice().sort((a, b) => a - b);
  const time = values.reduce((sum, v) => sum + v, 0);
  const nearest = (percent: number) => sorted[Math.ceil((n * percent) / 100) - 1];
  return {
    time,
    n,
    fps: (1000 * n) / time,
    mean: time / n,
    median: (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2,
    p95: nearest(95),
    p99: nearest(99),
    min: sorted[0],
    max: sorted[n - 1],
  };
}
export type Range = [number, number];
export type Incident = { first: number; last: number; peak: number; excess: number };
export function stalls(values: number[], fps: number): Incident[] {
  if (!(fps > 0 && Number.isFinite(fps))) throw new RangeError('Target');
  const budget = 1000 / fps;
  const result: Incident[] = [];
  let group: Incident | undefined;
  for (let i = 0; i < values.length; i++) {
    const ms = values[i];
    if (ms <= budget) {
      group = undefined;
      continue;
    }
    if (!group) {
      group = { first: i, last: i, peak: i, excess: 0 };
      result.push(group);
    }
    group.last = i;
    if (ms > values[group.peak]) group.peak = i;
    group.excess += ms - budget;
  }
  return result.sort((a, b) => b.excess - a.excess || a.first - b.first);
}
export function windowAround(index: number, n: number, count: number): Range {
  if (![index, n, count].every(Number.isInteger) || n < 2 || index < 0 || index >= n || count < 2)
    throw new RangeError('Window');
  const size = Math.min(n, count);
  const first = Math.min(n - size, Math.max(0, index - Math.floor((size - 1) / 2)));
  return [first, first + size - 1];
}
export function clipRange(start: number, end: number, n: number): Range {
  if (![start, end, n].every(Number.isInteger) || n < 2) throw new RangeError('Selection');
  const lo = Math.max(0, Math.min(n - 2, Math.min(start, end)));
  const hi = Math.max(lo + 1, Math.min(n - 1, Math.max(start, end)));
  return [lo, hi];
}
export function inspectCSV(trace: Trace, range: Range, fps: number) {
  const [a, b] = range;
  if (!(
    a >= 0 &&
    b > a &&
    b < trace.values.length &&
    Number.isInteger(a) &&
    Number.isInteger(b) &&
    Number.isFinite(fps) &&
    fps > 0
  ))
    throw new RangeError('Export');
  const keys = lanes.filter((l) => trace.tracks[l]);
  const budget = 1000 / fps;
  const lines = [
    ['frame', 'ms', 'target_fps', 'over_budget', 'excess_ms', ...keys.map((k) => k + '_ms')].join(
      ',',
    ),
  ];
  for (let i = a; i <= b; i++) {
    const v = trace.values[i];
    lines.push(
      [
        i + 1 + trace.offset,
        v,
        fps,
        v > budget ? 1 : 0,
        Math.max(0, v - budget).toFixed(6),
        ...keys.map((l) => trace.tracks[l]![i] ?? ''),
      ].join(','),
    );
  }
  return lines.join('\n');
}

// Use one sequential track for measured frame durations. Thread and GPU samples
// stay in numeric arguments: the CSV does not specify their absolute start times.
export function traceEvents(captures: { trace: Trace; range: Range; slot: 0 | 1 }[], fps: number) {
  if (!captures.length || !(Number.isFinite(fps) && fps > 0)) throw new RangeError('Trace');
  const traceEvents: Record<string, unknown>[] = [];
  for (const {
    trace,
    range: [a, b],
    slot,
  } of captures) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b <= a || b >= trace.values.length)
      throw new RangeError('Window');
    const pid = slot + 1,
      tid = 1,
      category = 'FrameLab',
      name = 'Capture ' + 'AB'[slot];
    traceEvents.push(
      { ph: 'M', pid, tid, name: 'process_name', args: { name } },
      { ph: 'M', pid, tid, name: 'thread_name', args: { name: trace.source + ' (selection)' } },
    );
    let stamp = 0;
    for (let i = a; i <= b; i++) {
      const ms = trace.values[i];
      const args: Record<string, number> = {
        frame: i + 1 + trace.offset,
        frame_ms: ms,
        target_fps: fps,
        excess_ms: Math.max(0, ms - 1000 / fps),
      };
      for (const lane of lanes) {
        const time = trace.tracks[lane]?.[i];
        if (time != null) args[lane + '_ms'] = time;
      }
      const ts = stamp;
      stamp += ms * 1000;
      // Round boundaries, not independent durations. Preserve sub-microsecond source fractions.
      const round = (n: number) => Math.round(n * 1000) / 1000;
      traceEvents.push({
        ph: 'X',
        pid,
        tid,
        cat: category,
        name: ms > 1000 / fps ? 'Over budget' : 'Frame',
        ts: round(ts),
        dur: round(round(stamp) - round(ts)),
        args,
      });
    }
  }
  return JSON.stringify({ displayTimeUnit: 'ms', traceEvents });
}

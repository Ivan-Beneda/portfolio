import { traceStats } from './trace-data.ts';

export type ShotRun = { take: number; frame: number; ms: number }[];
export type Pair = { take: number; frame: number; a: number; b: number };
export const paceCeiling = 1000 / 30;

// File shape for these two public measurements only. The general-purpose CSV
// importer stays separate. Never truncate unmatched data or pair by row alone.
export function readSurvey(raw: string, counts: readonly number[]): ShotRun {
  if (
    raw.length > 96000 ||
    counts.length === 0 ||
    counts.some((n) => !Number.isInteger(n) || n <= 0)
  )
    throw new Error('Unexpected survey length');
  const [header, ...lines] = raw.trimEnd().split(/\r?\n/);
  if (header !== 'take_id,frame,ms' || lines.length !== counts.reduce((x, n) => x + n, 0))
    throw new Error('Unexpected survey format');
  const rows: ShotRun = [];
  for (let id = 1; id <= counts.length; id++) {
    for (let i = 0; i < counts[id - 1]; i++) {
      const line = lines[rows.length];
      if (!/^\d{1,2},\d{1,4},\d{1,4}(?:\.\d{1,9})?$/.test(line))
        throw new Error('Unexpected interval');
      const [take, frame, ms] = line.split(',').map(Number);
      if (take !== id || frame !== i + 4 || !(ms > 0 && ms < 10000))
        throw new Error('Unmatched survey interval');
      rows.push({ take, frame, ms });
    }
  }
  return rows;
}

export function pairSurvey(a: ShotRun, b: ShotRun): Pair[] {
  if (!a.length || a.length !== b.length) throw new Error('Missing capture');
  return a.map(({ take, frame, ms }, i) => {
    if (take !== b[i].take || frame !== b[i].frame) throw new Error('Mismatched positions');
    return { take, frame, a: ms, b: b[i].ms };
  });
}
export function paceSummary(rows: Pair[], key: 'a' | 'b', limit: number) {
  const values = rows.map((r) => r[key]),
    stats = traceStats(values);
  return {
    ...stats,
    peak: values.indexOf(stats.max),
    above: values.filter((ms) => ms > limit).length,
  };
}

export function paceScale(rows: Pair[]) {
  let min = paceCeiling - 0.8,
    max = paceCeiling + 0.8;
  for (const { a, b } of rows) {
    min = Math.min(min, a, b);
    max = Math.max(max, a, b);
  }
  // Synchronized, explicitly labelled vertical scales. Always show 33 1/3 ms.
  const step =
    [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find((k) => max - min <= 6 * k) ??
    2500;
  const bottom = Math.max(0, Math.floor(min / step) * step);
  const top = Math.ceil(max / step) * step;
  return { bottom, top, step };
}
export function compareCsv(rows: Pair[]) {
  return (
    [
      'take_id,frame,medium_ms,high_ms',
      ...rows.map((r) => [r.take, r.frame, r.a, r.b].join(',')),
    ].join('\r\n') + '\r\n'
  );
}

// Intersections are found at identical retained take and frame numbers, never
// by elapsed time. The two event streams are not a single continuous recording.
export function sharedSpikes(rows: Pair[], limit: number) {
  return rows.flatMap(({ a, b }, index) => (a > limit && b > limit ? [index] : []));
}
export function otherSpike(hits: number[], cursor: number, direction: 1 | -1) {
  if (!hits.length) return cursor;
  if (direction === 1) return hits.find((h) => h > cursor) ?? hits[0];
  return (
    hits
      .slice()
      .reverse()
      .find((h) => h < cursor) ?? hits[hits.length - 1]
  );
}

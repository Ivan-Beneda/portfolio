// Measured Protisvit sessions and adaptive selection in a local capture.
import {
  clipRange,
  windowAround,
  stalls,
  traceStats,
  decodeTrace,
  type Range,
  type Trace,
} from './trace-data.ts';
import { scanFrames } from './stats.ts';

export const markers = [
  51, 86, 109, 142, 158, 173, 248, 251, 267, 359, 408, 433, 466, 564, 573, 730, 779, 804, 838, 947,
  956, 1261, 1310, 1335, 1370, 1432, 1499, 1747, 1797, 1822, 1860, 1872, 1935, 2391, 2441, 2466,
  2504, 2516, 2692, 2701, 3142,
];
export const rooms = [
  ['Vstupné átrium', 'Entrance atrium', 1, 392],
  ['Most nad riekou', 'The river bridge', 393, 763],
  ['Zimná záhrada', 'Winter garden', 764, 1294],
  ['Sochársky dvor', 'Sculpture court', 1295, 1781],
  ['Archív svetla', 'Light archive', 1782, 2425],
  ['Pod kupolou', 'Under the dome', 2426, 3178],
] as const;
export const frameKey = [
  'Title',
  'Mode',
  'Chapter',
  'Pause',
  'Plan',
  'Entry',
  'Mirror',
  'Bank',
  'Action',
  'Door',
  'Chapter',
  'Entry',
  'Action',
  'Mirror',
  'Bank',
  'Door',
  'Chapter',
  'Entry',
  'Action',
  'Mirror',
  'Bank',
  'Door',
  'Chapter',
  'Entry',
  'Action',
  'Mirror',
  'Bank',
  'Door',
  'Chapter',
  'Entry',
  'Action',
  'Mirror',
  'Bank',
  'Door',
  'Chapter',
  'Entry',
  'Action',
  'Umbra',
  'Mirror',
  'Bank',
  'Door',
];
const checksums: Record<string, string> = {
  'image-a': '345996d1c5b5710f639cbc58ff4a3772119201473a672530821a7d625444c947',
  'clean-a': '4a413082fbc6ec6bb28f0e9fab78e36df42fb1f45e69c4007e853c94b5c81aba',
  'clean-b': '9d899f0cebb36959d0ae483b1e2c1449b5837d0de10ae1e5c21fa75bbf9c29f6',
  'image-b': '5e3fdd27783cab26deccb96fa98c8276e03f18a249842a501a866508dc4a20d8',
  'image-c': 'e15ee5217338e0cf23ea1392c81a94e35a781b9b99611db041c0c86ff549d132',
  'clean-c': '058fb2317cc17be348fb4da0a389f458dc5df91d752bca20ac13f9c21758c766',
};
export type Session = { trace: Trace; range: Range; cursor: number };

export async function example(key: string, text: string): Promise<Trace> {
  const csv = text.replace(/\r\n/g, '\n');
  if (!Object.hasOwn(checksums, key)) throw new Error('Unknown run');
  const bytes = new TextEncoder().encode(csv);
  const bytesHash = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(bytesHash))
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('');
  if (hash !== checksums[key]) throw new Error('Sample integrity');
  return decodeTrace(csv);
}
export function newSession(trace: Trace, sample = false): Session {
  const { values } = trace;
  if (sample) {
    if (values.length !== 3178) throw new RangeError('Route length');
    return { trace, range: [211, 285], cursor: 247 };
  }
  return { trace, range: [0, values.length - 1], cursor: scanFrames(values).peak };
}

export function zoomSession(
  session: Session,
  first: number,
  last: number,
  at = session.cursor,
): Session {
  const range = clipRange(first, last, session.trace.values.length);
  const cursor = Math.min(Math.max(range[0], at), range[1]);
  return { ...session, range, cursor };
}
export function inspectStep(session: Session, index: number, center = false): Session {
  const n = session.trace.values.length;
  const cursor = Math.min(n - 1, Math.max(index, 0));
  const [a, b] = session.range;
  const range =
    !center && cursor >= a && cursor <= b ? session.range : windowAround(cursor, n, b - a + 1);
  return { ...session, range, cursor };
}
export function resizeSession(s: Session, delta: number) {
  const len = s.range[1] - s.range[0] + 1;
  return {
    ...s,
    range: windowAround(s.cursor, s.trace.values.length, Math.max(2, Math.round(len * delta))),
  };
}
export function slide(s: Session, dx: number) {
  const [a, b] = s.range;
  const shift = Math.min(s.trace.values.length - b - 1, Math.max(-a, dx));
  const range: Range = [a + shift, b + shift];
  return { ...s, range, cursor: s.cursor + shift };
}
export function summary(trace: Trace, range: Range, fps: number) {
  const [a, b] = range;
  const selected = trace.values.slice(a, b + 1);
  const stats = traceStats(selected);
  const budget = scanFrames(selected, fps);
  const incidents = stalls(selected, fps).map((g) => ({
    ...g,
    first: g.first + a,
    last: g.last + a,
    peak: g.peak + a,
  }));
  return {
    stats,
    incidents,
    ...budget,
    peak: budget.peak + a,
    worstStart: budget.worstStart < 0 ? -1 : budget.worstStart + a,
  };
}

// Draw at most two extrema in display order for each column. Selection, duration,
// percentiles and exports always use the full source arrays, including nulls.
export function envelope(values: (number | null)[], range: Range, columns: number) {
  if (!Number.isInteger(columns) || columns < 1) throw new RangeError('Columns');
  const [a, b] = range,
    stride = Math.ceil((b - a + 1) / columns);
  const out: Array<number | null> = [];
  for (let i = a; i <= b; i += stride) {
    let low = -1,
      high = -1;
    const end = Math.min(b + 1, i + stride);
    for (let j = i; j < end; j++) {
      if (values[j] == null) continue;
      if (low < 0 || values[j]! < values[low]!) low = j;
      if (high < 0 || values[j]! > values[high]!) high = j;
    }
    if (low < 0) out.push(null);
    else if (low === high) out.push(low);
    else out.push(Math.min(low, high), Math.max(low, high));
  }
  return out;
}
export function nearestMark(index: number) {
  const step = index + 1;
  return markers.reduce((m, k) => (Math.abs(k - step) < Math.abs(m - step) ? k : m), markers[0]);
}
export function nextPosition(indices: number[], i: number, sign: number) {
  const ordered = indices.slice().sort((x, y) => sign * (x - y));
  return ordered.find((n) => sign * (n - i) > 0) ?? ordered[0] ?? i;
}

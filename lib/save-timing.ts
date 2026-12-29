import { paceCeiling, pairSurvey } from './survey-timing.ts';
import type { Pair, ShotRun } from './survey-timing.ts';

// Captured order. A1 is compared with B1, A2 with B2.
// The game reads the input before the labelled interval closes.
export const saveBanks = [
  {
    run: 'A1',
    url: '/timings/save-a1.csv',
    sha: '9f8bc8e78938a4ecdac127ba1457be064a4ff9cc126c4d057a97a48a7a8aba51',
  },
  {
    run: 'B1',
    url: '/timings/save-b1.csv',
    sha: '66a2298f0511b31e46eb4ac03084f88c35be37a4ca4009a1fd2dce0bf5e6c5e7',
  },
  {
    run: 'B2',
    url: '/timings/save-b2.csv',
    sha: 'cd3c1932877a6ef2c34b6eaa4b63047fa515ec0fbf7a93a3abe6f7fde84a7b20',
  },
  {
    run: 'A2',
    url: '/timings/save-a2.csv',
    sha: 'c29a92270514b6b6e48cdd45a114345b7a3faf0cea610cdb397e50bcdd25fe6f',
  },
];

// Six actions change a revision. The other two share the E key.
// These positions were chosen from the prior instrumented study, before either build ran.
export const saveActions = [
  { take: 3, frame: 10, change: true },
  { take: 4, frame: 33, change: true },
  { take: 5, frame: 32, change: true },
  { take: 6, frame: 35, change: false },
  { take: 7, frame: 82, change: true },
  { take: 9, frame: 158, change: true },
  { take: 11, frame: 44, change: true },
  { take: 14, frame: 10, change: false },
] as const;
export type CaptureId = 'A1' | 'B1' | 'B2' | 'A2';
export type Chapter = (typeof saveActions)[number];

export function centre(values: readonly number[]) {
  if (!values.length || values.some((v) => !Number.isFinite(v)))
    throw new Error('Empty or invalid series');
  const list = [...values].sort((a, b) => a - b),
    n = list.length;
  return (list[Math.floor(n / 2)] + list[Math.floor((n - 1) / 2)]) / 2;
}

export function inspectCadence(values: number[]) {
  if (values.length !== 9 || values.some((ms) => !(ms > 0 && ms < 10000)))
    throw new Error('Invalid window');
  const total = values.reduce((x, n) => x + n, 0);
  return {
    at: values[2],
    next: values[3],
    total,
    peak: Math.max(...values),
    error: values.reduce((x, n) => x + Math.abs(n - paceCeiling), 0),
    values,
  };
}

export function aroundAction(rows: Pair[], action: Chapter, pair: number) {
  const { take, frame } = action;
  const i = rows.findIndex((r) => r.take === take && r.frame === frame);
  if (i < 2 || i + 6 >= rows.length) throw new Error('Incomplete action');
  const span = rows.slice(i - 2, i + 7);
  if (span.some((r, j) => r.take !== take || r.frame !== frame + j - 2))
    throw new Error('Cut through an action');
  return {
    ...action,
    pair,
    a: inspectCadence(span.map((p) => p.a)),
    b: inspectCadence(span.map((p) => p.b)),
  };
}

export type SaveWindow = ReturnType<typeof aroundAction>;
type Capture = SaveWindow['a'];
type Stat = Exclude<keyof Capture, 'values'>;

function summarize(section: SaveWindow[], key: 'a' | 'b') {
  const medianOf = (metric: Stat) => centre(section.map((w) => w[key][metric]));
  return {
    at: medianOf('at'),
    next: medianOf('next'),
    total: medianOf('total'),
    peak: medianOf('peak'),
    error: medianOf('error'),
  };
}

export function compareActions(rows: SaveWindow[]) {
  const delta = rows.map(({ a, b }) => a.at - b.at);
  return {
    count: rows.length,
    shorter: delta.filter((x) => x > 0).length,
    medianDelta: centre(delta),
    minDelta: Math.min(...delta),
    maxDelta: Math.max(...delta),
    a: summarize(rows, 'a'),
    b: summarize(rows, 'b'),
  };
}

export function compareVersions(runs: Record<CaptureId, ShotRun>) {
  const one = pairSurvey(runs.A1, runs.B1),
    two = pairSurvey(runs.A2, runs.B2);
  if (one.length !== 1679 || two.length !== one.length)
    throw new Error('Expected two complete pairs');
  const windows = [one, two].flatMap((series, i) =>
    saveActions.map((action) => aroundAction(series, action, i + 1)),
  );
  const total = [...one, ...two],
    slow = (key: 'a' | 'b') => total.filter((x) => x[key] > 1000 / 24).length;
  return {
    windows,
    saves: compareActions(windows.filter((w) => w.change)),
    controls: compareActions(windows.filter((w) => !w.change)),
    all: { perBuild: total.length, slowA: slow('a'), slowB: slow('b') },
  };
}

export function actionsCsv(windows: SaveWindow[]) {
  return (
    [
      'pair,take_id,action_frame,revision_change,offset,frame,v100_ms,v101_ms,v100_minus_v101_ms',
      ...windows.flatMap(({ pair, take, frame, change, a, b }) =>
        a.values.map((ms, n) =>
          [
            pair,
            take,
            frame,
            Number(change),
            n - 2,
            frame + n - 2,
            ms.toFixed(5),
            b.values[n].toFixed(5),
            (ms - b.values[n]).toFixed(5),
          ].join(','),
        ),
      ),
    ].join('\r\n') + '\r\n'
  );
}

export type Spot = { pair: 1 | 2; take: Chapter['take']; offset: number };
export const initialSpot: Spot = { pair: 1, take: 9, offset: 0 };

// Offset 0 is E. A copied URL points to a recorded observation, never to an
// array index. Invalid or missing coordinates return to the same landmark.
export function readSpot(value: string | null): Spot {
  const match = value?.match(/^([12])\.([1-9]\d?)\.(-[12]|[0-6])$/);
  if (!match) return initialSpot;
  const action = saveActions.find((p) => p.take === Number(match[2]));
  if (!action) return initialSpot;
  return { pair: match[1] === '1' ? 1 : 2, take: action.take, offset: Number(match[3]) };
}
export function spotId(spot: Spot) {
  const full = [spot.pair, spot.take, spot.offset].join('.');
  return full === '1.9.0' ? '' : full;
}

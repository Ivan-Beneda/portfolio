import { paths } from './paths.js';

// Reviewed building codes only. Prefix search belongs to Kompas, not to an
// automatic estimate. In particular SMS and SMŠ do not name the same place.
const campuses = {
  herdu: ['SMS35', 'UCPC605', 'UCPC611', 'OKO'],
  hajdoczyho: ['PMH233', 'PMH01', 'ZMH331', 'ZMHCH', 'LABH326', 'SMH16', 'SMH329', 'UCPCH328'],
  vjame: ['JC11'],
  skladova: ['S102', 'S104', 'S106'],
  spacince: ['PMŠ11', 'SMŠ21', 'ZMŠ', 'UCPCŠPC1', 'LABMIKBIO'],
};
const rooms = new Map(
  Object.entries(campuses).flatMap(([building, codes]) =>
    codes.map((code) => [code, Object.freeze({ building, code })])
  )
);
export const roomCodes = Object.freeze([...rooms.keys()]);
export const speeds = Object.freeze([3.6, 4.8, 6]);
export const reserves = Object.freeze([0, 5, 10, 15, 20, 30]);
export const defaults = Object.freeze({ pace: 4.8, reserve: 5 });

export function knownRoom(value) {
  if (typeof value !== 'string') return null;
  const code = value.normalize('NFC').trim();
  if (!/^[a-zA-ZŠš0-9]+$/u.test(code)) return null;
  return rooms.get(code.toUpperCase()) ?? null;
}

function pathway(from, to) {
  if (!Object.hasOwn(campuses, from) || !Object.hasOwn(campuses, to)) return null;
  const a = from + '/' + to;
  const b = to + '/' + from;
  if (Object.hasOwn(paths, a)) return paths[a];
  if (!Object.hasOwn(paths, b)) return null;
  return { metres: paths[b].metres, points: paths[b].points.toReversed() };
}

// Use fragment identifiers for reviewed buildings alone. No times, class
// labels, room text, storage keys or manual pace settings leave this page.
export function walkHref(row, language, where) {
  if (row?.kind !== 'walk' || !pathway(row.from, row.to)) return null;
  const base = where.pathname.startsWith('/play/semester-fpv/')
    ? where.origin
    : 'https://ivan-beneda.vezen.chatgpt.site';
  const url = new URL('/play/kompas-ucm/', base);
  url.searchParams.set('lang', language === 'en' ? 'en' : 'sk');
  url.hash = 'from=' + row.from + '&to=' + row.to;
  return url.href;
}

export function transfer(a, b, options = defaults, blocked = false) {
  const first = knownRoom(a.room),
    second = knownRoom(b.room);
  const from = first?.building,
    to = second?.building;
  const gap = b.start - a.end;
  const base = { a, b, from, to, gap };
  if (![a.end, b.start].every((time) => Number.isInteger(time) && time >= 360 && time <= 1320))
    return { ...base, kind: 'invalid' };
  if (gap < 0) return { ...base, kind: 'overlap' };
  if (blocked) return { ...base, kind: 'blocked' };
  if (!first || !second) return { ...base, kind: 'unmapped' };
  if ([first.code, second.code].includes('OKO')) return { ...base, kind: 'venue' };
  if ([from, to].includes('spacince')) return { ...base, kind: 'regional' };
  if (from === to) return { ...base, kind: 'indoor' };
  const path = pathway(from, to);
  if (!path) return { ...base, kind: 'unmapped' };
  const { pace, reserve } = options;
  if (!speeds.includes(pace) || !reserves.includes(reserve)) return { ...base, kind: 'invalid' };
  const walk = Math.ceil((path.metres * 60) / (pace * 1000));
  const needed = walk + reserve;
  return {
    ...base,
    kind: 'walk',
    pace,
    reserve,
    walk,
    needed,
    distance: path.metres,
    slack: gap - needed,
    arrival: a.end + walk,
    ready: a.end + needed,
  };
}

export function routePoints(row) {
  return row.kind === 'walk' ? pathway(row.from, row.to)?.points : null;
}

// Compute odd and even ISO weeks separately. An all-week class can have two
// different neighbours. Never skip an unknown room or cross a day boundary.
export function transfers(blocks, parity, options = defaults) {
  if (!['odd', 'even'].includes(parity)) return [];
  const active = blocks
    .filter((b) => b.week === 'all' || b.week === parity)
    .sort(
      (a, b) => a.day - b.day || a.start - b.start || a.end - b.end || a.id.localeCompare(b.id)
    );
  const conflicts = new Set();
  for (let i = 0; i < active.length; i++) {
    const a = active[i];
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      if (b.day !== a.day || b.start >= a.end) break;
      conflicts.add(a.id);
      conflicts.add(b.id);
    }
  }
  const rows = [];
  for (let i = 1; i < active.length; i++) {
    const a = active[i - 1],
      b = active[i];
    if (a.day !== b.day) continue;
    rows.push(transfer(a, b, options, conflicts.has(a.id) || conflicts.has(b.id)));
  }
  return rows;
}

// Replacing the edited slot in memory also removes its old neighbours. Keep
// a pair only once if both weekly patterns yield the same result.
export function draftTransfers(blocks, draft, options = defaults) {
  const candidate = [...blocks.filter((b) => b.id !== draft.id), draft];
  const rows = new Map();
  for (const parity of ['odd', 'even']) {
    for (const row of transfers(candidate, parity, options)) {
      const { a, b } = row;
      if (a.id !== draft.id && b.id !== draft.id) continue;
      const key = [a.id, b.id, row.kind].join('/');
      if (rows.has(key)) rows.get(key).week = 'all';
      else rows.set(key, { ...row, week: parity });
    }
  }
  return [...rows.values()];
}

// A fictional recurring Monday. Its IDs, rooms and hours remain outside
// personal selection data, calendar exports, storage and all URLs.
export const sample = Object.freeze(
  [
    ['studio', 495, 585, 'SMS35', 'all'],
    ['lecture', 600, 675, 'JC11', 'odd'],
    ['lecture-alt', 600, 675, 'PMH233', 'even'],
    ['lab', 720, 795, 'S104', 'all'],
    ['project', 805, 850, 'S102', 'all'],
    ['field', 910, 970, 'SMŠ21', 'all'],
  ].map(([id, start, end, room, week]) => Object.freeze({ id, day: 1, start, end, room, week }))
);

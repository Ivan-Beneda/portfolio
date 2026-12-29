import { laterQuery, timing } from './changes.js';
import { local } from './clock.js';
import { publicLinks } from './sources.js';

export const delayLimit = 30 * 60;

// Start at the first elapsed second after the planned departure, even during
// the repeated autumn hour. The walk and the chosen margin have already been
// budgeted. Subsequent changes still use the original margin.
export function delayQuery(saved) {
  const { result, picked, index, query } = saved;
  const transfer = timing(result.journeys[picked], index, query.minutes);
  if (!transfer || transfer.spare < 0 || !Number.isInteger(transfer.spare)) throw Error('transfer');
  return { ...laterQuery(saved), sweep: Math.max(0, delayLimit - transfer.spare) };
}

// Input is the planner's full Pareto order (arrival, changes, latest boarding),
// before the ordinary 60-row display limit. An event supersedes the winner
// only if it can still be boarded after that winner has left.
export function winners(events, start, sweep) {
  if (!Number.isInteger(sweep) || sweep < 0 || sweep > delayLimit || !Number.isInteger(start))
    throw Error('sweep');
  const end = start + sweep - 1;
  let ready = start;
  const kept = [];
  for (const event of events) {
    if (ready > end) break;
    if (event.dep < ready) continue;
    kept.push(event);
    ready = event.dep + 1;
  }
  return kept;
}

// The choice applies *after* missing the planned departure. An original
// continuation can itself include a change, and must remain unchanged.
export function delayBoard(saved, result, directOnly = false) {
  const { query, index, picked } = saved;
  const original = saved.result.journeys[picked];
  const transfer = timing(original, index, query.minutes);
  if (!transfer || transfer.spare < 0 || result.start !== transfer.point.dep + 1)
    throw Error('transfer');
  const incoming = original.legs[index - 1],
    alight = incoming.stops.at(-1);
  const ready = alight.arr + transfer.walk + transfer.buffer;
  const legs = original.legs.slice(index);
  legs[0] = { ...legs[0], change: null };
  const planned = {
    legs,
    departure: transfer.point.dep,
    arrival: original.arrival,
    changes: legs.filter((l) => l.change && !l.change.through).length,
  };
  const later = directOnly ? result.direct : result.journeys;
  if (!later || (directOnly && later.some((j) => j.changes))) throw Error('replacement');
  const journeys = [planned, ...later];
  const rows = [];
  let from = 0;
  for (const [i, journey] of journeys.entries()) {
    if (from > delayLimit) break;
    if (journey.legs[0].stops[0].point !== transfer.point.point) throw Error('boarding-point');
    const to = Math.min(delayLimit, journey.departure - ready);
    if (to < from) throw Error('order');
    rows.push({ from, to, pick: i, impact: journey.arrival - planned.arrival });
    from = to + 1;
  }
  if (from <= delayLimit) rows.push({ from, to: delayLimit, pick: -1, impact: null });
  return {
    rows,
    journeys,
    planned,
    incoming,
    alight,
    ready,
    horizon: result.firstEnd - 1,
    directOnly,
    used: original.changes - planned.changes,
    originalChanges: original.changes,
    ...transfer,
  };
}

export const tolerance = [0, 5, 10, 15, 20, 30, 45, 60];

// Offer the actual arrival times alongside the original minute presets.
// Use the union so changing the strategy never moves the selected goal.
export function arrivalOptions(...boards) {
  const values = new Set(tolerance);
  for (const board of boards) {
    for (const row of board?.rows ?? []) {
      if (row.impact > 0 && row.impact <= 3600) values.add(row.impact / 60);
    }
  }
  return [...values].sort((a, b) => a - b);
}

// A deadline is a limit on arrival at the destination, not on the
// incoming delay. It may still be met on one of the later services.
export function deadline(board, extra = 0) {
  const offset = Math.round(extra * 60);
  if (!Number.isFinite(extra) || offset < 0 || offset > 3600 || offset / 60 !== extra)
    throw Error('deadline');
  const target = board.planned.arrival + offset;
  const last = board.rows.findLast((row) => row.pick >= 0 && board.journeys[row.pick].arrival <= target);
  return { target, limit: last.to };
}

export function rowAt(board, seconds) {
  if (!Number.isInteger(seconds) || seconds < 0 || seconds > delayLimit) throw Error('delay');
  return board.rows.find((row) => seconds <= row.to);
}

export const firstDifference = (fastest) =>
  fastest.rows.find((row) => row.pick > 0 && fastest.journeys[row.pick].changes);

// Keep three distinct quantities: incoming lateness, missed departure(s)
// and the change to final arrival. All arithmetic is on the elapsed axis.
export function decision(board, seconds) {
  const row = rowAt(board, seconds);
  const journey = board.journeys[row.pick] ?? null;
  const previous = row.from ? board.journeys[rowAt(board, row.from - 1).pick] : null;
  const ready = board.ready + seconds;
  return {
    row,
    journey,
    previous,
    alight: board.alight.arr + seconds,
    ready,
    spare: journey ? journey.departure - ready : null,
    missedBy: previous ? ready - previous.departure : null,
    originalMargin: board.spare - seconds,
    changes: journey ? board.used + journey.changes : null,
  };
}

// A "direct" choice is from the fixed boarding point onwards. Its price
// is the difference to the fastest feasible arrival at the SAME delay.
export function compareChoices(fastest, direct, seconds) {
  const best = decision(fastest, seconds);
  const other = decision(direct, seconds);
  const cost = best.journey && other.journey ? other.journey.arrival - best.journey.arrival : null;
  return { best, other, cost };
}

// Include the numeric UTC offset, not just a local time which can repeat.
export function civil(sec) {
  const { date, time, second } = local(sec);
  const stamp = date + 'T' + time + ':' + second;
  const shift = Math.round((Date.parse(stamp + 'Z') / 1000 - sec) / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    stamp +
    (shift >= 0 ? '+' : '-') +
    pad(Math.trunc(Math.abs(shift) / 60)) +
    ':' +
    pad(Math.abs(shift) % 60)
  );
}

function quoted(value) {
  let s = String(value ?? '').replace(/[\r\n\t]+/g, ' ');
  if (typeof value === 'string' && /^[\s\u0000-\u001f]*[=\-+@＝＋−＠]/u.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}

export function delayCsv(board, view, english = false, extra = 0) {
  const { target, limit } = deadline(board, extra);
  const { rows, journeys, alight, point, ready, incoming, planned } = board;
  const feeds = view.feeds.filter((f) => f.id === 'city' || f.id === 'region');
  const attribution = feeds.length
    ? 'IDS BK ' +
      publicLinks.openData +
      ' ' +
      feeds
        .map(
          (f) =>
            (f.id === 'city'
              ? 'DPB a.s. · ' + (english ? 'adapted' : 'spracované') + ' · CC BY 4.0 ' + publicLinks.ccBy
              : 'RAD') +
            ' [' +
            f.start +
            ' / ' +
            f.end +
            '] ' +
            civil(f.fetched)
        )
        .join(' | ')
    : english
      ? 'Fictional demo · not for travel'
      : 'Vymyslená ukážka · neplatí na cestovanie';
  const lines = [
    english
      ? [
          'Delay from (s)',
          'Through (s)',
          'Service',
          'Incoming line',
          'Alight',
          'Scheduled arrival',
          'Walk (s)',
          'Buffer (s)',
          'Ready from',
          'Ready through',
          'Boarding point',
          'Platform',
          'Planned departure',
          'Planned destination arrival',
          'Onward lines',
          'Departure',
          'Destination',
          'Arrival',
          'Arrival change (s)',
          'Changes left on journey',
          'Departure window end (inclusive)',
          'Basis',
          'Source',
          'Arrive by',
          'Within deadline',
          'Maximum tested delay meeting deadline (s)',
        ]
      : [
          'Meškanie od (s)',
          'Vrátane do (s)',
          'Spojenie',
          'Príchod linkou',
          'Výstup',
          'Plánovaný príchod',
          'Presun (s)',
          'Rezerva (s)',
          'Pripravený od',
          'Pripravený do',
          'Nástup',
          'Nástupište',
          'Pôvodný odchod',
          'Pôvodný príchod do cieľa',
          'Ďalšie linky',
          'Odchod',
          'Cieľ',
          'Príchod',
          'Zmena príchodu (s)',
          'Počet prestupov po nástupe',
          'Koniec okna odchodov vrátane',
          'Podklad',
          'Zdroj',
          'V cieli do',
          'V limite',
          'Najvyššie skúšané meškanie v limite (s)',
        ],
  ];
  for (const row of rows) {
    const j = journeys[row.pick];
    const label = (
      english ? ['Planned', 'Alternative', 'None in window'] : ['Pôvodné', 'Náhradné', 'Žiadne v okne']
    )[row.pick === 0 ? 0 : j ? 1 : 2];
    lines.push([
      row.from,
      row.to,
      label,
      incoming.line.code,
      alight.name,
      civil(alight.arr),
      board.walk,
      board.buffer,
      civil(ready + row.from),
      civil(ready + row.to),
      point.name,
      point.platform,
      civil(point.dep),
      civil(planned.arrival),
      j?.legs.map((l) => l.line.code).join(' → '),
      j ? civil(j.departure) : '',
      planned.legs.at(-1).stops.at(-1).name,
      j ? civil(j.arrival) : '',
      row.impact,
      j?.changes,
      civil(board.horizon),
      (english
        ? 'Scheduled model only. No live data or guarantee. '
        : 'Model z poriadku. Bez živých údajov a garancie. ') +
        (board.directOnly
          ? english
            ? 'After a miss, direct from boarding point.'
            : 'Po zmeškaní priamo z miesta nástupu.'
          : english
            ? 'After a miss, earliest arrival.'
            : 'Po zmeškaní najskorší príchod.'),
      attribution,
      civil(target),
      j ? (j.arrival <= target ? 1 : 0) : '',
      limit,
    ]);
  }
  return (
    '\uFEFF' + lines.map((line) => line.map(quoted).join(english ? ',' : ';')).join('\r\n') + '\r\n'
  );
}

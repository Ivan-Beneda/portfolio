// All views derive from the existing municipal demonstration log. No write path.
import {
  badge,
  deadline,
  finishedInTime,
  free,
  historyLabels,
  impacts,
  late,
  materials,
  MAX_HOUR,
  phases,
  points,
  slot,
  teams,
  topics,
} from './data.js';

export const shiftDay = (hour) => Math.min(Math.floor(hour / 8), MAX_HOUR / 8 - 1);
export const shiftEnd = (day) => Math.min(MAX_HOUR, (day + 1) * 8);
export const shiftClock = (hour, sk) =>
  hour === MAX_HOUR ? (sk ? 'Deň 30 · 16:00' : 'Day 30 · 16:00') : slot(hour, sk);

export const filters = ['open', 'late', 'review', 'later', 'following', 'done', 'all'];
export const stepNames = {
  assign: ['Prideliť', 'Assign'],
  start: ['Začať', 'Start'],
  finish: ['Dokončiť', 'Finish'],
  wait: ['Čakať na výjazd', 'Await visit'],
  blocked: ['Posádka pracuje', 'Crew busy'],
  full: ['Bez termínu', 'No slot'],
  review: ['Skontrolovať', 'Review'],
  done: ['Potvrdené', 'Verified'],
};

// Same allocation window and skill rules as the command validator. A completed
// visit still owns its booking, even when a new visit is requested on review.
export function openings(city, c) {
  if (c.status !== 0) return [];
  const result = [];
  for (let hour = city.hour; hour < Math.min(city.hour + 16, MAX_HOUR); hour++) {
    for (const team of topics[c.topic].crews)
      if (free(city, team, hour)) result.push({ team, hour });
  }
  return result;
}

export function nextStep(city, c) {
  const busy =
    c.team === null
      ? null
      : city.cases.find((x) => x.id !== c.id && x.team === c.team && x.status === 2);
  if (c.status === 0) {
    const first = openings(city, c)[0];
    return first ? { step: 'assign', ...first } : { step: 'full' };
  }
  if (c.status === 1) {
    if (c.visit > city.hour) return { step: 'wait', hour: c.visit, team: c.team };
    if (busy) return { step: 'blocked', blockedBy: busy.id };
    return { step: 'start' };
  }
  if (c.status === 2) return { step: 'finish' };
  if (c.status === 3) return { step: 'review' };
  return { step: 'done' };
}

// Reading order belongs to this desk view. The Dispatch suggestion keeps
// its original rule for the subset of tickets still needing assignment.
export function rank(city, c) {
  const next = nextStep(city, c);
  const overdue = late(city, c);
  const actionable = ['assign', 'start', 'finish', 'review'].includes(next.step);
  const lane =
    next.step === 'done'
      ? 5
      : !actionable
        ? 4
        : overdue
          ? 0
          : next.step === 'review'
            ? 1
            : next.step === 'finish' || next.step === 'start'
              ? 2
              : 3;
  return { c, next, overdue, actionable, lane, due: deadline(c) };
}
export function ordered(city) {
  return city.cases
    .map((c) => rank(city, c))
    .sort((a, b) => a.lane - b.lane || a.due - b.due || b.c.impact - a.c.impact || a.c.id - b.c.id);
}
export function visible(item, filter = 'open') {
  switch (filter) {
    case 'all':
      return true;
    case 'done':
      return item.c.status === 4;
    case 'late':
      return item.overdue;
    case 'later':
      return item.lane === 4;
    case 'review':
      return item.next.step === 'review';
    case 'following':
      return item.c.following;
    default:
      return item.c.status !== 4;
  }
}

export function forecast(city) {
  const at = city.hour + 1;
  if (at > MAX_HOUR) return null;
  return {
    at,
    due: city.cases.filter((c) => c.status < 3 && deadline(c) === at).map((c) => c.id),
    visits: city.cases.filter((c) => c.status === 1 && c.visit === at).map((c) => c.id),
  };
}

// Return a finite command only if the preview matches the current selection.
// The server checks its revision and the full command again when confirmed.
export function command(city, c, op, choice) {
  if (!c) return null;
  if (op === 'tick') return city.hour < MAX_HOUR ? ['tick'] : null;
  const { step } = nextStep(city, c);
  if (op === 'assign' && step === 'assign' && choice) {
    return openings(city, c).some((x) => x.team === choice.team && x.hour === choice.hour)
      ? ['assign', c.id, choice.team, choice.hour]
      : null;
  }
  if (op === step && ['start', 'finish'].includes(step)) return [op, c.id];
  if (step === 'review') {
    if (op === 'check') return [op, c.id];
    if (op === 'reopen' && !c.reopened && city.hour < MAX_HOUR) return [op, c.id];
  }
  return null;
}

// Reconstruct the end of the selected shift. Follow flags have no event
// history, so omit them rather than projecting a current bookmark backwards.
export function asOf(c, hour) {
  const log = c.log.filter((e) => e[0] <= hour);
  if (!log.length) return null;
  const row = {
    id: c.id,
    topic: c.topic,
    point: c.point,
    material: c.material,
    impact: c.impact,
    created: c.created,
    log,
    team: null,
    visit: null,
    finished: null,
    reopened: false,
    status: 0,
  };
  for (const [at, k, crew, visit] of log) {
    if (k === 1) {
      row.team = crew;
      row.visit = visit;
    }
    if (k === 3) row.finished = at;
    if (k === 5) {
      row.team = null;
      row.visit = null;
      row.finished = null;
      row.reopened = true;
    }
    row.status = k === 5 ? 0 : k;
  }
  return row;
}
export function handover(city, day = shiftDay(city.hour)) {
  if (!Number.isInteger(day) || day < 0 || day > shiftDay(city.hour)) throw RangeError('shift');
  const start = day * 8,
    stop = shiftEnd(day);
  // The service allows work confirmation at the terminal clock. It belongs
  // to the thirtieth shift, not to an imaginary thirty-first day.
  const at = Math.min(city.hour, stop === MAX_HOUR ? stop : stop - 1);
  const snapshot = { hour: at, cases: city.cases.map((c) => asOf(c, at)).filter(Boolean) };
  const incoming = city.cases
    .map((c) => asOf(c, start - 1))
    .filter((c) => c && c.status !== 4).length;
  const created = snapshot.cases.filter((c) => c.created >= start).length;
  const rows = ordered(snapshot).filter(({ c }) => c.status !== 4 || c.log.at(-1)[0] >= start);
  const resolved = rows.filter(({ c }) => c.status === 4).length;
  const outgoing = rows.length - resolved;
  if (incoming + created - resolved !== outgoing) throw Error('balance');
  return {
    day,
    start,
    at,
    active: shiftDay(city.hour) === day && city.hour < MAX_HOUR,
    incoming,
    created,
    resolved,
    outgoing,
    rows,
    overdue: rows.filter((r) => r.overdue).length,
    review: rows.filter((r) => r.next.step === 'review').length,
    returned: rows.filter(({ c }) => c.log.some((e) => e[0] >= start && e[1] === 5)).length,
    onTime: rows.filter(({ c }) => c.status === 4 && finishedInTime(c)).length,
  };
}

export function eventLabel(c, e, sk) {
  const [hour, k, crew, visit] = e;
  const label = (pair) => pair[sk ? 0 : 1];
  const text = k === 3 ? label(topics[c.topic].result) : label(historyLabels[k]);
  const detail = k === 1 ? ' · ' + label(teams[crew]) + ' · ' + shiftClock(visit, sk) : '';
  return shiftClock(hour, sk) + ' · ' + text + detail;
}
export function jobTitle(c, sk) {
  const index = sk ? 0 : 1;
  return (
    topics[c.topic].title[index] + (c.material < 4 ? ' · ' + materials[c.material][index] : '')
  );
}

// One row per incoming or new case. Show the terminal status and that shift's
// events. Blank event histories identify cases carried without changes.
export function sheetRows(snapshot, sk) {
  const label = (pair) => pair[sk ? 0 : 1];
  const when = (h) => (h == null ? '' : shiftClock(h, sk));
  const head = sk
    ? [
        'Ukážka',
        'Zmena',
        'Stav k',
        'Podnet',
        'Miesto',
        'Problém',
        'Dopad',
        'Prijaté',
        'Príjem',
        'Stav',
        'Ďalší krok',
        'Termín',
        'Včasnosť práce',
        'Posádka',
        'Výjazd',
        'Dokončenie',
        'Odovzdať',
        'Udalosti zmeny',
        'Zdroj miest',
      ]
    : [
        'Demo',
        'Shift',
        'As of',
        'Case',
        'Point',
        'Issue',
        'Impact',
        'Received',
        'Entry',
        'Status',
        'Next step',
        'Target',
        'Work timeliness',
        'Crew',
        'Visit',
        'Completion',
        'Carry over',
        'Shift events',
        'Location source',
      ];
  return [
    head,
    ...snapshot.rows.map(({ c, next, overdue }) => {
      const timing =
        c.finished !== null
          ? finishedInTime(c)
            ? ['Včas', 'On time']
            : ['Neskoro', 'Late']
          : overdue
            ? ['Po termíne', 'Overdue']
            : ['Pred termínom', 'Before target'];
      return [
        label(['Fiktívne podnety', 'Fictional cases']),
        snapshot.day + 1,
        when(snapshot.at),
        badge(c.id),
        points[c.point][0],
        jobTitle(c, sk),
        label(impacts[c.impact]),
        when(c.created),
        label(c.created < snapshot.start ? ['Prevzaté', 'Carried in'] : ['Nové', 'New']),
        label(phases[c.status]),
        label(stepNames[next.step]),
        when(deadline(c)),
        label(timing),
        c.team === null ? '' : label(teams[c.team]),
        when(c.visit),
        when(c.finished),
        label(c.status === 4 ? ['Nie', 'No'] : ['Áno', 'Yes']),
        c.log
          .filter((e) => e[0] >= snapshot.start)
          .map((e) => eventLabel(c, e, sk))
          .join(' | '),
        'Mesto Trnava · CC BY 4.0 · 12.12.2026',
      ];
    }),
  ];
}

// Route planning and sample dispatch rules. The same module runs in the
// browser for previews and on the server for authoritative commands.
// All scheduling values are local civil minutes, all amounts integer cents.
export const CLASS = Object.freeze(['waiting', 'planned', 'travel', 'active', 'done']);
export const GRID = Object.freeze({ start: 360, end: 1140, step: 15, rest: 30 });
export const DEMO_LIMIT = 140;
export const BOOK_LIMIT = 38;
export const SHIFT_LIMIT = 6;
export const MAX_DRIVE = 36 * (GRID.end - GRID.start);

export class Issue extends Error {
  constructor(code, detail = {}) {
    super(code);
    this.code = code;
    this.detail = detail;
  }
}
function requireThat(test, code = 'invalid', detail = {}) {
  if (!test) throw new Issue(code, detail);
}
function integer(v, min = 1, max = 9999999) {
  requireThat(Number.isSafeInteger(v) && v >= min && v <= max);
  return v;
}
function minute(v, lo = GRID.start, hi = GRID.end) {
  requireThat(integer(v, lo, hi) % GRID.step === 0);
  return v;
}
function fields(o, keys) {
  requireThat(o !== null && typeof o === 'object' && !Array.isArray(o));
  const allowed = ['op', ...keys.split(' ')];
  requireThat(
    Object.keys(o).length === allowed.length && allowed.every((k) => Object.hasOwn(o, k)),
  );
}
export function lookup(rows, id) {
  const found = rows.find((row) => row.id === id);
  requireThat(!!found, 'missing');
  return found;
}
export function moveDate(s, n) {
  const d = new Date(s + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function dateWithin(value, cat) {
  requireThat(
    typeof value === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(value) &&
      value >= cat.demoDate &&
      value < moveDate(cat.demoDate, cat.days),
    'date',
  );
  requireThat(moveDate(value, 0) === value, 'date');
  return value;
}
function partList(s, parts) {
  requireThat(Array.isArray(parts) && parts.length <= 12);
  const ids = new Set();
  const items = parts.map((pair) => {
    requireThat(Array.isArray(pair) && pair.length === 2);
    const [item, qty] = pair;
    lookup(s.items, integer(item));
    requireThat(!ids.has(item), 'duplicate');
    ids.add(item);
    return [item, integer(qty, 1, 999)];
  });
  return items.sort((a, b) => a[0] - b[0]);
}
function validWindow(catalog, form) {
  const { date, priority, earliest, latest, duration } = form;
  dateWithin(date, catalog);
  integer(priority, 1, 3);
  minute(earliest);
  minute(latest);
  minute(duration, 15, 240);
  requireThat(earliest + duration <= latest, 'window');
  return { date, priority, earliest, latest, duration };
}

export function demo(cat) {
  const { crews, stops, roads } = cat;
  const jobs = cat.orders.map((row) => {
    const issue = lookup(cat.issues, row.issue);
    return {
      ...row,
      date: cat.demoDate,
      duration: issue.duration,
      parts: issue.parts,
      note: '',
      result: row.state === 'done' ? 1 : 0,
    };
  });
  const items = cat.items.map(({ opening, ...item }) => item);
  const moves = cat.items
    .filter((i) => i.opening > 0)
    .map((i) => ({ rev: 0, at: 0, job: 0, item: i.id, delta: i.opening, reason: 'opening' }));
  for (const order of jobs)
    if (order.state === 'done')
      for (const [item, qty] of order.parts)
        moves.push({ rev: 0, at: 0, job: order.id, item, delta: -qty, reason: 'issue' });
  return {
    rev: 0,
    book: 'sample',
    base: cat.demoDate,
    crews,
    stops,
    roads,
    items,
    moves,
    jobs,
    absences: [],
    events: [],
  };
}

// Graph distances are user-supplied minutes on undirected edges. Cache a
// complete source tree per visited site. The data source never calls a map API.
const matrices = new WeakMap();
export function path(s, from, to) {
  if (from === to) return { minutes: 0, nodes: [from] };
  let cache = matrices.get(s.roads);
  if (!cache) {
    cache = new Map();
    matrices.set(s.roads, cache);
  }
  if (!cache.has(from)) {
    const times = new Map([[from, 0]]),
      prior = new Map();
    const unvisited = new Set(s.stops.map((r) => r.id));
    while (unvisited.size) {
      let current = 0,
        t = Infinity;
      for (const node of unvisited) {
        const d = times.get(node);
        if (d !== undefined && (d < t || (d === t && node < current))) {
          t = d;
          current = node;
        }
      }
      if (!current) break;
      unvisited.delete(current);
      for (const road of s.roads) {
        const n = road.a === current ? road.b : road.b === current ? road.a : 0;
        if (!n || !unvisited.has(n)) continue;
        const alt = t + road.time;
        if (alt < (times.get(n) ?? Infinity)) {
          times.set(n, alt);
          prior.set(n, current);
        }
      }
    }
    cache.set(from, { times, prior });
  }
  const { times, prior } = cache.get(from);
  requireThat(times.has(to), 'route');
  const nodes = [to];
  let at = to;
  while (at !== from) {
    at = prior.get(at);
    nodes.unshift(at);
  }
  return { minutes: times.get(to), nodes };
}
export const absent = (s, crew, date) => s.absences.some((d) => d.crew === crew && d.date === date);
const occupies = (j) => j.state !== 'waiting';
const reserving = (j) => occupies(j) && j.state !== 'done';
const locked = (j) => j.state === 'travel' || j.state === 'active' || j.state === 'done';
export function inventory(s, except = 0) {
  const quantities = new Map(s.items.map((i) => [i.id, { ...i, onHand: 0, held: 0, free: 0 }]));
  for (const m of s.moves) quantities.get(m.item).onHand += m.delta;
  for (const j of s.jobs)
    if (j.id !== except && reserving(j))
      for (const [id, n] of j.parts) quantities.get(id).held += n;
  for (const i of quantities.values()) i.free = i.onHand - i.held;
  return quantities;
}
// Read-only stock forecast. Reservations already include every booked shift.
// Only unassigned jobs enter pending demand, so a booking cannot double count.
export function replenishment(s) {
  const quantities = inventory(s);
  for (const i of quantities.values()) {
    i.pending = 0;
    i.orders = [];
  }
  for (const j of s.jobs)
    if (j.state === 'waiting') {
      for (const [id, n] of j.parts) {
        const item = quantities.get(id);
        item.pending += n;
        item.orders.push({ job: j.id, date: j.date, qty: n });
      }
    }
  const list = [];
  for (const item of quantities.values()) {
    const shortage = Math.max(0, item.pending - item.free);
    const needed = Math.max(0, item.pending + item.minimum - item.free);
    if (needed > 0) list.push({ ...item, needed, shortage, amount: needed * item.price });
  }
  return list.sort(
    (a, b) =>
      Number(b.shortage > 0) - Number(a.shortage > 0) || a.bin.localeCompare(b.bin) || a.id - b.id,
  );
}
export function shortage(s, j) {
  const amounts = inventory(s, j.id);
  return j.parts
    .filter(([id, n]) => n > amounts.get(id).free)
    .map(([item, n]) => ({ item, need: n - amounts.get(item).free }));
}
export function cost(s, j) {
  return j.parts.reduce((sum, [id, n]) => sum + lookup(s.items, id).price * n, 0);
}
export function shiftJobs(s, id, date, except = 0) {
  return s.jobs
    .filter((j) => j.id !== except && j.date === date && j.crew === id && occupies(j))
    .sort((a, b) => a.at - b.at || a.id - b.id);
}
function overlapsRest(c, from, to) {
  return c.rest !== 0 && from < to && from < c.rest + GRID.rest && to > c.rest;
}

// Fit a contiguous drive into each gap. Delay departure as long as possible
// on the inbound leg. Return immediately after the final job unless on break.
export function itinerary(s, c, jobs) {
  let prev = 1,
    ready = c.start,
    prevJob = 0,
    driving = 0,
    work = 0;
  const legs = [];
  for (const j of jobs) {
    const end = j.at + j.duration;
    requireThat(j.at >= c.start && end <= c.end, 'hours', { crew: c.id });
    requireThat(!overlapsRest(c, j.at, end), 'rest', { crew: c.id });
    requireThat(ready <= j.at, 'busy', { a: prevJob, b: j.id });
    const trip = path(s, prev, j.site);
    let leave = j.at - trip.minutes;
    if (overlapsRest(c, leave, j.at)) leave = c.rest - trip.minutes;
    requireThat(leave >= ready, 'travel', {
      a: prevJob,
      b: j.id,
      minutes: trip.minutes,
      missing: ready - leave,
    });
    legs.push({ ...trip, from: prev, to: j.site, job: j.id, leave });
    prev = j.site;
    prevJob = j.id;
    ready = end;
    driving += trip.minutes;
    work += j.duration;
  }
  const last = path(s, prev, 1);
  if (overlapsRest(c, ready, ready + last.minutes)) ready = c.rest + GRID.rest;
  requireThat(ready + last.minutes <= c.end, 'return', { a: prevJob, minutes: last.minutes });
  if (prevJob) legs.push({ ...last, from: prev, to: 1, job: 0, leave: ready });
  return { jobs, legs, driving: driving + last.minutes, work, back: ready + last.minutes };
}
function checkPlacement(cat, s, j, crew, at, missing) {
  const c = lookup(s.crews, integer(crew));
  minute(at);
  requireThat(!locked(j), 'locked');
  const skill = lookup(cat.issues, j.issue).skill;
  requireThat(c.skills.includes(skill), 'skill', { skill });
  requireThat(!absent(s, c.id, j.date), 'absent');
  requireThat(at >= j.earliest && at + j.duration <= j.latest, 'window');
  const others = shiftJobs(s, crew, j.date, j.id);
  requireThat(!others.some((o) => locked(o) && o.at + o.duration > at), 'past');
  const trial = { ...j, crew, at, state: 'planned' };
  const jobs = [...others, trial].sort((a, b) => a.at - b.at || a.id - b.id);
  const plan = itinerary(s, c, jobs);
  requireThat(!missing.length, 'stock', missing[0]);
  const base = itinerary(s, c, others);
  const entry = plan.legs.find((leg) => leg.job === j.id);
  return { crew, at, entry, plan, extra: plan.driving - base.driving };
}
export function preview(cat, s, j, crew, at) {
  try {
    return checkPlacement(cat, s, j, crew, at, shortage(s, j));
  } catch (err) {
    if (!(err instanceof Issue)) throw err;
    return { error: err.code, detail: err.detail };
  }
}
export function openings(cat, s, j) {
  const slots = [],
    missing = shortage(s, j);
  if (locked(j) || missing.length) return slots;
  for (const c of s.crews) {
    if (!c.skills.includes(lookup(cat.issues, j.issue).skill) || absent(s, c.id, j.date)) continue;
    for (
      let at = Math.max(j.earliest, c.start);
      at + j.duration <= Math.min(c.end, j.latest);
      at += GRID.step
    ) {
      try {
        slots.push(checkPlacement(cat, s, j, c.id, at, missing));
      } catch (err) {
        if (!(err instanceof Issue)) throw err;
      }
    }
  }
  return slots.sort((a, b) => a.at - b.at || a.extra - b.extra || a.crew - b.crew);
}
export function nextStep(s, j) {
  if (j.state === 'planned') {
    const first = shiftJobs(s, j.crew, j.date).find((o) => o.state !== 'done');
    if (first?.id !== j.id) return { error: 'turn', detail: { job: first.id } };
    const busy = s.jobs.find(
      (o) => o.crew === j.crew && (o.state === 'travel' || o.state === 'active'),
    );
    if (busy) return { error: 'turn', detail: { job: busy.id } };
    return { op: 'depart' };
  }
  return j.state === 'travel' ? { op: 'begin' } : j.state === 'active' ? { op: 'finish' } : null;
}

// A proposal never contains edits to a live assignment or to the ledger.
// Validate all legs on the resulting routes, not by inserting jobs one by
// one. A new stop can make it possible to take a break between two drives.
export function checkShift(cat, s, cmd) {
  fields(cmd, 'book base date strategy cap slots extra cost wait');
  const date = dateWithin(cmd.date, cat);
  const strategy = integer(cmd.strategy, 1, 2);
  const cap = integer(cmd.cap, 0, strategy === 2 ? MAX_DRIVE : 0);
  requireThat(
    integer(cmd.base, 0, Number.MAX_SAFE_INTEGER) === s.rev && cmd.book === s.book,
    'preview',
  );
  requireThat(Array.isArray(cmd.slots) && cmd.slots.length && cmd.slots.length <= SHIFT_LIMIT);
  const remaining = inventory(s);
  const assignments = new Map(),
    crews = new Map();
  let extra = 0,
    costCents = 0,
    wait = 0;
  const slots = cmd.slots.map((slot) => {
    requireThat(Array.isArray(slot) && slot.length === 3);
    const [id, crew, at] = slot;
    const j = lookup(s.jobs, integer(id)),
      c = lookup(s.crews, integer(crew));
    minute(at);
    requireThat(!assignments.has(id), 'duplicate');
    requireThat(j.date === date, 'date');
    requireThat(j.state === 'waiting', 'locked');
    const skill = lookup(cat.issues, j.issue).skill;
    requireThat(c.skills.includes(skill), 'skill', { skill });
    requireThat(!absent(s, crew, date), 'absent');
    requireThat(at >= j.earliest && at + j.duration <= j.latest, 'window');
    if (!crews.has(crew)) crews.set(crew, { c, fixed: shiftJobs(s, crew, date) });
    const { fixed } = crews.get(crew);
    requireThat(!fixed.some((o) => locked(o) && o.at + o.duration > at), 'past');
    for (const [item, n] of j.parts) {
      const row = remaining.get(item);
      row.free -= n;
      requireThat(row.free >= 0, 'stock', { item, need: -row.free });
    }
    costCents += cost(s, j);
    wait += at - j.earliest;
    assignments.set(id, { ...j, crew, at, state: 'planned' });
    return [id, crew, at];
  });
  const result = { ...s, jobs: s.jobs.map((j) => assignments.get(j.id) ?? j) };
  for (const { c, fixed } of crews.values()) {
    const plan = itinerary(result, c, shiftJobs(result, c.id, date));
    extra += plan.driving - itinerary(s, c, fixed).driving;
  }
  requireThat(strategy !== 2 || extra <= cap, 'budget', { extra, cap });
  requireThat(
    integer(cmd.extra, 0, MAX_DRIVE) === extra &&
      integer(cmd.cost, 0, Number.MAX_SAFE_INTEGER) === costCents &&
      integer(cmd.wait, 0, MAX_DRIVE) === wait,
    'preview',
  );
  return { jobs: result.jobs, entry: { date, strategy, cap, slots, extra, cost: costCents, wait } };
}

// Public commands have a closed vocabulary. A desktop book additionally
// supports custom names and locations through the local SQLite service.
export function applyDemo(cat, s, cmd, stamp) {
  requireThat(s.book === 'sample');
  requireThat(s.rev < DEMO_LIMIT, 'limit');
  requireThat(cmd && typeof cmd === 'object' && !Array.isArray(cmd));
  const { op } = cmd;
  const rev = s.rev + 1;
  const event = { rev, op, at: stamp };
  let next = { ...s, rev };
  let moves = [];
  if (op === 'shift') {
    const { jobs, entry } = checkShift(cat, s, cmd);
    next.jobs = jobs;
    Object.assign(event, entry);
  } else if (op === 'new') {
    fields(cmd, 'issue site duration earliest latest date priority parts');
    const fieldsOfJob = validWindow(cat, cmd);
    const site = lookup(s.stops, integer(cmd.site)).id;
    const issue = lookup(cat.issues, integer(cmd.issue)).id;
    const parts = partList(s, cmd.parts);
    requireThat(s.jobs.length < BOOK_LIMIT, 'book');
    const id = Math.max(0, ...s.jobs.map((j) => j.id)) + 1;
    const j = {
      id,
      ...fieldsOfJob,
      site,
      issue,
      parts,
      asset: 'TS ' + id,
      note: '',
      result: 0,
      state: 'waiting',
      crew: 0,
      at: 0,
    };
    next.jobs = [...s.jobs, j];
    Object.assign(event, { job: id, date: j.date, site });
  } else if (op === 'stock') {
    fields(cmd, 'item qty reason');
    const item = lookup(s.items, integer(cmd.item)).id;
    const qty = integer(cmd.qty, 1, 999);
    const reason = integer(cmd.reason, 1, 3);
    const delta = reason === 3 ? -qty : qty;
    const free = inventory(s).get(item).free;
    requireThat(free + delta >= 0, 'held', { item, need: -delta - free });
    moves.push({
      rev,
      at: stamp,
      item,
      delta,
      job: 0,
      reason: ['', 'supply', 'return', 'loss'][reason],
    });
    Object.assign(event, { item, delta, reason });
  } else if (op === 'absence') {
    fields(cmd, 'crew date off');
    const date = dateWithin(cmd.date, cat);
    const crew = lookup(s.crews, integer(cmd.crew)).id;
    requireThat(typeof cmd.off === 'boolean');
    const off = cmd.off;
    requireThat(absent(s, crew, date) !== off, 'unchanged');
    requireThat(!shiftJobs(s, crew, date).length, 'booked');
    next.absences = off
      ? [...s.absences, { crew, date }]
      : s.absences.filter((d) => d.crew !== crew || d.date !== date);
    Object.assign(event, { crew, date, off });
  } else {
    const j = lookup(s.jobs, integer(cmd.id));
    const after = { ...j };
    Object.assign(event, { job: j.id, date: j.date, crew: j.crew, scheduled: j.at });
    if (op === 'plan') {
      fields(cmd, 'id crew at');
      checkPlacement(cat, s, j, cmd.crew, cmd.at, shortage(s, j));
      requireThat(j.crew !== cmd.crew || j.at !== cmd.at, 'unchanged');
      Object.assign(event, { oldCrew: j.crew, oldTime: j.at, crew: cmd.crew, scheduled: cmd.at });
      Object.assign(after, { state: 'planned', crew: cmd.crew, at: cmd.at });
    } else if (op === 'window') {
      fields(cmd, 'id earliest latest date priority duration');
      requireThat(j.state === 'waiting', 'locked');
      Object.assign(after, validWindow(cat, cmd));
      Object.assign(event, {
        date: after.date,
        oldDate: j.date,
        earliest: after.earliest,
        latest: after.latest,
        priority: after.priority,
        duration: after.duration,
      });
    } else if (op === 'parts') {
      fields(cmd, 'id parts');
      requireThat(j.state !== 'done', 'locked');
      after.parts = partList(s, cmd.parts);
      const missing = shortage(s, after);
      if (reserving(j)) requireThat(!missing.length, 'stock', missing[0]);
      Object.assign(event, { before: j.parts, after: after.parts });
    } else if (op === 'release' || op === 'defer') {
      if (op === 'release') {
        fields(cmd, 'id');
        requireThat(j.state === 'planned', 'locked');
      } else {
        fields(cmd, 'id reason');
        requireThat(j.state === 'active' || j.state === 'travel', 'locked');
        event.reason = integer(cmd.reason, 1, 3);
      }
      Object.assign(after, { state: 'waiting', crew: 0, at: 0 });
    } else if (op === 'depart' || op === 'begin' || op === 'finish') {
      fields(cmd, op === 'finish' ? 'id result parts' : 'id');
      const step = nextStep(s, j);
      requireThat(step?.op === op, step?.error ?? 'locked', step?.detail);
      if (op === 'finish') {
        after.result = integer(cmd.result, 1, 3);
        after.parts = partList(s, cmd.parts);
        const missing = shortage(s, after);
        requireThat(!missing.length, 'stock', missing[0]);
        moves = after.parts.map(([item, qty]) => ({
          rev,
          at: stamp,
          job: j.id,
          item,
          delta: -qty,
          reason: 'issue',
        }));
        Object.assign(event, {
          before: j.parts,
          after: after.parts,
          result: after.result,
          cost: cost(s, after),
        });
      }
      after.state = { depart: 'travel', begin: 'active', finish: 'done' }[op];
    } else throw new Issue('invalid');
    next.jobs = s.jobs.map((o) => (o === j ? after : o));
    if (j.crew && j.crew !== after.crew) {
      const crew = lookup(s.crews, j.crew);
      itinerary(next, crew, shiftJobs(next, j.crew, j.date));
    }
  }
  if (moves.length) next.moves = [...s.moves, ...moves];
  next.events = [...s.events, event];
  return next;
}

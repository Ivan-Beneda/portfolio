// Exact bounded search. Only the six selected waiting orders may move.
// Existing work remains a sequence of timed appointments for each crew.
import {
  GRID,
  SHIFT_LIMIT,
  MAX_DRIVE,
  Issue,
  absent,
  cost,
  inventory,
  itinerary,
  lookup,
  path,
  shiftJobs,
  shortage,
} from './dispatch.mjs';

export const DEFAULT_CAP = 60;
const empty = () => ({ slots: [], p1Wait: 0, wait: 0, drive: 0 });
const locked = (j) => ['travel', 'active', 'done'].includes(j.state);
const crosses = (c, a, b) => c.rest && a < b && a < c.rest + GRID.rest && b > c.rest;
const arrival = (c, ready, d) => (crosses(c, ready, ready + d) ? c.rest + GRID.rest : ready) + d;
const byId = (a, b) => a[0] - b[0];
export const waiting = (s, day) =>
  s.jobs
    .filter((j) => j.date === day && j.state === 'waiting')
    .sort(
      (a, b) =>
        a.priority - b.priority || a.latest - b.latest || a.earliest - b.earliest || a.id - b.id,
    );

// For the same set of jobs we retain the best response and drive labels.
// Canonical slot order is the last tie-break, independent of input order.
function better(a, b, mode) {
  const response = a.p1Wait - b.p1Wait || a.wait - b.wait;
  const drive = a.drive - b.drive;
  const first = mode === 1 ? response || drive : drive || response;
  if (first) return first;
  for (let i = 0; i < a.slots.length; i++) {
    const x = a.slots[i],
      y = b.slots[i];
    const diff = x[0] - y[0] || x[2] - y[2] || x[1] - y[1];
    if (diff) return diff;
  }
  return 0;
}
function mergeBest(table, mask, row, mode) {
  if (!table[mask] || better(row, table[mask], mode) < 0) table[mask] = row;
}

// Different arrival times at the same stop need a frontier. A label that
// ends no later can wait in place and recreate every later continuation.
function keep(table, key, row, mode) {
  const list = (table[key] ??= []);
  for (const prior of list) {
    if (prior.site === row.site && prior.ready <= row.ready && better(prior, row, mode) <= 0)
      return;
  }
  for (let i = list.length - 1; i >= 0; i--) {
    const prior = list[i];
    if (prior.site === row.site && row.ready <= prior.ready && better(row, prior, mode) <= 0)
      list.splice(i, 1);
  }
  list.push(row);
}

function drive(s, a, b) {
  try {
    return path(s, a, b).minutes;
  } catch (e) {
    if (e instanceof Issue && e.code === 'route') return Infinity;
    throw e;
  }
}

// At a given stop, choose the earliest reachable 15-minute start. For the
// chosen order the trip length is fixed. Delaying the job never creates an
// earlier continuation, since waiting for a later appointment is allowed.
function lane(s, crew, fixed, jobs, skills, masks, mode) {
  const output = Array(masks.length);
  const barrier = Math.max(crew.start, ...fixed.filter(locked).map((j) => j.at + j.duration));
  const eligible = jobs.map(
    (j, i) => crew.skills.includes(skills[i]) && j.latest - j.duration >= barrier,
  );
  let current = Array(masks.length);
  current[0] = [{ ...empty(), site: 1, ready: crew.start }];
  for (const next of [...fixed, null]) {
    const following = Array(masks.length);
    for (let mask = 0; mask < current.length; mask++) {
      for (const row of current[mask] || []) {
        const d = drive(s, row.site, next?.site ?? 1);
        const deadline = next?.at ?? crew.end;
        if (arrival(crew, row.ready, d) <= deadline) {
          if (next)
            keep(
              following,
              mask,
              { ...row, ready: next.at + next.duration, site: next.site, drive: row.drive + d },
              mode,
            );
          else
            mergeBest(
              output,
              mask,
              { slots: row.slots, wait: row.wait, p1Wait: row.p1Wait, drive: row.drive + d },
              mode,
            );
        }
        for (let i = 0; i < jobs.length; i++) {
          const bit = 1 << i,
            add = mask | bit;
          if (!eligible[i] || mask & bit || !masks[add].stock) continue;
          const j = jobs[i],
            minutes = drive(s, row.site, j.site);
          let at =
            Math.ceil(
              Math.max(barrier, j.earliest, arrival(crew, row.ready, minutes)) / GRID.step,
            ) * GRID.step;
          if (crosses(crew, at, at + j.duration)) at = crew.rest + GRID.rest;
          const end = at + j.duration;
          if (end > j.latest || end > deadline || end > crew.end) continue;
          const delay = at - j.earliest;
          keep(
            current,
            add,
            {
              slots: [...row.slots, [j.id, crew.id, at]].sort(byId),
              site: j.site,
              ready: end,
              wait: row.wait + delay,
              p1Wait: row.p1Wait + (j.priority === 1 ? delay : 0),
              drive: row.drive + minutes,
            },
            mode,
          );
        }
      }
    }
    current = following;
  }
  return output;
}

// Quantities are reserved globally, including existing holds on other days.
// Cost and priority counts depend on the accepted set only.
function subsets(s, jobs) {
  const inventoryNow = inventory(s);
  return Array.from({ length: 1 << jobs.length }, (_, mask) => {
    let cents = 0;
    const need = new Map(),
      rank = [0, 0, 0];
    for (let i = 0; i < jobs.length; i++)
      if (mask & (1 << i)) {
        const j = jobs[i];
        cents += cost(s, j);
        rank[j.priority - 1]++;
        for (const [id, n] of j.parts) need.set(id, (need.get(id) || 0) + n);
      }
    return {
      mask,
      cost: cents,
      rank,
      stock: [...need].every(([id, n]) => inventoryNow.get(id).free >= n),
    };
  });
}

function combine(s, day, lanes, jobs, skills, masks, mode) {
  let table = Array(masks.length);
  table[0] = empty();
  for (const { crew, fixed, base } of lanes) {
    if (absent(s, crew.id, day) || !skills.some((k) => crew.skills.includes(k))) continue;
    const feasible = lane(s, crew, fixed, jobs, skills, masks, mode);
    const expanded = table.slice();
    for (let a = 0; a < table.length; a++) {
      const before = table[a];
      if (!before) continue;
      // Enumerate disjoint subsets. Holds for earlier crews remain reserved.
      for (let b = (masks.length - 1) ^ a; b; b = (b - 1) & ((masks.length - 1) ^ a)) {
        const add = feasible[b];
        if (!add || !masks[a | b].stock) continue;
        mergeBest(
          expanded,
          a | b,
          {
            slots: before.slots.concat(add.slots).sort(byId),
            drive: before.drive + add.drive - base.driving,
            wait: before.wait + add.wait,
            p1Wait: before.p1Wait + add.p1Wait,
          },
          mode,
        );
      }
    }
    table = expanded;
  }
  return table
    .flatMap((v, i) => (v ? [{ ...v, ...masks[i] }] : []))
    .sort(
      (a, b) =>
        b.rank[0] - a.rank[0] ||
        b.rank[1] - a.rank[1] ||
        b.rank[2] - a.rank[2] ||
        better(a, b, mode),
    );
}

export function search(cat, s, date, ids) {
  if (!Array.isArray(ids) || ids.length > SHIFT_LIMIT || new Set(ids).size !== ids.length)
    throw new Issue('invalid');
  const jobs = ids.map((id) => lookup(s.jobs, id)).sort((a, b) => a.id - b.id);
  if (jobs.some((j) => j.state !== 'waiting' || j.date !== date)) throw new Issue('invalid');
  const skills = jobs.map((j) => lookup(cat.issues, j.issue).skill);
  const lanes = s.crews.map((crew) => {
    const fixed = shiftJobs(s, crew.id, date);
    return { crew, fixed, base: itinerary(s, crew, fixed) };
  });
  const baseline = lanes.reduce((sum, l) => sum + l.base.driving, 0);
  const masks = subsets(s, jobs);
  const options = [1, 2].map((mode) => combine(s, date, lanes, jobs, skills, masks, mode));
  return { s, date, jobs, skills, lanes, options, baseline };
}

function project(s, slots) {
  const chosen = new Map(slots.map(([key, crew, at]) => [key, { crew, at, state: 'planned' }]));
  return { ...s, jobs: s.jobs.map((j) => (chosen.has(j.id) ? { ...j, ...chosen.get(j.id) } : j)) };
}

// Show one concrete rejected trial per relevant crew. These are witnesses
// to the actual conflict, not a claim that every possible start failed for
// the same reason. Use the existing itinerary checker for these messages.
function witnesses(s, date, lanes, skill, j) {
  const trials = [];
  for (const { crew, fixed } of lanes) {
    if (!crew.skills.includes(skill) || absent(s, crew.id, date)) continue;
    const past = fixed.filter(locked);
    let first = null;
    for (let at = j.earliest; at + j.duration <= j.latest; at += GRID.step) {
      const trial = { ...j, at, state: 'planned', crew: crew.id };
      try {
        if (past.some((o) => o.at + o.duration > at)) throw new Issue('past');
        itinerary(
          s,
          crew,
          [...fixed, trial].sort((a, b) => a.at - b.at || a.id - b.id),
        );
        first = null;
        break;
      } catch (e) {
        if (!(e instanceof Issue)) throw e;
        const order = ['travel', 'return', 'rest', 'busy', 'past', 'hours', 'route'].indexOf(
          e.code,
        );
        if (
          !first ||
          order < first.order ||
          (order === 0 && first.order === 0 && e.detail.missing < first.detail.missing)
        )
          first = { crew: crew.id, at, error: e.code, detail: e.detail, order };
      }
    }
    if (first) trials.push(first);
  }
  return trials;
}

function reason(matrix, row, after, i, mode, cap) {
  const { s, date, lanes, options, skills, jobs } = matrix;
  const j = jobs[i],
    skill = skills[i],
    bit = 1 << i;
  const missing = shortage(s, j);
  if (missing.length) return { code: 'stock', missing };
  const trained = lanes.filter((l) => l.crew.skills.includes(skill));
  if (!trained.length) return { code: 'skill', skill };
  if (trained.every((l) => absent(s, l.crew.id, date))) return { code: 'absent', skill };
  const containing = options[1].filter((o) => (o.mask & bit) !== 0);
  if (!containing.length) return { code: 'time', trials: witnesses(s, date, lanes, skill, j) };
  const contested = shortage(after, j);
  if (contested.length) return { code: 'shared', missing: contested };
  const minimum = Math.min(...containing.map((o) => o.drive));
  const all = Math.min(
    ...containing.filter((o) => (o.mask & row.mask) === row.mask).map((o) => o.drive),
  );
  const replacement = (
    mode === 2 ? containing.filter((o) => o.drive <= cap) : options[0].filter((o) => o.mask & bit)
  )[0];
  const swap = row.slots
    .map((slot) => slot[0])
    .filter((id) => !replacement?.slots.some((o) => o[0] === id));
  if (mode === 2 && minimum > cap) return { code: 'cap', minimum, all };
  if (mode === 2 && all > cap && Number.isFinite(all))
    return { code: 'together', minimum, all, swap };
  return { code: 'priority', swap };
}

export function proposal(matrix, strategy, limit = DEFAULT_CAP) {
  if (![1, 2].includes(strategy) || !Number.isSafeInteger(limit) || limit < 0 || limit > MAX_DRIVE)
    throw new Issue('invalid');
  const { s, date, lanes, jobs, baseline } = matrix;
  const cap = strategy === 2 ? limit : 0;
  // Drive-first gives the minimum possible extra travel for each set.
  // Only that representative is needed to test an operator's hard cap.
  const row = matrix.options[strategy - 1].find((o) => strategy === 1 || o.drive <= cap);
  const { slots, drive: extra, cost, wait } = row,
    after = project(s, slots);
  const routes = lanes.map((l) => {
    const plan = itinerary(after, l.crew, shiftJobs(after, l.crew.id, date));
    return { ...l, plan, added: plan.driving - l.base.driving };
  });
  const excluded = new Map();
  for (let i = 0; i < jobs.length; i++)
    if (!(row.mask & (1 << i)))
      excluded.set(jobs[i].id, reason(matrix, row, after, i, strategy, cap));
  return {
    after,
    routes,
    excluded,
    strategy,
    cap,
    slots,
    extra,
    cost,
    wait,
    p1Wait: row.p1Wait,
    driving: baseline + extra,
    rank: row.rank,
    command: slots.length
      ? { op: 'shift', book: s.book, base: s.rev, date, strategy, cap, slots, extra, cost, wait }
      : null,
  };
}

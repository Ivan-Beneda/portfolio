// Two proposals for one selection, date and book revision. All values are
// derived in the browser. The write command and the saved book stay unchanged.
import { MAX_DRIVE } from './dispatch.mjs';

function movements(plan) {
  const calls = new Map(),
    loads = new Map();
  const added = new Set(plan.slots.map(([id]) => id));
  for (const { crew, plan: route } of plan.routes) {
    const jobs = new Map(route.jobs.map((job) => [job.id, job]));
    for (const leg of route.legs) {
      // Return legs do not have a job number. Keep their key local to the crew.
      const job = jobs.get(leg.job);
      const key = leg.job || -crew.id;
      const item = {
        crew: crew.id,
        leg,
        job,
        start: job?.at ?? null,
        arrival: leg.leave + leg.minutes,
      };
      calls.set(key, item);
      if (!added.has(key)) continue;
      for (const [part, n] of job.parts) {
        const k = crew.id + '/' + part;
        const old = loads.get(k)?.count || 0;
        loads.set(k, { crew: crew.id, part, count: old + n });
      }
    }
  }
  return { calls, loads, added };
}

function sameCall(a, b) {
  return (
    a &&
    b &&
    a.crew === b.crew &&
    a.start === b.start &&
    a.leg.leave === b.leg.leave &&
    a.leg.minutes === b.leg.minutes &&
    a.leg.from === b.leg.from &&
    a.leg.to === b.leg.to
  );
}

function changes(one, two) {
  const keys = new Set([...one.calls.keys(), ...two.calls.keys()]);
  const rows = [];
  for (const key of keys) {
    const a = one.calls.get(key),
      b = two.calls.get(key);
    if (sameCall(a, b)) continue;
    const job = a?.job || b?.job;
    const fixed = !!job && !one.added.has(key) && !two.added.has(key);
    const category = !job ? 3 : fixed ? 2 : !a || !b ? 0 : 1;
    rows.push({ key, a, b, job, fixed, category, shift: job && a && b ? a.start - b.start : null });
  }
  // These are paired differences, not a new order of travel. Show a job once
  // even when different crews would serve it, and include changed depot legs.
  return rows.sort((a, b) => a.category - b.category || Math.abs(a.key) - Math.abs(b.key));
}

function pack(one, two) {
  const keys = new Set([...one.loads.keys(), ...two.loads.keys()]);
  const rows = [];
  for (const key of keys) {
    const a = one.loads.get(key),
      b = two.loads.get(key);
    const delta = (a?.count || 0) - (b?.count || 0);
    if (delta)
      rows.push({
        crew: (a || b).crew,
        part: (a || b).part,
        a: a?.count || 0,
        b: b?.count || 0,
        delta,
      });
  }
  return rows.sort((a, b) => a.crew - b.crew || a.part - b.part);
}

export function comparePlans(a, b) {
  const one = movements(a),
    two = movements(b);
  const routes = new Map(b.routes.map((r) => [r.crew.id, r.plan]));
  const crews = a.routes.map(({ crew, base, plan }) => {
    const alt = routes.get(crew.id);
    return { crew, original: base.driving, a: plan, b: alt, drive: plan.driving - alt.driving };
  });
  return {
    original: a.driving - a.extra,
    drive: a.driving - b.driving,
    materials: a.cost - b.cost,
    cap: b.cap,
    unused: b.cap - b.extra,
    crews,
    jobs: changes(one, two),
    loads: pack(one, two),
  };
}

// A feasible group and the first B plan that actually wins with a job in it
// need not have the same threshold. Scan the record lows in rank order.
// Each new record owns [drive, previous record - 1]. Ties go to the earlier row.
export function firstBooking(matrix, b, id, keep = false) {
  const index = matrix.jobs.findIndex((j) => j.id === id);
  if (index < 0) return null;
  const targets = keep ? b.slots.map((slot) => slot[0]) : [];
  let previous = MAX_DRIVE + 1,
    best = null;
  for (const option of matrix.options[1]) {
    if (option.drive >= previous) continue;
    if (previous <= b.cap + 1) break;
    if (
      option.drive > b.cap &&
      option.mask & (1 << index) &&
      targets.every((k) => option.slots.some(([n]) => n === k))
    )
      best = option.drive;
    previous = option.drive;
  }
  return best;
}

// Missing jobs at a higher cap are a scheduling consequence, not a deletion.
// Preserve all current jobs when possible, and expose when a new cap swaps jobs.
export function bookingImpact(matrix, b, id) {
  const first = firstBooking(matrix, b, id);
  const together = firstBooking(matrix, b, id, true);
  const next = first === null ? null : matrix.options[1].find((o) => o.drive <= first);
  const dropped = next
    ? b.slots.map(([key]) => key).filter((k) => !next.slots.some(([job]) => job === k))
    : [];
  return { first, together, dropped };
}

// Price the rejected B set, never the active selection's A route. For a
// group that cannot coexist, retain the cheaper "any plan with it" bound.
export function capImpact(matrix, b, id) {
  const r = b.excluded.get(id);
  if (!r || !['cap', 'together'].includes(r.code)) return null;
  const group = Number.isFinite(r.all) && b.slots.length > 0;
  const required = group ? r.all : r.minimum;
  return { group, required, over: required - b.cap, first: firstBooking(matrix, b, id) };
}

// Removing jobs changes the search space, not the score of any surviving set.
// Show a trial only if the highest-ranked remaining B set includes this job.
export function tradeFor(matrix, b, id) {
  const rejected = b.excluded.get(id);
  if (!rejected?.swap?.length || rejected.code !== 'together') return null;
  const omit = new Set(rejected.swap);
  const mask = matrix.jobs.reduce((m, j, i) => (omit.has(j.id) ? m | (1 << i) : m), 0);
  const next = matrix.options[1].find((o) => o.drive <= b.cap && !(mask & o.mask));
  if (!next?.slots.some(([job]) => job === id)) return null;
  return {
    omit: [...omit],
    keep: matrix.jobs.map((j) => j.id).filter((k) => !omit.has(k)),
    id,
    extra: next.drive,
  };
}

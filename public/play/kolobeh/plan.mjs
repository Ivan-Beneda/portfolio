// Input exists only in this page. A, B, … are seats, never personal identifiers.
export const week = [0, 1, 2, 3, 4, 5, 6];
export const seats = 'ABCDEFGH';
export const gear = ['calculator', 'book', 'charger'];
export const minDate = '1901-01-01';
export const maxDate = '2099-12-31';

export function firstDay(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d\d-\d\d$/.test(value) ||
    value < minDate ||
    value > maxDate
  )
    return false;
  const n = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === value;
}
export function plus(value, days) {
  if (!firstDay(value) || !Number.isInteger(days) || Math.abs(days) > 14) {
    throw new RangeError('Calendar bounds');
  }
  const date = new Date(value + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function today(now = new Date()) {
  const civil = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
    .toISOString()
    .slice(0, 10);
  return firstDay(civil) ? civil : '2027-03-08';
}
export const seat = () => ({ span: 1, pin: -1, marks: week.map(() => 1) });
export function example(name, now) {
  const row = (marks, span = 1, pin = -1) => ({ marks: Array.from(marks, Number), span, pin });
  if (name === 'fresh')
    return {
      item: 0,
      first: today(now),
      copies: 1,
      lead: 0,
      rows: Array.from({ length: 4 }, seat),
    };
  if (name === 'seminar')
    return {
      item: 1,
      first: '2027-03-15',
      copies: 2,
      lead: 0,
      rows: [
        row('2211000', 2, 0),
        row('0111220', 3),
        row('2000000'),
        row('1210010'),
        row('0102200', 2),
        row('0021000'),
        row('0100102'),
        row('1000112', 2),
      ],
    };
  return {
    item: 0,
    first: '2027-03-08',
    copies: 1,
    lead: 0,
    rows: [
      row('2100000', 1, 0),
      row('2000000'),
      row('0221000', 2),
      row('0002100'),
      row('0000220'),
      row('0000021'),
    ],
  };
}
const between = (i, a, b) => Number.isInteger(i) && i >= a && i <= b;
// A span reserves one copy continuously. Due at the end of the last marked day.
export function allowed(row, start) {
  if (!between(start, 0, 7 - row.span)) return false;
  for (let d = start; d < start + row.span; ++d) if (row.marks[d] === 0) return false;
  return true;
}
export function check(s) {
  if (
    !s ||
    !Array.isArray(s.rows) ||
    !between(s.rows.length, 2, seats.length) ||
    !between(s.copies, 1, 3) ||
    !between(s.lead, 0, s.rows.length - 1) ||
    !between(s.item, 0, gear.length - 1)
  )
    return 'bounds';
  if (!firstDay(s.first)) return 'date';
  const used = week.map(() => 0);
  for (const r of s.rows) {
    if (
      !r ||
      !between(r.span, 1, 3) ||
      !Array.isArray(r.marks) ||
      r.marks.length !== 7 ||
      week.some((i) => !between(r.marks[i], 0, 2)) ||
      !between(r.pin, -1, 6)
    )
      return 'bounds';
    if (r.pin === -1) continue;
    if (!allowed(r, r.pin)) return 'pin';
    for (let d = r.pin; d < r.pin + r.span; ++d) if (++used[d] > s.copies) return 'capacity';
  }
  return '';
}

// Maximise, in order, number served, rotated queue, fraction of preferred days
// per person, earlier starts in queue order. Exact mixed-radix score < 2^41.
// Up to eight requests. A base-four digit holds the load of one day.
// Touch neither wall time nor input order when resolving a tie.
const mask = (day, length) => ((4 ** length - 1) / 3) << (2 * day);
const firstScale = 8 ** seats.length;
export function arrange(sheet) {
  const issue = check(sheet);
  if (issue) throw new RangeError(issue);
  const { copies, lead, rows } = sheet;
  const count = rows.length;
  const priority = rows.map((_, k) => (k + lead) % count);
  const starts = rows.map((r) => r.pin);
  const search = [];
  let taken = 0;
  let constant = 0;
  for (const [k, i] of priority.entries()) {
    const row = rows[i];
    const options = [];
    for (let d = 0; d + row.span <= 7; ++d) {
      if ((row.pin >= 0 && row.pin !== d) || !allowed(row, d)) continue;
      let stars = 0;
      for (let k = d; k < d + row.span; ++k) if (row.marks[k] === 2) ++stars;
      const bonus = (6 * stars) / row.span;
      const weight = ((256 + 2 ** (7 - k)) * 49 + bonus) * firstScale + (7 - d) * 8 ** (7 - k);
      const load = mask(d, row.span);
      if (row.pin >= 0) {
        taken += load;
        constant += weight;
      } else options.push({ load, weight });
    }
    if (row.pin < 0 && options.length) search.push({ options, memo: new Map() });
  }
  // Check all touched digits at once. In particular 10 + 01 in a three-copy
  // day is valid, 11 + 01 is forbidden before an addition could carry.
  function visit(index, load) {
    if (index === search.length) return 0;
    const { options, memo } = search[index];
    const old = memo.get(load);
    if (old !== undefined) return old;
    const full = copies === 1 ? load : copies === 2 ? load >> 1 : load & (load >> 1);
    let best = visit(index + 1, load);
    for (const move of options) {
      if (move.load & full) continue;
      const total = move.weight + visit(index + 1, load + move.load);
      if (total > best) best = total;
    }
    memo.set(load, best);
    return best;
  }
  const score = constant + visit(0, taken);
  for (const [k, i] of priority.entries()) {
    const digit = Math.floor(score / 8 ** (7 - k)) % 8;
    starts[i] = digit ? 7 - digit : -1;
  }
  const pending = priority.filter((i) => starts[i] === -1);
  const due = Array(copies).fill(0);
  const load = week.map(() => []);
  const loans = priority
    .filter((i) => starts[i] >= 0)
    .sort((a, b) => starts[a] - starts[b] || a - b)
    .map((i) => {
      const start = starts[i],
        end = start + rows[i].span;
      // Interval partitioning assigns a physical copy for the entire interval.
      const copy = due.findIndex((free) => free <= start);
      if (copy === -1) throw new Error('Unallocated copy');
      due[copy] = end;
      const current = { i, start, end, copy };
      for (let d = start; d < end; ++d) load[d].push(current);
      return current;
    });
  const credit = Math.floor(score / firstScale) % 49;
  return { starts, pending, load, loans, credit, score };
}

export function amend(s, i, patch) {
  return { ...s, rows: s.rows.map((r, j) => (i === j ? { ...r, ...patch } : r)) };
}
export function mark(s, i, d, val) {
  return amend(s, i, { marks: s.rows[i].marks.map((m, k) => (k === d ? val : m)) });
}

// Look for small changes a group can discuss. Never replace a served person,
// break a promise silently or claim that this shortlist exhausts all changes.
export function proposals(s, now, i) {
  if (!now.pending.includes(i)) return [];
  const out = [];
  const keep = (kind, next, details) => {
    const plan = arrange(next);
    if (plan.starts[i] === -1 || now.loans.some((a) => plan.starts[a.i] === -1)) return;
    const moved = now.loans.filter((a) => plan.starts[a.i] !== a.start).map((a) => a.i);
    const changed = next.rows.map((r, k) => k).filter((k) => now.starts[k] !== plan.starts[k]);
    out.push({ kind, next, plan, details, moved, changed });
  };
  const pins = s.rows.flatMap((r, k) => (r.pin >= 0 ? [k] : []));
  for (const k of pins) keep('free', amend(s, k, { pin: -1 }), [k]);
  if (pins.length > 1 && !out.length) {
    keep('free', { ...s, rows: s.rows.map((r) => ({ ...r, pin: -1 })) }, pins);
  }
  const row = s.rows[i];
  const tried = new Set();
  for (let d = 0; d + row.span <= 7; d++) {
    const extra = week.slice(d, d + row.span).filter((x) => !row.marks[x]);
    if (!extra.length || tried.has(extra.join())) continue;
    tried.add(extra.join());
    const marks = row.marks.map((v, k) => (extra.includes(k) ? 1 : v));
    keep('allow', amend(s, i, { marks }), extra);
  }
  if (s.copies < 3) keep('more', { ...s, copies: s.copies + 1 }, []);
  const order = { free: 0, allow: 1, more: 2 };
  out.sort(
    (a, b) =>
      b.plan.loans.length - a.plan.loans.length ||
      order[a.kind] - order[b.kind] ||
      a.details.length - b.details.length ||
      a.moved.length - b.moved.length ||
      b.plan.score - a.plan.score,
  );
  // One representative of each strategy keeps the comparison readable.
  return out.filter((p, k) => out.findIndex((q) => q.kind === p.kind) === k);
}

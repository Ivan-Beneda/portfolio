import test from 'node:test';
import assert from 'node:assert/strict';
import {
  example,
  seat,
  check,
  week,
  arrange,
  proposals,
  amend,
  mark,
  firstDay,
  plus,
  today,
} from '../public/play/kolobeh/plan.mjs';
import { fold, revision, calendar } from '../public/play/kolobeh/calendar.mjs';

// Independent enumeration. Individual arrays, no bit masks or reuse of solver scores.
function brute({ copies, rows, lead }) {
  const capacity = Array(7).fill(copies);
  const a = rows.map(() => -1);
  const order = rows.map((_, i) => (i + lead) % rows.length);
  const beats = (a, b) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i];
    return false;
  };
  let best = null,
    picked = null;
  function visit(i) {
    if (i === rows.length) {
      const inLine = order.map((j) => a[j]);
      let credit = 0;
      for (let j = 0; j < a.length; ++j)
        if (a[j] >= 0) {
          const { marks, span } = rows[j];
          const ideal = marks.slice(a[j], a[j] + span).filter((m) => m === 2).length;
          credit += (ideal * 6) / span;
        }
      const quality = [
        inLine.filter((n) => n >= 0).length,
        ...inLine.map((n) => Number(n !== -1)),
        credit,
        ...inLine.map((n) => (n === -1 ? -8 : -n)),
      ];
      if (!best || beats(quality, best)) {
        best = quality;
        picked = a.slice();
      }
      return;
    }
    const { marks, span, pin } = rows[i];
    if (pin === -1) visit(i + 1);
    for (let d = 0; d <= 7 - span; ++d) {
      if (pin !== -1 && pin !== d) continue;
      if (marks.slice(d, d + span).includes(0) || capacity.slice(d, d + span).includes(0)) continue;
      for (let j = d; j < d + span; j++) --capacity[j];
      a[i] = d;
      visit(i + 1);
      a[i] = -1;
      for (let j = d; j < d + span; j++) ++capacity[j];
    }
  }
  visit(0);
  return picked;
}
function verify(sheet, plan) {
  const n = sheet.rows.length;
  assert.equal(plan.loans.length + plan.pending.length, n);
  assert.equal(new Set([...plan.pending, ...plan.loans.map((r) => r.i)]).size, n);
  const used = new Set();
  for (let i = 0; i < n; ++i) {
    const row = sheet.rows[i];
    const start = plan.starts[i];
    if (row.pin !== -1) assert.equal(start, row.pin);
    if (start === -1) {
      assert.ok(plan.pending.includes(i));
      continue;
    }
    const r = plan.loans.find((r) => r.i === i);
    assert.equal(r.start, start);
    assert.equal(r.end - start, row.span);
    assert.ok(r.copy >= 0 && r.copy < sheet.copies);
    for (let d = start; d < r.end; ++d) {
      assert.ok(row.marks[d] > 0);
      assert.ok(plan.load[d].includes(r));
      const key = r.copy + '-' + d;
      assert.ok(!used.has(key));
      used.add(key);
    }
  }
  assert.equal(used.size, plan.load.flat().length);
}
test('Kolobeh · one promise, three different solutions, none applied implicitly', () => {
  const s = example('exam'),
    original = structuredClone(s);
  const p = arrange(s);
  assert.deepEqual(p.starts, [0, -1, 1, 3, 4, 5]);
  assert.deepEqual(p.pending, [1]);
  const fixes = proposals(s, p, 1);
  assert.deepEqual(
    fixes.map((f) => f.kind),
    ['free', 'allow', 'more'],
  );
  assert.deepEqual(fixes[0].details, [0]);
  assert.deepEqual(fixes[0].plan.starts, [1, 0, 2, 4, 5, 6]);
  assert.deepEqual(fixes[1].plan.starts, [0, 6, 1, 3, 4, 5]);
  assert.deepEqual(fixes[2].plan.starts, [0, 0, 1, 3, 4, 5]);
  for (const item of fixes) {
    assert.equal(item.plan.pending.length, 0);
    verify(item.next, item.plan);
    assert.deepEqual(item.plan.starts, brute(item.next));
  }
  assert.deepEqual(s, original);
});
test('Kolobeh · optimiser agrees with exhaustive enumeration on varied tiny weeks', (t) => {
  let seed = 71271;
  const rand = (limit) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 2 ** 32) * limit);
  };
  let checks = 0,
    alternatives = 0,
    promises = 0;
  for (let k = 0; k < 1100; k++) {
    const count = 2 + rand(5);
    let s = {
      ...example('exam'),
      copies: 1 + rand(3),
      lead: rand(count),
      rows: Array.from({ length: count }, () => ({
        pin: -1,
        span: 1 + rand(3),
        marks: week.map(() => [0, 0, 1, 2][rand(4)]),
      })),
    };
    if (k % 2 === 0) {
      const p = arrange(s);
      for (const loan of p.loans)
        if (rand(2)) {
          s = amend(s, loan.i, { pin: loan.start });
          ++promises;
        }
    }
    const p = arrange(s);
    verify(s, p);
    assert.deepEqual(p.starts, brute(s));
    ++checks;
    for (const i of p.pending)
      for (const alt of proposals(s, p, i)) {
        verify(alt.next, alt.plan);
        assert.ok(alt.plan.starts[i] !== -1);
        assert.ok(alt.plan.pending.every((j) => p.pending.includes(j)));
        assert.ok(alt.plan.pending.length < p.pending.length);
        assert.deepEqual(alt.plan.starts, brute(alt.next));
        ++alternatives;
      }
  }
  t.diagnostic(JSON.stringify({ checks, alternatives, promises }));
  assert.ok(alternatives > 1000 && promises > 200);
});
test('Kolobeh · eight seats, rotating ties and uninterrupted physical copies', () => {
  const s = { ...example('exam'), rows: Array.from({ length: 8 }, seat) };
  for (let lead = 0; lead < 8; lead++) {
    const sheet = { ...s, lead };
    assert.deepEqual(arrange(sheet).pending, [(lead + 7) % 8]);
    for (const copies of [1, 2, 3])
      for (const span of [1, 2, 3]) {
        const full = { ...sheet, copies, rows: s.rows.map((r) => ({ ...r, span })) };
        const p = arrange(full);
        const n = Math.min(8, copies * Math.floor(7 / span));
        assert.equal(p.loans.length, n);
        verify(full, p);
      }
  }
  const b = example('seminar'),
    p = arrange(b);
  assert.equal(p.loans.length, 8);
  verify(b, p);
  assert.deepEqual(p.starts, brute(b));
});
test('Kolobeh · reject broken promises and invalid dates, never silently change terms', () => {
  const s = example('exam');
  assert.equal(check(mark(s, 0, 0, 0)), 'pin');
  assert.equal(check(amend(s, 1, { pin: 0 })), 'capacity');
  assert.equal(check(amend(s, 2, { pin: 6 })), 'pin');
  for (const change of [
    { copies: 0 },
    { copies: 1.9 },
    { copies: 4 },
    { rows: [] },
    { lead: -1 },
    { lead: 6 },
    { item: -1 },
    { first: '2026-02-29' },
  ]) {
    assert.throws(() => arrange({ ...s, ...change }), RangeError);
  }
  for (const row of [{ pin: 0.1 }, { span: 7 }, { marks: Array(7) }, { marks: Array(7).fill(3) }])
    assert.throws(() => arrange(amend(s, 2, row)), RangeError);
  assert.equal(plus('2028-02-26', 3), '2028-02-29');
  assert.equal(plus('2099-12-31', 7), '2100-01-07');
  assert.equal(plus('2027-01-01', -1), '2026-12-31');
  assert.equal(today(new Date(2027, 8, 2, 23)), '2027-09-02');
  assert.ok(!firstDay('2000-02-30') && firstDay('2000-02-29'));
  for (const x of ['0000-11-11', '1999-02-28Z', '2100-01-01', '2026-13-41', NaN, {}, null])
    assert.equal(firstDay(x), false);
});
test('Kolobeh · all-day handovers survive folds, DST, repeated exports and Slovak diacritics', () => {
  const s = example('exam');
  s.first = '2027-03-26';
  const rev = revision(new Date('2026-12-27T23:59:37.103Z'));
  const cal = calendar(s, rev);
  assert.equal(cal, calendar(s, rev));
  assert.notEqual(cal, calendar(s, revision()));
  assert.equal((cal.match(/BEGIN:VEVENT/g) || []).length, 5);
  assert.match(cal, /DTSTART;VALUE=DATE:20270327\r\nDTEND;VALUE=DATE:20270329/);
  assert.match(cal, /DTSTAMP:20261227T235937Z/);
  assert.ok(!cal.includes('-B@') && !cal.includes('ATTENDEE') && !cal.includes('ORGANIZER'));
  assert.ok(cal.endsWith('END:VCALENDAR\r\n'));
  const raw = 'ľ'.repeat(39) + 'Záznam 🌿'.repeat(30);
  for (const x of [fold(raw), cal, calendar(example('seminar'), rev, true)]) {
    for (const line of x.split('\r\n')) {
      assert.ok(Buffer.byteLength(line, 'utf8') <= 75);
      assert.equal(Buffer.from(line, 'utf8').toString('utf8'), line);
    }
  }
  assert.equal(fold(raw).replaceAll('\r\n ', ''), raw);
  assert.match(cal.replaceAll('\r\n ', ''), /\\nPri prevzatí aj vrátení/);
  assert.throws(() => calendar(s, { ...rev, id: '\nBEGIN:OTHER' }), RangeError);
  assert.throws(() =>
    calendar({ ...s, rows: s.rows.map((r) => ({ ...r, pin: -1, marks: week.map(() => 0) })) }, rev),
  );
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { calendar, readBooking, RESERVE, LIST, CANCEL, LOOKUP, HOLD } from '../lib/labs/booking.ts';
const now = Date.parse('2026-03-26T23:11:00Z') / 1000;
const form = (day = '2026-03-29', start = 8, hours = 4, code = 'a'.repeat(32)) =>
  'action=book&day=' + day + '&start=' + start + '&hours=' + hours + '&code=' + code;
test('studio dates use Bratislava even on the daylight-saving weekend', () => {
  assert.deepEqual(calendar(now), { today: '2026-03-27', last: '2026-05-08' });
  assert.equal(calendar(Date.parse('2026-03-29T22:15:00Z') / 1000).today, '2026-03-30');
});
test('booking bounds and strict request validation', async () => {
  const x = await readBooking(form(), now);
  assert.equal(x.claim.length, 64);
  assert.ok(!x.claim.includes('a'.repeat(32)));
  for (const input of [
    form('2026-03-27'),
    form('2026-03-30'),
    form('2026-05-09'),
    form('2026-04-31'),
    form(undefined, 9),
    form(undefined, 18, 4),
    form(undefined, 12, 6),
    form() + '\n',
    form() + '&other=1',
    form(undefined, 8, 2, 'a'),
  ]) {
    await assert.rejects(readBooking(input, now));
  }
});
test('the studio allows neighbouring slots, rejects all overlaps and protects cancellation', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync(new URL('../drizzle/0001_studio.sql', import.meta.url), 'utf8'));
    const { claim, day } = await readBooking(form(), now),
      other = 'b'.repeat(64);
    const reserve = (s, h, owner = claim, n = now) =>
      db.prepare(RESERVE).run(day, s, h, owner, n + HOLD, day, n, s + h, s, n).changes;
    assert.equal(reserve(10, 4), 1);
    for (const [s, h] of [
      [8, 4],
      [12, 4],
      [10, 2],
      [8, 8],
      [10, 4],
    ])
      assert.equal(reserve(s, h, other), 0);
    assert.equal(reserve(8, 2, other), 1);
    assert.equal(reserve(14, 2), 1);
    const { today, last } = calendar(now);
    const availability = (n) => db.prepare(LIST).all(today, last, n);
    assert.equal(availability(now).length, 3);
    assert.ok(!JSON.stringify(availability(now)).includes(claim));
    assert.equal(db.prepare(LOOKUP).get(day, 10, 4, claim, now).expires, now + 600);
    assert.equal(db.prepare(CANCEL).run(day, 10, 4, other, now).changes, 0);
    assert.equal(db.prepare(CANCEL).run(day, 10, 4, claim, now).changes, 1);
    assert.equal(reserve(10, 4, other), 1);
    assert.equal(availability(now + 600).length, 0);
    assert.equal(reserve(10, 8, claim, now + 600), 1);
    assert.equal(availability(now + 600).length, 1);
  } finally {
    db.close();
  }
});
test('the owner can release a live hold over local midnight, including DST weekends', async () => {
  for (const [iso, day] of [
    ['2026-03-28T22:58:00Z', '2026-03-29'],
    ['2026-10-24T21:58:00Z', '2026-10-25'],
  ]) {
    const before = Date.parse(iso) / 1000,
      after = before + 180;
    const db = new DatabaseSync(':memory:');
    try {
      db.exec(readFileSync(new URL('../drizzle/0001_studio.sql', import.meta.url), 'utf8'));
      const slot = form(day, 10, 4);
      const { claim } = await readBooking(slot, before);
      db.prepare(RESERVE).run(day, 10, 4, claim, before + HOLD, day, before, 14, 10, before);
      assert.equal(calendar(after).today, day);
      await assert.rejects(readBooking(slot, after));
      for (const action of ['check', 'cancel']) {
        const r = await readBooking(slot.replace('book', action), after);
        assert.equal(r.claim, claim);
        await assert.rejects(readBooking(slot.replace('book', action), after + 86400 + 3600));
      }
      assert.equal(db.prepare(LIST).all(day, calendar(after).last, after).length, 0);
      assert.equal(db.prepare(LOOKUP).get(day, 10, 4, claim, after).expires, before + HOLD);
      assert.equal(db.prepare(CANCEL).run(day, 10, 2, claim, after).changes, 0);
      assert.equal(db.prepare(CANCEL).run(day, 10, 4, claim, before + HOLD).changes, 0);
      assert.equal(db.prepare(CANCEL).run(day, 10, 4, claim, after).changes, 1);
      assert.equal(db.prepare(LOOKUP).get(day, 10, 4, claim, after), undefined);
    } finally {
      db.close();
    }
  }
});

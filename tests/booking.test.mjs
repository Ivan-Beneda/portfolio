import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import {
  calendar, readBooking, RESERVE, LIST, CANCEL, LOOKUP, HOLD,
  MOVE, RELEASE_SOURCE, LOCATE, exceptions, exception, blocked,
} from '../lib/labs/booking.ts';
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
      db.prepare(RESERVE).run(day, s, h, owner, n + HOLD, n, n).changes;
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
    assert.equal(reserve(14, 2), 0); // stale retry cannot create a second hold for the same proof
    assert.equal(reserve(14, 2, 'c'.repeat(64)), 1);
    const { today, last } = calendar(now);
    const availability = (n) => db.prepare(LIST).all(today, last, n);
    assert.equal(availability(now).length, 3);
    assert.ok(!JSON.stringify(availability(now)).includes(claim));
    assert.equal(db.prepare(LOOKUP).get(day, 10, 4, claim, now).expires, now + 600);
    assert.equal(db.prepare(CANCEL).run(day, 10, 4, other, now).changes, 0);
    assert.equal(db.prepare(CANCEL).run(day, 10, 4, claim, now).changes, 1);
    assert.equal(reserve(10, 4, 'd'.repeat(64)), 1);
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
      db.prepare(RESERVE).run(day, 10, 4, claim, before + HOLD, before, before);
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

test('fictional pauses use Bratislava dates and permit adjacent sessions', () => {
  assert.deepEqual(exceptions('2026-03-27'), [
    ['2026-04-07', 8, 4, 'equipment'], ['2026-04-09', 14, 4, 'backdrop'],
    ['2026-04-29', 8, 12, 'service'], ['2026-05-05', 8, 4, 'equipment'],
  ]);
  assert.equal(exception('2028-02-23')[3], 'service');
  assert.equal(exception('2028-02-16'), undefined);
  assert.equal(blocked('2026-04-09', 10, 4), false);
  assert.equal(blocked('2026-04-09', 18, 2), false);
  assert.equal(blocked('2026-04-09', 8, 8), true);
  assert.equal(blocked('2026-04-29', 18, 2), true);
  assert.equal(blocked('2026-04-07', 12, 8), false);
});

const moveForm = (slot, day, at, duration, expires = now + HOLD) =>
  slot.replace('action=book', 'action=move') +
  '&to=' + day + '&at=' + at + '&duration=' + duration + '&until=' + expires;
test('move and recovery forms are strict, including across local midnight', async () => {
  const day = '2026-03-29';
  const located = 'action=locate&code=' + 'a'.repeat(32) + '&until=' + (now + HOLD);
  const move = moveForm(form(), day, 10, 8);
  assert.ok(move.length <= 192);
  const x = await readBooking(move, now);
  assert.equal(x.claim, (await readBooking(located, now)).claim);
  for (const bad of [
    move + '\n', move.replace('move', 'cancel'), form().replace('book', 'move'),
    moveForm(form(), '2026-03-27', 8, 2), moveForm(form(), '2026-03-30', 8, 2),
    moveForm(form(), '2026-05-09', 8, 2), moveForm(form(), '2026-04-31', 8, 2),
    moveForm(form(), day, 9, 2), moveForm(form(), day, 14, 8), moveForm(form(), day, 8, 6),
    moveForm(form(), day, 10, 4, 0), located + '&extra=1', located + '\n',
  ]) await assert.rejects(readBooking(bad, now));
  const con = Date.parse('2026-10-24T21:59:40Z') / 1000;
  const original = form('2026-10-25');
  await assert.rejects(readBooking(moveForm(original, '2026-10-25', 12, 4, con + HOLD), con + 60));
  await readBooking(moveForm(original, '2026-10-27', 12, 4, con + HOLD), con + 60);
});

test('one transaction moves, resizes and retries without losing the source on conflict', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync(new URL('../drizzle/0001_studio.sql', import.meta.url), 'utf8'));
    const { claim, day } = await readBooking(form(), now);
    const until = now + HOLD;
    const reserve = (s, h, owner) =>
      db.prepare(RESERVE).run(day, s, h, owner, until, now, now).changes;
    const owner = (at = now) => db.prepare(LOCATE).all(claim, until, at).map((r) =>
      [r.day, r.start, r.hours, r.expires]);
    const transfer = async (value, n = now + 5, fail = false) => {
      const r = await readBooking(value, n);
      const { to, at, duration, day, start, hours, claim, until } = r;
      db.exec('BEGIN');
      try {
        const written = db.prepare(MOVE).run(
          to, at, duration, day, start, hours, claim, until, n, n, to, at + duration, at, n,
        ).changes;
        const released = db.prepare(RELEASE_SOURCE).run(day, start, hours, claim, until, to, at).changes;
        if (fail) db.exec('UPDATE studio_holds SET hours=7');
        db.exec('COMMIT');
        return [written, released];
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    };
    const other = 'b'.repeat(64);
    assert.equal(reserve(8, 4, claim), 1);
    assert.equal(reserve(12, 2, other), 1);
    const m = moveForm(form(), day, 10, 4);
    assert.deepEqual(await transfer(m), [0, 0]);
    assert.deepEqual(owner(), [[day, 8, 4, until]]);
    assert.equal(db.prepare(CANCEL).run(day, 12, 2, other, now).changes, 1);
    await assert.rejects(transfer(m, now + 5, true));
    assert.deepEqual(owner(), [[day, 8, 4, until]]);
    assert.deepEqual(await transfer(moveForm(form(), day, 10, 4, until + 1)), [0, 0]);
    assert.deepEqual(await transfer(m.replace('a'.repeat(32), 'b'.repeat(32))), [0, 0]);
    assert.deepEqual(await transfer(m), [1, 1]);
    assert.deepEqual(await transfer(m), [0, 0]);
    assert.deepEqual(owner(), [[day, 10, 4, until]]);
    assert.equal(reserve(8, 2, claim), 0);
    assert.equal(reserve(8, 2, other), 1);
    assert.deepEqual(await transfer(moveForm(form(day, 10, 4), day, 10, 8)), [1, 0]);
    assert.deepEqual(owner(), [[day, 10, 8, until]]);
    const differentDay = moveForm(form(day, 10, 8), '2026-04-09', 8, 2);
    assert.deepEqual(await transfer(differentDay, until - 1), [1, 1]);
    assert.deepEqual(owner(until - 1), [['2026-04-09', 8, 2, until]]);
    assert.deepEqual(await transfer(differentDay, until), [0, 0]);
    assert.deepEqual(owner(until), []);
  } finally {
    db.close();
  }
});

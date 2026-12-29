const ICAL = require('ical.js'),
  fs = require('node:fs'),
  path = require('node:path');
const assert = require('node:assert/strict');
assert(process.argv[2], 'Pass the test output directory');
const root = path.resolve(process.argv[2]);
const files = fs.readdirSync(root).filter((n) => n.endsWith('.ics'));
let n = 0,
  days = 0,
  leap = 0;
const loads = {};
for (const file of files) {
  const raw = fs.readFileSync(path.join(root, file), 'utf8');
  const c = new ICAL.Component(ICAL.parse(raw));
  assert.equal(c.name, 'vcalendar');
  const events = c.getAllSubcomponents('vevent').map((e) => new ICAL.Event(e));
  const en = !(file.startsWith('sk-') || file.startsWith('portfolio-sk-'));
  const scenario = file.startsWith('portfolio-')
    ? 'sunday'
    : file.includes('-seminar')
      ? 'seminar'
      : file.includes('-exam') || file.includes('-undo')
        ? 'original'
        : 'full';
  const first = file.startsWith('edge-')
    ? file.slice(5, 15)
    : scenario === 'seminar'
      ? '2027-03-15'
      : '2027-03-08';
  const count = { seminar: 8, full: 6, original: 5, sunday: 6 }[scenario];
  assert.equal(events.length, count);
  const checked = new Set();
  const seats = new Set();
  const iso = (offset) =>
    new Date(Date.parse(first + 'T00:00:00Z') + 86400000 * offset).toISOString().slice(0, 10);
  for (const e of events) {
    const who = e.summary.split(' · ')[1].split(' ')[0];
    const copy = Number(e.summary.match(/ [12]$/)?.[0] || 1);
    assert.match(who, /^[A-H]$/);
    assert.match(e.uid, new RegExp('-' + who + '@kolobeh[.]invalid$'));
    assert.ok(e.startDate.isDate && e.endDate.isDate);
    assert.ok(e.description.includes('\n'));
    assert.equal(e.description.includes('Hand over to '), en);
    assert.equal(e.component.getFirstPropertyValue('transp'), 'TRANSPARENT');
    assert.equal(e.component.getAllSubcomponents('valarm').length, 0);
    assert.equal(e.isRecurring(), false);
    assert.equal(e.attendees.length, 0);
    const a = e.startDate.toString(),
      b = e.endDate.toString();
    assert.ok(a >= iso(0) && b <= iso(7) && a < b);
    if (scenario !== 'seminar') {
      const offset = { original: 'ACCDEF', full: 'BACCDEF', sunday: 'ACCDEFB' }[scenario].indexOf(
        who,
      );
      assert(offset >= 0);
      assert.equal(a, iso(offset));
      assert.equal(b, iso(offset + (who === 'C' ? 2 : 1)));
    }
    assert.ok(!seats.has(who));
    seats.add(who);
    for (let d = 0; d < 7; d++)
      if (iso(d) >= a && iso(d) < b) {
        const index = copy + ':' + d;
        assert.ok(!checked.has(index));
        checked.add(index);
        days++;
        if (iso(d).endsWith('02-29')) leap++;
      }
    n++;
  }
  loads[file] = [events[0].startDate.toString(), events.length, checked.size];
  const parsed = new ICAL.Component(ICAL.parse(c.toString()));
  assert.equal(parsed.getAllSubcomponents('vevent').length, count);
}
assert.equal(files.length, 17);
assert.ok(leap);
console.log({ files: files.length, entries: n, days, leap, loads });

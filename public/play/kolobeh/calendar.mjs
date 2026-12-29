import { arrange, plus, seats } from './plan.mjs';
const utf8 = new TextEncoder();
const day = (d) => d.replaceAll('-', '');
const text = (s) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/[,;]/g, '\\$&');
export const names = (en) =>
  en
    ? ['Scientific calculator', 'Physics textbook', 'USB-C charger']
    : ['Vedecká kalkulačka', 'Učebnica fyziky', 'Nabíjačka USB-C'];

// RFC 5545 §3.1. The continuation space is part of the 75-octet budget.
// Iterate Unicode scalars, never split a multi-byte character between lines.
export function fold(line) {
  let n = 0,
    result = '';
  for (const symbol of line) {
    const bytes = utf8.encode(symbol).byteLength;
    if (n + bytes > 75) {
      result += '\r\n ';
      n = 1;
    }
    result += symbol;
    n += bytes;
  }
  return result;
}

// Keep IDs and creation time stable when exporting the same open revision again.
// No personal addresses, invitations, executable reminders or network calls.
export function revision(now = new Date()) {
  return {
    id: crypto.randomUUID(),
    at: now.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z',
  };
}
export function calendar(sheet, rev, en = false) {
  if (
    !rev ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(rev.id) ||
    !/^\d{8}T\d{6}Z$/.test(rev.at)
  )
    throw new RangeError('Calendar revision');
  const { loans } = arrange(sheet);
  if (!loans.length) throw new RangeError('Empty plan');
  const item = names(en)[sheet.item];
  const lines = [
    'BEGIN:VCALENDAR',
    'PRODID:-//Kolobeh//Study rota 1.0//' + (en ? 'EN' : 'SK'),
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
  ];
  for (const { start, end, i, copy } of loans) {
    const label = seats[i];
    const title =
      item + ' · ' + label + (sheet.copies > 1 ? ' / ' + (en ? 'copy ' : 'kus ') + (copy + 1) : '');
    const note = en
      ? 'Hand over to ' +
        label +
        ' on the first day. Return by the end of the last marked day.\nCheck the item together at both handovers.'
      : 'Odovzdať osobe ' +
        label +
        ' v prvý deň. Vrátiť do konca posledného vyznačeného dňa.\nPri prevzatí aj vrátení spolu skontrolujte stav veci.';
    // An all-day event ends at the *start* of the next civil date, even over DST.
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + rev.id + '-' + label + '@kolobeh.invalid',
      'DTSTAMP:' + rev.at,
      'DTSTART;VALUE=DATE:' + day(plus(sheet.first, start)),
      'DTEND;VALUE=DATE:' + day(plus(sheet.first, end)),
      'SUMMARY:' + text(title),
      'DESCRIPTION:' + text(note),
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

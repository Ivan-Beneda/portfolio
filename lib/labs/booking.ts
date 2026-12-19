export const RESERVE = `INSERT INTO studio_holds(day, start, hours, claim, expires)
SELECT ?, ?, ?, ?, ?
WHERE NOT EXISTS (
  SELECT 1 FROM studio_holds
  WHERE day = ? AND expires > ? AND start < ? AND start + hours > ?
)
ON CONFLICT(day, start) DO UPDATE SET
  hours = excluded.hours, claim = excluded.claim, expires = excluded.expires
WHERE studio_holds.expires <= ?`;
export const LIST = `SELECT day, start, hours FROM studio_holds
WHERE day > ? AND day <= ? AND expires > ? ORDER BY day, start`;
export const CANCEL =
  'UPDATE studio_holds SET expires = 0 WHERE day = ? AND start = ? AND hours = ? AND claim = ? AND expires > ?';
export const LOOKUP =
  'SELECT expires FROM studio_holds WHERE day = ? AND start = ? AND hours = ? AND claim = ? AND expires > ?';
export const HOLD = 600;
export const WINDOW = 42;
const DAY_MS = 86400000;
export function calendar(now: number) {
  const fields = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Bratislava',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(new Date(now * 1000));
  const field = (name: string) => fields.find((f) => f.type === name)?.value;
  const today = field('year') + '-' + field('month') + '-' + field('day');
  return { today, last: new Date(Date.parse(today) + WINDOW * DAY_MS).toISOString().slice(0, 10) };
}
export async function readBooking(source: string, now: number) {
  const m =
    /^action=(book|cancel|check)&day=([0-9]{4}-[0-9]{2}-[0-9]{2})&start=(8|10|12|14|16|18)&hours=([248])&code=([a-f0-9]{32})$/.exec(
      source,
    );
  if (!m || m[0].length !== source.length) throw Error('invalid form');
  const { today, last } = calendar(now);
  const [, action, day, time, duration, code] = m,
    start = Number(time),
    hours = Number(duration);
  const date = new Date(day);
  if (
    day < today ||
    (day === today && action === 'book') ||
    day > last ||
    date.toISOString().slice(0, 10) !== day ||
    date.getUTCDay() === 1 ||
    start + hours > 20
  )
    throw Error('invalid interval');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  const claim = Array.from(new Uint8Array(digest))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('');
  return { action, day, start, hours, claim };
}

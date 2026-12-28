// A proof identifies a single active reservation. A retried book request must
// never recreate the original slot after that proof was moved elsewhere.
export const RESERVE = `INSERT INTO studio_holds(day, start, hours, claim, expires)
SELECT * FROM (
  SELECT ? AS day, ? AS start, ? AS hours, ? AS claim, ? AS expires
) AS wish
WHERE NOT EXISTS (
  SELECT 1 FROM studio_holds AS h
  WHERE h.expires > ? AND (
    h.claim = wish.claim OR
    (h.day = wish.day AND h.start < wish.start + wish.hours AND h.start + h.hours > wish.start)
  )
)
ON CONFLICT(day, start) DO UPDATE SET
  hours = excluded.hours, claim = excluded.claim, expires = excluded.expires
WHERE studio_holds.expires <= ?`;
// In a single transaction, write the target first and release the old slot
// only after a successful insert. A resize at one start updates in place.
export const MOVE = `INSERT INTO studio_holds(day, start, hours, claim, expires)
SELECT ?, ?, ?, src.claim, src.expires
FROM studio_holds AS src
WHERE src.day = ? AND src.start = ? AND src.hours = ? AND src.claim = ?
  AND src.expires = ? AND src.expires > ?
  AND NOT EXISTS (
    SELECT 1 FROM studio_holds AS h
    WHERE h.expires > ? AND (h.day <> src.day OR h.start <> src.start)
      AND (h.claim = src.claim OR (h.day = ? AND h.start < ? AND h.start + h.hours > ?))
  )
ON CONFLICT(day, start) DO UPDATE SET
  hours = excluded.hours, claim = excluded.claim, expires = excluded.expires
WHERE studio_holds.expires <= ?
  OR (studio_holds.claim = excluded.claim AND studio_holds.expires = excluded.expires)`;
export const RELEASE_SOURCE = `UPDATE studio_holds SET expires = 0
WHERE changes() = 1 AND day = ? AND start = ? AND hours = ? AND claim = ?
  AND expires = ? AND (day <> ? OR start <> ?)`;
export const LOCATE = `SELECT day, start, hours, expires FROM studio_holds
WHERE claim = ? AND expires = ? AND expires > ? LIMIT 2`;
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

type Pause = [string, number, number, 'equipment' | 'backdrop' | 'service'];
export function exception(day: string): Pause | undefined {
  const d = new Date(day),
    n = d.getUTCDate(),
    weekday = d.getUTCDay();
  if (weekday === 2 && n <= 7) return [day, 8, 4, 'equipment'];
  if (weekday === 4 && n >= 8 && n <= 14) return [day, 14, 4, 'backdrop'];
  if (weekday === 3 && new Date(d.getTime() + 7 * DAY_MS).getUTCMonth() !== d.getUTCMonth())
    return [day, 8, 12, 'service'];
}
export function exceptions(today: string) {
  const days: Pause[] = [];
  for (let i = 1; i <= WINDOW; ++i) {
    const item = exception(new Date(Date.parse(today) + i * DAY_MS).toISOString().slice(0, 10));
    if (item) days.push(item);
  }
  return days;
}
export function blocked(day: string, start: number, hours: number) {
  const e = exception(day);
  return !!e && start < e[1] + e[2] && start + hours > e[1];
}

async function proof(code: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return Array.from(new Uint8Array(digest))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('');
}

export async function readBooking(source: string, now: number) {
  const locate = /^action=locate&code=([a-f0-9]{32})&until=([1-9][0-9]{9})$/.exec(source);
  if (locate?.[0] === source)
    return { action: 'locate' as const, claim: await proof(locate[1]), until: +locate[2] };
  const m =
    /^action=(book|cancel|check|move)&day=([0-9]{4}-[0-9]{2}-[0-9]{2})&start=(8|10|12|14|16|18)&hours=([248])&code=([a-f0-9]{32})(?:&to=([0-9]{4}-[0-9]{2}-[0-9]{2})&at=(8|10|12|14|16|18)&duration=([248])&until=([1-9][0-9]{9}))?$/.exec(
      source,
    );
  if (!m || m[0] !== source || (m[1] === 'move') !== !!m[6]) throw Error('invalid form');
  const { today, last } = calendar(now);
  const [, action, day, time, duration, code, to, destTime, destHours, expiry] = m,
    start = +time,
    hours = +duration;
  function verify(value: string, at: number, length: number, future: boolean) {
    const date = new Date(value);
    if (
      value < today ||
      (value === today && future) ||
      value > last ||
      date.toISOString().slice(0, 10) !== value ||
      date.getUTCDay() === 1 ||
      at + length > 20
    )
      throw Error('invalid interval');
  }
  verify(day, start, hours, action === 'book');
  const claim = await proof(code);
  if (action === 'move') {
    verify(to, +destTime, +destHours, true);
    return {
      action: 'move' as const, day, start, hours, claim,
      to, at: +destTime, duration: +destHours, until: +expiry,
    };
  }
  return { action: action as 'book' | 'cancel' | 'check', day, start, hours, claim };
}

import { env } from 'cloudflare:workers';
import {
  calendar,
  exceptions,
  blocked,
  LOCATE,
  MOVE,
  RELEASE_SOURCE,
  readBooking,
  RESERVE,
  LIST,
  CANCEL,
  LOOKUP,
  HOLD,
  WINDOW,
} from '../../../lib/labs/booking.ts';
const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
const error = (status: number, reason: string) => json({ error: reason }, status);
export async function GET() {
  try {
    const now = Math.floor(Date.now() / 1000),
      { today, last } = calendar(now);
    const { results } = await env.DB.prepare(LIST)
      .bind(today, last, now)
      .all<{ day: string; start: number; hours: number }>();
    return json({ today, now, days: WINDOW, exceptions: exceptions(today), busy: results.map((r) => [r.day, r.start, r.hours]) });
  } catch {
    return error(503, 'unavailable');
  }
}
async function body(req: Request) {
  if (!req.body) throw Error('empty');
  const stream = req.body.getReader(),
    buffer = new Uint8Array(192);
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      if (size + value.length > 192) {
        await stream.cancel();
        throw RangeError('size');
      }
      buffer.set(value, size);
      size += value.length;
    }
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(
      buffer.subarray(0, size),
    );
  } finally {
    stream.releaseLock();
  }
}
export async function POST(req: Request) {
  if (
    req.headers.get('x-studio-action') !== '1' ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return error(403, 'origin');
  if (req.headers.get('content-type') !== 'application/x-www-form-urlencoded')
    return error(415, 'type');
  if (Number(req.headers.get('content-length')) > 192) return error(413, 'limit');
  const now = Math.floor(Date.now() / 1000),
    until = now + HOLD;
  let request;
  try {
    request = await readBooking(await body(req), now);
  } catch (e) {
    return error(e instanceof RangeError && e.message === 'size' ? 413 : 400, 'invalid_request');
  }
  type Located = { day: string; start: number; hours: number; expires: number };
  const lookup = (claim: string, expires: number) =>
    env.DB.prepare(LOCATE).bind(claim, expires, now);
  const reply = (r: Located) =>
    json({ day: r.day, start: r.start, hours: r.hours, until: r.expires });
  try {
    if (request.action === 'locate') {
      const { results } = await lookup(request.claim, request.until).all<Located>();
      return results.length === 1 ? reply(results[0]) : error(404, 'not_found');
    }
    const { action, day, start, hours, claim } = request;
    if (action === 'move') {
      const { to, at, duration, until: expires } = request;
      if (blocked(to, at, duration)) return error(409, 'closed');
      const [,, located] = await env.DB.batch<Located>([
        env.DB.prepare(MOVE).bind(
          to, at, duration, day, start, hours, claim, expires, now, now, to, at + duration, at, now,
        ),
        env.DB.prepare(RELEASE_SOURCE).bind(day, start, hours, claim, expires, to, at),
        lookup(claim, expires),
      ]);
      if (located.results.length !== 1) return error(404, 'not_found');
      const r = located.results[0];
      if (r.day === to && r.start === at && r.hours === duration) return reply(r);
      if (r.day === day && r.start === start && r.hours === hours) return error(409, 'occupied');
      return error(404, 'not_found');
    }
    if (action === 'cancel') {
      const res = await env.DB.prepare(CANCEL).bind(day, start, hours, claim, now).run();
      return res.meta.changes === 1 ? json({ until: 0 }) : error(404, 'not_found');
    }
    if (action === 'book') {
      if (blocked(day, start, hours)) return error(409, 'closed');
      const res = await env.DB.prepare(RESERVE)
        .bind(day, start, hours, claim, until, now, now)
        .run();
      if (res.meta.changes === 1) return json({ until }, 201);
    }
    const row = await env.DB.prepare(LOOKUP)
      .bind(day, start, hours, claim, now)
      .first<{ expires: number }>();
    if (row) return json({ until: row.expires });
    return action === 'check' ? error(404, 'not_found') : error(409, 'occupied');
  } catch {
    return error(503, 'unavailable');
  }
}

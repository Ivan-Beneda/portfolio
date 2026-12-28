// Public portfolio adapter. Only whitelisted sample operations ever reach
// storage. Free-form desktop fields and the entire local SQLite API stay out.
export const TTL = 6 * 60 * 60;
export const SLOTS = 768;
const MAX_BYTES = 2048;
const MAX_STATE = 131072;
const encoder = new TextEncoder();
const read = 'SELECT revision,payload FROM vyjazd_desks WHERE scope=?1 AND expires>?2';
// A single SQLite statement owns the first-write race. Prefer the expired
// workspace itself, then the oldest reusable slot, then a new bounded row.
const initial =
  'INSERT INTO vyjazd_desks(slot,scope,revision,payload,expires) ' +
  'SELECT COALESCE(' +
  ' (SELECT slot FROM vyjazd_desks WHERE scope=?1 AND expires<=?2),' +
  ' (SELECT slot FROM vyjazd_desks WHERE expires<=?2 ORDER BY expires,slot LIMIT 1)' +
  '),?1,1,?3,?4 WHERE NOT EXISTS(SELECT 1 FROM vyjazd_desks WHERE scope=?1 AND expires>?2) ' +
  'AND (EXISTS(SELECT 1 FROM vyjazd_desks WHERE expires<=?2) OR (SELECT COUNT(*) FROM vyjazd_desks)<?5) ' +
  'ON CONFLICT(slot) DO UPDATE SET scope=excluded.scope,revision=1,payload=excluded.payload,expires=excluded.expires ' +
  'WHERE vyjazd_desks.expires<=?2';
const replace =
  'UPDATE vyjazd_desks SET revision=revision+1,payload=?3,expires=?4 ' +
  'WHERE scope=?1 AND expires>?2 AND revision=?5';
function reply(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
    },
  });
}
const fail = (error, status, detail = {}) => reply({ error, detail }, status);
export const describe = (rules) =>
  reply({ version: 1, local: false, ttl: TTL, limit: rules.DEMO_LIMIT });
async function bounded(req) {
  if (!req.body) throw Error('empty');
  const buffer = new Uint8Array(MAX_BYTES);
  const reader = req.body.getReader();
  let pos = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (pos + value.length > MAX_BYTES) {
        await reader.cancel();
        throw RangeError('size');
      }
      buffer.set(value, pos);
      pos += value.length;
    }
    const source = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, pos));
    return JSON.parse(source);
  } finally {
    reader.releaseLock();
  }
}
function exact(v, fields) {
  return (
    v !== null &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    fields.length === Object.keys(v).length &&
    fields.every((k) => Object.hasOwn(v, k))
  );
}
async function digest(scope) {
  const b = await crypto.subtle.digest('SHA-256', encoder.encode('vyjazd/v1/' + scope));
  return Array.from(new Uint8Array(b), (n) => n.toString(16).padStart(2, '0')).join('');
}
export async function command(req, db, rules, catalog) {
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  if (req.method !== 'POST') return fail('method', 405);
  if (
    req.headers.get('x-vyjazd') !== '1' ||
    (site && site !== 'same-origin') ||
    (origin && origin !== new URL(req.url).origin)
  )
    return fail('origin', 403);
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return fail('type', 415);
  if (Number(req.headers.get('content-length')) > MAX_BYTES) return fail('size', 413);
  let body;
  try {
    body = await bounded(req);
  } catch (e) {
    return e instanceof RangeError ? fail('size', 413) : fail('invalid', 400);
  }
  const action = body?.op === 'act';
  if (
    (!action && body?.op !== 'read') ||
    !exact(body, action ? ['op', 'workspace', 'expect', 'command'] : ['op', 'workspace']) ||
    typeof body.workspace !== 'string' ||
    !/^[a-f0-9]{32}$/.test(body.workspace) ||
    (action && (!Number.isSafeInteger(body.expect) || body.expect < 0 || body.expect > rules.DEMO_LIMIT))
  )
    return fail('invalid', 400);
  const now = Math.floor(Date.now() / 1000);
  try {
    const key = await digest(body.workspace);
    const current = async () => {
      const row = await db.prepare(read).bind(key, now).first();
      if (!row) return rules.demo(catalog);
      const state = JSON.parse(row.payload);
      if (state.rev !== row.revision || state.book !== 'sample') throw Error('data');
      return state;
    };
    const state = await current();
    if (!action) return reply({ state });
    if (state.rev !== body.expect) return reply({ error: 'stale', state }, 409);
    const next = rules.applyDemo(catalog, state, body.command, now);
    const payload = JSON.stringify(next);
    if (encoder.encode(payload).byteLength > MAX_STATE) return fail('limit', 422);
    const saved = await db
      .prepare(body.expect ? replace : initial)
      .bind(key, now, payload, now + TTL, body.expect || SLOTS)
      .run();
    if (saved.meta?.changes !== 1) {
      const latest = await current();
      return !body.expect && !latest.rev
        ? fail('capacity', 503)
        : reply({ error: 'stale', state: latest }, 409);
    }
    return reply({ state: next });
  } catch (e) {
    if (e instanceof rules.Issue) return fail(e.code, 422, e.detail);
    return fail('unavailable', 503);
  }
}

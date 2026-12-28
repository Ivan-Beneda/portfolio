// Public route for one closed, fictional production. It cannot create or
// import a local book. Anonymous rooms last at most six hours after a write.
export const TTL_MS = 6 * 60 * 60 * 1000
export const SLOTS = 384
const MAX_REQUEST = 2048
const MAX_JSON = 131072
const encoder = new TextEncoder()
const select = 'SELECT version,payload FROM rezia_runs WHERE scope=?1 AND expires_ms>?2'
const update =
  'UPDATE rezia_runs SET version=version+1,payload=?3,expires_ms=?4,updated_ms=?2 WHERE scope=?1 AND expires_ms>?2 AND version=?5'
const create = `INSERT INTO rezia_runs(slot,scope,version,payload,updated_ms,expires_ms)
 SELECT COALESCE(
   (SELECT slot FROM rezia_runs WHERE scope=?1 AND expires_ms<=?2),
   (SELECT slot FROM rezia_runs WHERE expires_ms<=?2 ORDER BY expires_ms,slot LIMIT 1)
 ),?1,1,?3,?2,?4 WHERE NOT EXISTS(
   SELECT 1 FROM rezia_runs WHERE scope=?1 AND expires_ms>?2
 ) AND (
   EXISTS(SELECT 1 FROM rezia_runs WHERE expires_ms<=?2) OR (SELECT COUNT(*) FROM rezia_runs)<?5
 )
 ON CONFLICT(slot) DO UPDATE SET scope=excluded.scope,version=1,payload=excluded.payload,
 updated_ms=excluded.updated_ms,expires_ms=excluded.expires_ms
 WHERE rezia_runs.expires_ms<=?2`

function reply(data, status = 200) {
  return Response.json(
    { ...data, now: Date.now() },
    {
      status,
      headers: {
        'cache-control': 'private, no-store',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer'
      }
    }
  )
}
const fail = (error, status) => reply({ error }, status)
const stale = (state) => reply({ error: 'stale', state, version: state.version }, 409)
const whole = (state, known) =>
  reply({ version: state.version, ...(state.version === known ? {} : { state }) })
export const describe = (rules) => reply({ api: 1, local: false, ttl: TTL_MS, limit: rules.SAMPLE_LIMIT })
const exact = (x, list) =>
  x &&
  typeof x === 'object' &&
  !Array.isArray(x) &&
  Object.keys(x).length === list.length &&
  list.every((k) => Object.hasOwn(x, k))

async function readJson(req) {
  const reader = req.body?.getReader()
  if (!reader) throw new Error('Empty request')
  const buf = new Uint8Array(MAX_REQUEST)
  let pos = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (pos + value.length > buf.length) {
        await reader.cancel()
        throw new RangeError('Too long')
      }
      buf.set(value, pos)
      pos += value.length
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buf.subarray(0, pos)))
  } finally {
    reader.releaseLock()
  }
}
async function storageKey(scope) {
  const raw = await crypto.subtle.digest('SHA-256', encoder.encode('rezia/v1/' + scope))
  return Array.from(new Uint8Array(raw), (b) => b.toString(16).padStart(2, '0')).join('')
}
export async function endpoint(req, db, rules, library) {
  if (req.method !== 'POST') return fail('method', 405)
  const origin = req.headers.get('origin')
  if (
    req.headers.get('x-rezia') !== '1' ||
    origin !== new URL(req.url).origin ||
    ![null, 'same-origin'].includes(req.headers.get('sec-fetch-site'))
  )
    return fail('origin', 403)
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return fail('type', 415)
  if (Number(req.headers.get('content-length')) > MAX_REQUEST) return fail('size', 413)
  let body
  try {
    body = await readJson(req)
  } catch (e) {
    return fail('bad', e instanceof RangeError ? 413 : 400)
  }
  const writing = body?.op === 'act'
  if (!writing && body?.op !== 'read') return fail('bad', 400)
  const required = writing ? ['op', 'scope', 'role', 'expect', 'action'] : ['op', 'scope', 'role', 'known']
  if (
    !exact(body, required) ||
    !['crew', 'desk'].includes(body.role) ||
    typeof body.scope !== 'string' ||
    !/^[a-f0-9]{32}$/.test(body.scope)
  )
    return fail('bad', 400)
  const expected = writing ? body.expect : body.known
  if (!Number.isSafeInteger(expected) || expected < (writing ? 0 : -1) || expected > rules.SAMPLE_LIMIT)
    return fail('bad', 400)
  try {
    // D1's non-session API targets the primary. Do not select a potentially
    // stale replica for a transport control or its corresponding crew display.
    const key = await storageKey(body.scope)
    const now = Date.now()
    async function load() {
      const row = await db.prepare(select).bind(key, now).first()
      if (!row) return rules.sample(library)
      const state = JSON.parse(row.payload)
      if (state.version !== row.version || state.book !== 'sample') throw Error('Bad snapshot')
      return state
    }
    const current = await load()
    if (!writing) return whole(current, expected)
    if (current.version !== expected) return stale(current)
    const ms = Date.now()
    const next = rules.applySample(library, current, body.action, ms, body.role)
    const payload = JSON.stringify(next)
    if (encoder.encode(payload).length > MAX_JSON) return fail('limit', 422)
    const result = await db
      .prepare(expected ? update : create)
      .bind(key, ms, payload, ms + TTL_MS, expected || SLOTS)
      .run()
    if (result.meta?.changes !== 1) {
      const fresh = await load()
      return !fresh.version && !expected ? fail('full', 503) : stale(fresh)
    }
    return whole(next, -1)
  } catch (e) {
    return e instanceof rules.Fault ? fail(e.code, 422) : fail('unavailable', 503)
  }
}

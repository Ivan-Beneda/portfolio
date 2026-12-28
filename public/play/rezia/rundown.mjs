// The operator, team display and public Worker use these same clock rules.
// Durations and wall offsets are integer seconds. Anchors are event-relative.
// Timers are derived from transition timestamps, never decremented in storage.
export const SAMPLE_LIMIT = 240
export const MAX_CUES = 28
export class Fault extends Error {
  constructor(code = 'bad') {
    super(code)
    this.code = code
  }
}
const need = (ok, code = 'bad') => {
  if (!ok) throw new Fault(code)
}
const int = (n, a, b) => {
  need(Number.isSafeInteger(n) && n >= a && n <= b)
  return n
}
function fields(cmd, keys = '') {
  const list = keys ? ['op', ...keys.split(' ')] : ['op']
  need(list.length === Object.keys(cmd).length && list.every((k) => Object.hasOwn(cmd, k)))
}
const blankClock = () => ({
  mode: 'ready',
  at: -1,
  opened: 0,
  closed: 0,
  goAt: 0,
  heldAt: 0,
  paused: 0,
  added: 0,
  arm: null,
  tip: null
})
export function fromKind(lib, kind, id) {
  const t = lib.templates[kind - 1]
  need(t && t.id === kind)
  return {
    id,
    kind,
    who: t.who,
    seconds: t.duration,
    min: t.floor,
    mark: -1,
    cut: 0,
    skip: false,
    title: '',
    brief: ['', '', '', '']
  }
}
export function sample(lib) {
  const cues = lib.initial.map((kind, index) => ({
    ...fromKind(lib, kind, index + 1),
    mark: lib.anchors[kind] ?? -1
  }))
  return {
    version: 0,
    book: 'sample',
    title: '',
    venue: '',
    start: lib.start,
    offset: lib.offset,
    cues,
    ...blankClock(),
    events: [],
    runs: [[]]
  }
}
export const active = (s) => s.mode === 'live' || s.mode === 'hold'
export const current = (s) => (active(s) ? s.cues[s.at] : null)
export const next = (s) => s.cues.find((q, i) => i > s.at && !q.skip) || null
export const editable = (s, q) => s.mode !== 'done' && s.cues.findIndex((row) => row.id === q.id) > s.at
export const budget = (s, q = current(s)) =>
  q ? q.seconds - q.cut + (current(s)?.id === q.id ? s.added : 0) : 0
export const clock = (s, now) => s.offset + (s.opened ? Math.floor(((s.closed || now) - s.opened) / 1000) : 0)
export const elapsed = (s, now) =>
  active(s) ? Math.max(0, Math.floor(((s.heldAt || now) - s.goAt - s.paused) / 1000)) : 0
export const remaining = (s, now) => (active(s) ? budget(s) - elapsed(s, now) : 0)
export const missing = (packet) => (packet ? packet.who & ~packet.acks : 0)
export const idOf = (q) => q?.id || 0

export function forecast(s, now) {
  const logged = s.runs.at(-1),
    byId = new Map(logged.map((result) => [result.id, result]))
  const wall = clock(s, now),
    left = remaining(s, now)
  let cursor = s.offset,
    nominal = 0,
    original = 0
  const rows = s.cues.map((q, i) => {
    const pinned = q.mark >= 0
    const plan = pinned ? q.mark : nominal
    const collision = pinned && !q.skip ? Math.max(0, original - plan) : 0
    nominal = plan + q.seconds
    if (!q.skip) original = Math.max(original, plan) + q.seconds
    const log = byId.get(q.id)
    const isNow = active(s) && s.at === i
    const first = pinned ? Math.max(cursor, q.mark) : cursor
    const start = log ? log.began : isNow ? clock(s, s.goAt) : first
    const length = log ? log.target : budget(s, q)
    const end = log ? log.ended : isNow ? wall + Math.max(0, left) : start + length
    const gap = pinned ? Math.max(0, q.mark - cursor) : 0
    if (!q.skip) cursor = end
    const late = !q.skip && pinned ? Math.max(0, start - plan) : 0
    return { q, i, plan, start, end, late, gap, collision, isNow, log, length, delta: start - plan }
  })
  const target = rows.find((row) => row.i > s.at && !row.q.skip && row.q.mark >= 0)
  const need = target ? target.late : Math.max(0, cursor - nominal)
  const options = rows.filter(
    ({ q, i }) =>
      i > s.at && i < (target?.i ?? rows.length) && !q.skip && q.mark < 0 && q.seconds - q.cut > q.min
  )
  const can = options.reduce((total, row) => total + row.q.seconds - row.q.cut - row.q.min, 0)
  const drift = active(s) ? rows[s.at].delta : s.mode === 'done' ? cursor - nominal : s.offset
  return {
    rows,
    wall,
    left,
    drift,
    finish: cursor,
    planned: nominal,
    delay: cursor - nominal,
    need,
    can,
    options,
    target: target?.q.id || 0,
    targetPlan: target?.plan ?? nominal
  }
}
export function cuts(view, seconds = Math.min(view.need, view.can)) {
  let left = seconds
  const list = []
  // Use the nearest flexible segment before the fixed point first.
  for (const row of view.options.slice().reverse()) {
    const q = row.q
    const n = Math.min(left, q.seconds - q.cut - q.min)
    if (n > 0) list.unshift({ id: q.id, before: q.seconds - q.cut, cut: n })
    left -= n
  }
  return list
}
export function goWarnings(s, now) {
  const cue = next(s)
  return { missing: missing(s.arm), early: cue && cue.mark >= 0 ? Math.max(0, cue.mark - clock(s, now)) : 0 }
}
function validPatch(lib, cmd) {
  int(cmd.id, 0, MAX_CUES)
  int(cmd.who, 1, 15)
  int(cmd.kind, 1, lib.templates.length)
  int(cmd.seconds, 5, 7200)
  int(cmd.min, 5, 7200)
  int(cmd.mark, -1, 86399)
  need(cmd.min <= cmd.seconds, 'minimum')
}
export function applySample(lib, state, cmd, ms, role = 'desk') {
  need(state.book === 'sample')
  need(state.version < SAMPLE_LIMIT, 'limit')
  need(!!cmd && typeof cmd === 'object' && !Array.isArray(cmd) && typeof cmd.op === 'string')
  need(role === (cmd.op === 'ack' ? 'crew' : 'desk'), 'role')
  int(ms, 1, Number.MAX_SAFE_INTEGER)
  need(!state.events.length || ms >= state.events.at(-1).ms, 'clock')
  const s = structuredClone(state)
  const e = {
    version: s.version + 1,
    ms,
    take: s.runs.length,
    op: cmd.op,
    id: 0,
    who: 0,
    value: 0,
    extra: 0,
    force: false
  }
  const cue = current(s),
    up = next(s),
    open = active(s)
  const later = (id) => {
    const q = s.cues.find((row) => row.id === int(id, 1, MAX_CUES))
    need(q && editable(s, q), 'locked')
    return q
  }
  const disarm = () => {
    s.arm = null
  }
  const packet = (id, who, code) => ({ ticket: e.version, id, who, acks: 0, code, text: '', ms })
  need(s.mode !== 'done' || cmd.op === 'repeat', 'locked')
  switch (cmd.op) {
    case 'config':
      fields(cmd, 'start offset')
      need(s.mode === 'ready', 'locked')
      s.start = int(cmd.start, 0, 86399)
      s.offset = int(cmd.offset, -43200, 43200)
      e.value = s.start
      e.extra = s.offset
      disarm()
      break
    case 'edit': {
      fields(cmd, 'id kind seconds min mark who')
      validPatch(lib, cmd)
      const q = cmd.id ? later(cmd.id) : null
      need(q || s.cues.length < MAX_CUES, 'capacity')
      const pos = q ? s.cues.indexOf(q) : s.cues.length
      need(pos !== 0 || cmd.mark === -1, 'first')
      const row = {
        ...fromKind(lib, cmd.kind, q?.id || s.cues.length + 1),
        seconds: cmd.seconds,
        min: cmd.min,
        mark: cmd.mark,
        who: cmd.who,
        skip: q?.skip || false
      }
      s.cues[pos] = row
      Object.assign(e, { id: row.id, who: row.who, value: row.seconds, extra: row.kind })
      if (s.arm?.id === row.id) disarm()
      break
    }
    case 'move': {
      fields(cmd, 'id step')
      need(cmd.step === 1 || cmd.step === -1)
      const q = later(cmd.id)
      const i = s.cues.indexOf(q),
        j = i + cmd.step
      need(j > s.at && j < s.cues.length, 'locked')
      need((i !== 0 && j !== 0) || (q.mark === -1 && s.cues[j].mark === -1), 'first')
      s.cues[i] = s.cues[j]
      s.cues[j] = q
      e.id = q.id
      e.value = cmd.step
      break
    }
    case 'skip': {
      fields(cmd, 'id skip')
      need(typeof cmd.skip === 'boolean')
      const q = later(cmd.id)
      need(q.skip !== cmd.skip, 'same')
      q.skip = cmd.skip
      need(open || next(s), 'empty')
      e.id = q.id
      e.value = cmd.skip ? 1 : 0
      break
    }
    case 'recover': {
      fields(cmd, 'target amount')
      const view = forecast(s, ms)
      int(cmd.amount, 1, 86400)
      need(view.target === cmd.target && cmd.amount <= Math.min(view.need, view.can), 'changed')
      const reduction = cuts(view, cmd.amount)
      for (const row of reduction) {
        later(row.id).cut += row.cut
        if (s.arm?.id === row.id) disarm()
      }
      e.id = cmd.target
      e.value = cmd.amount
      e.extra = reduction.length
      break
    }
    case 'restore': {
      fields(cmd, 'id')
      const q = later(cmd.id)
      need(q.cut > 0, 'same')
      e.id = q.id
      e.value = q.cut
      q.cut = 0
      if (s.arm?.id === q.id) disarm()
      break
    }
    case 'arm':
      fields(cmd, 'id')
      need(up && cmd.id === up.id, 'changed')
      need(!s.arm, 'same')
      s.arm = packet(up.id, up.who, 0)
      e.who = up.who
      e.id = up.id
      break
    case 'disarm':
      fields(cmd)
      need(s.arm, 'same')
      e.id = s.arm.id
      disarm()
      break
    case 'ack': {
      fields(cmd, 'for ticket team')
      need(['arm', 'tip'].includes(cmd.for) && [1, 2, 4, 8].includes(cmd.team))
      const dest = s[cmd.for]
      need(dest && cmd.ticket === dest.ticket, 'changed')
      need(dest.who & cmd.team, 'role')
      need(!(dest.acks & cmd.team), 'same')
      dest.acks |= cmd.team
      e.id = dest.id
      e.who = cmd.team
      e.value = dest.ticket
      e.extra = cmd.for === 'tip' ? 1 : 0
      break
    }
    case 'tip':
      fields(cmd, 'who code')
      int(cmd.who, 1, 15)
      int(cmd.code, 1, lib.tips.length)
      e.who = cmd.who
      e.id = idOf(cue || up)
      e.value = cmd.code
      s.tip = packet(e.id, e.who, e.value)
      break
    case 'clear':
      fields(cmd)
      need(s.tip, 'same')
      e.id = s.tip.id
      e.who = s.tip.who
      s.tip = null
      break
    case 'hold':
      fields(cmd)
      need(s.mode === 'live', 'locked')
      e.id = cue.id
      s.mode = 'hold'
      s.heldAt = ms
      break
    case 'resume':
      fields(cmd)
      need(s.mode === 'hold', 'locked')
      e.id = cue.id
      e.value = Math.floor((ms - s.heldAt) / 1000)
      s.paused += ms - s.heldAt
      s.heldAt = 0
      s.mode = 'live'
      break
    case 'adjust': {
      fields(cmd, 'delta')
      need(open, 'locked')
      need([-60, -30, -15, 15, 30, 60].includes(cmd.delta))
      const total = budget(s) + cmd.delta
      need(total >= cue.min && total <= 7200, 'minimum')
      e.id = cue.id
      e.value = cmd.delta
      s.added += cmd.delta
      break
    }
    case 'go': {
      fields(cmd, 'id force')
      need(s.mode !== 'hold', 'hold')
      need(typeof cmd.force === 'boolean' && cmd.id === idOf(up), 'changed')
      need(!up || s.arm?.id === up.id, 'unarmed')
      const warning = goWarnings(s, ms)
      need(cmd.force || (up && !warning.early && !warning.missing), 'confirm')
      need(open || up, 'empty')
      if (cue) {
        const planned = forecast(s, ms).rows[s.at].plan
        s.runs.at(-1).push({
          id: cue.id,
          kind: cue.kind,
          title: cue.title,
          planned,
          began: clock(s, s.goAt),
          ended: clock(s, ms),
          spent: elapsed(s, ms),
          held: Math.floor(s.paused / 1000),
          target: budget(s)
        })
      }
      if (!s.opened) s.opened = ms
      e.id = idOf(up)
      e.who = warning.missing
      e.value = warning.early
      e.force = cmd.force
      s.arm = null
      s.tip = null
      s.added = 0
      s.paused = 0
      s.heldAt = 0
      if (up) {
        s.at = s.cues.indexOf(up)
        s.mode = 'live'
        s.goAt = ms
      } else {
        s.at = s.cues.length
        s.mode = 'done'
        s.closed = ms
        s.goAt = 0
        e.op = 'end'
      }
      break
    }
    case 'repeat':
      fields(cmd)
      need(s.mode === 'done', 'locked')
      need(s.runs.length < 6, 'capacity')
      Object.assign(s, blankClock())
      s.runs.push([])
      for (const q of s.cues) q.cut = 0
      e.take = s.runs.length
      break
    default:
      throw new Fault()
  }
  if (s.arm && s.arm.id !== idOf(next(s))) disarm()
  s.events.push(e)
  s.version = e.version
  return s
}

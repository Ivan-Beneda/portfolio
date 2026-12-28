import { budget } from './rundown.mjs'

export const pad = (n) => String(n).padStart(2, '0')
const sign = (n) => (n < 0 ? '−' : n > 0 ? '+' : '')
const hms = (n) => [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(pad)
export function duration(seconds, alwaysHours = false) {
  const n = Math.abs(seconds)
  return (
    (seconds < 0 ? '−' : '') +
    hms(n)
      .slice(n >= 3600 || alwaysHours ? 0 : 1)
      .join(':')
  )
}
export const delta = (n) => sign(n) + duration(Math.abs(n))
export function wall(start, elapsed) {
  const n = start + elapsed,
    days = Math.floor(n / 86400)
  return hms(n - days * 86400).join(':') + (days ? ` ${sign(days)}${Math.abs(days)}d` : '')
}
// Accept plain seconds, m:ss and h:mm:ss. Overflowing minute/second
// components and partially typed times must never trigger a transport.
export function span(text, { min = 0, max = 86399, signed = false } = {}) {
  const raw = String(text).trim().replace('−', '-')
  if (!/^[-+]?\d{1,5}(?::[0-5]\d){0,2}$/.test(raw) || (!signed && /^[+-]/.test(raw))) return null
  const v =
    raw
      .replace(/^[+-]/, '')
      .split(':')
      .reduce((n, chunk) => 60 * n + Number(chunk), 0) * (raw.startsWith('-') ? -1 : 1)
  return v >= min && v <= max ? v : null
}
export function timeOfDay(text) {
  const raw = String(text).trim()
  if (!/^(?:[0-1]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(raw)) return null
  return span(raw.split(':').length === 2 ? raw + ':00' : raw)
}
export function columns(lib, q, lang) {
  return lib.teams.map(({ bit }, idx) =>
    q.who & bit ? q.brief[idx] || lib.templates[q.kind - 1].tasks[idx][lang] : ''
  )
}
export const label = (lib, q, lang) => q.title || lib.templates[q.kind - 1].label[lang]
export const title = (lib, state, lang) => state.title || lib.title[lang]
export const house = (lib, state, lang) => state.venue || (state.book === 'sample' ? lib.venue[lang] : '')
export function metrics(run, previous = []) {
  const byId = new Map(previous.map((c) => [c.id, c]))
  return {
    played: run.reduce((n, x) => n + x.spent, 0),
    held: run.reduce((n, x) => n + x.held, 0),
    budget: run.reduce((n, x) => n + x.target, 0),
    late: run.filter((x) => x.began > x.planned).length,
    diff: run.map((x) => {
      const prior = byId.get(x.id)
      return prior && prior.kind === x.kind && prior.title === x.title ? x.spent - prior.spent : null
    })
  }
}

// CSV is a reading copy, not a lossless transport. Keep each field quoted
// and distinguish text that spreadsheets might treat as an expression.
function cell(value) {
  const text = String(value ?? '').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ')
  const prefix = typeof value === 'string' && /^[\s'"]*[=+\-@＝＋－＠]/u.test(text) ? '\t' : ''
  return '"' + prefix + text.replaceAll('"', '""') + '"'
}
export const csv = (rows) => '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n') + '\r\n'
export function rundownCSV(lib, s, view, lang) {
  const sk = lang === 0
  return csv([
    [
      ...(sk
        ? [
            'Číslo',
            'Vstup',
            'Plán',
            'Odhad alebo začiatok',
            'Trvanie (s)',
            'Minimum (s)',
            'Skrátenie (s)',
            'Pevný štart',
            'Vynechaný'
          ]
        : [
            'Number',
            'Cue',
            'Planned',
            'Forecast or actual',
            'Duration (s)',
            'Minimum (s)',
            'Cut (s)',
            'Fixed start',
            'Omitted'
          ]),
      ...lib.teams.map((t) => t.label[lang])
    ],
    ...view.rows.map(({ q, i, plan, start, log }) => [
      i + 1,
      label(lib, q, lang),
      wall(s.start, plan),
      q.skip ? '' : wall(s.start, start),
      log?.target ?? budget(s, q),
      q.min,
      q.cut,
      q.mark >= 0 ? 1 : 0,
      q.skip ? 1 : 0,
      ...columns(lib, q, lang)
    ])
  ])
}
export function reportCSV(lib, s, lang) {
  return csv([
    lang === 0
      ? [
          'Skúška',
          'ID',
          'Vstup',
          'Plán od štartu (s)',
          'Začiatok (s)',
          'Koniec (s)',
          'Cieľ (s)',
          'Odohrané (s)',
          'Pozastavené (s)',
          'Rozdiel (s)'
        ]
      : [
          'Take',
          'ID',
          'Cue',
          'Planned from start (s)',
          'Began (s)',
          'Ended (s)',
          'Target (s)',
          'Played (s)',
          'Held (s)',
          'Difference (s)'
        ],
    ...s.runs.flatMap((rows, i) =>
      rows.map((x) => [
        i + 1,
        x.id,
        label(lib, x, lang),
        x.planned,
        x.began,
        x.ended,
        x.target,
        x.spent,
        x.held,
        x.spent - x.target
      ])
    )
  ])
}

const format = 'rezia/plan/1'
export function planFile(lib, s, lang) {
  return (
    JSON.stringify(
      {
        format,
        title: title(lib, s, lang),
        venue: house(lib, s, lang),
        start: s.start,
        offset: s.offset,
        cues: s.cues.map(({ kind, who, seconds, min, mark, title, brief, skip }) => ({
          kind,
          who,
          seconds,
          min,
          mark,
          title,
          brief,
          skip
        }))
      },
      null,
      2
    ) + '\n'
  )
}
export const MAX_PLAN = 512 * 1024
export function importPlan(lib, text) {
  const check = (ok) => {
    if (!ok) throw new Error('file')
  }
  const line = (s, n) =>
    typeof s === 'string' && Array.from(s).length <= n && !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Cs}]/u.test(s)
  const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b
  const keys = (obj, required) =>
    obj && typeof obj === 'object' && Object.keys(obj).sort().join(' ') === required
  check(typeof text === 'string' && new TextEncoder().encode(text).length <= MAX_PLAN)
  const p = JSON.parse(text.replace(/^\uFEFF/, ''))
  check(keys(p, 'cues format offset start title venue') && p.format === format)
  check(
    line(p.title, 66) &&
      p.title.trim() &&
      line(p.venue, 54) &&
      int(p.start, 0, 86399) &&
      int(p.offset, -43200, 43200)
  )
  check(
    Array.isArray(p.cues) && p.cues.length <= 120 && (!p.cues.length || p.cues.some((x) => x.skip === false))
  )
  const cues = p.cues.map((q, i) => {
    check(
      keys(q, 'brief kind mark min seconds skip title who') &&
        line(q.title, 84) &&
        Array.isArray(q.brief) &&
        q.brief.length === 4 &&
        q.brief.every((x) => line(x, 150))
    )
    check(
      int(q.kind, 1, lib.templates.length) &&
        int(q.who, 1, 15) &&
        typeof q.skip === 'boolean' &&
        int(q.mark, -1, i ? 86399 : -1)
    )
    check(int(q.seconds, 5, 7200) && int(q.min, 5, q.seconds))
    return { ...q, id: 0 }
  })
  return {
    op: 'create',
    title: p.title.trim(),
    venue: p.venue.trim(),
    start: p.start,
    offset: p.offset,
    cues
  }
}

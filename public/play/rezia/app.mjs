import { Link } from './network.mjs'
import { forecast, next, active, goWarnings, Fault } from './rundown.mjs'
import { planFile, rundownCSV, reportCSV, MAX_PLAN, importPlan, label } from './notation.mjs'
import { ui, bar, bottom, tabs, btn, bad, logo, icon, esc, statusLabel } from './chrome.mjs'
import { desk, crew, tick } from './stage.mjs'
import { plan, journal, printOut } from './ledger.mjs'
import { inspector, library, confirmation, openForm, refreshForm, command } from './forms.mjs'

const $ = (id) => document.getElementById(id)
const main = $('content'),
  sheet = $('sheet'),
  notice = $('notice'),
  fault = $('fault')
const query = new URL(location.href).searchParams
let lang = query.get('lang') === 'en' ? 1 : 0
const t = (sk, en) => (lang ? en : sk)
const view = {
  mode: Object.hasOwn(tabs(t), query.get('view')) ? query.get('view') : 'desk',
  team: [1, 2, 4, 8].includes(Number(query.get('team'))) ? Number(query.get('team')) : 1,
  page: 0,
  take: 0
}
let link,
  lib,
  context,
  popup,
  busy = false,
  timer,
  updateAt = 0
const words = (code) => bad(t)[code] || bad(t).bad
function show(text) {
  clearTimeout(timer)
  notice.textContent = text
  timer = setTimeout(() => {
    notice.textContent = ''
  }, 4400)
}
function error(e) {
  const text = words(e.code || 'unavailable')
  if (sheet.open) sheet.querySelector('.error').textContent = text
  else show(text)
}
function syncURL() {
  const url = new URL(location.href)
  url.searchParams.set('lang', lang ? 'en' : 'sk')
  url.searchParams.set('view', view.mode)
  if (view.mode === 'crew') url.searchParams.set('team', view.team)
  if (link.local) url.searchParams.set('book', link.key)
  try {
    history.replaceState(null, '', url)
  } catch {}
}
function status(connected, code) {
  if (!context) return
  document.body.classList.toggle('offline', !connected)
  fault.innerHTML = connected
    ? ''
    : `<div>${icon('alert')}<span>${esc(words(code))}</span>${
        code === 'expired'
          ? btn('reset', t('Nová ukážka', 'New demo'), 'key')
          : btn('retry', t('Obnoviť', 'Reconnect'), 'key')
      }</div>`
}
// Rerender only after a revision or a local navigation. Counter ticks must
// never steal focus from the operator or replace an in-progress edit.
const identity = (el) =>
  el?.dataset?.do ? [el.dataset.do, el.dataset.value, el.dataset.step, el.dataset.for].join('|') : ''
function snapshot() {
  const now = link.now()
  return { ...forecast(context.s, now), now }
}
function render(retain = true) {
  if (!link.latest) return
  const activeEl = document.activeElement
  const focus = retain && !sheet.open ? identity(activeEl) : ''
  const wasTake = retain && activeEl?.id === 'take'
  context = ui(lib, link.latest, lang)
  Object.assign(view, {
    key: link.key,
    local: link.local,
    memory: link.memory,
    limit: link.info.limit,
    ownLimit: link.info.ownLimit
  })
  link.display = view.mode
  document.documentElement.lang = lang ? 'en' : 'sk'
  document.querySelector('.skip').textContent = t('Preskočiť na obsah', 'Skip to content')
  document.body.dataset.view = view.mode
  document.body.dataset.storage = link.local ? 'local' : 'sample'
  document.body.dataset.state = context.s.mode
  document.body.dataset.revision = context.s.version
  document.title = `Réžia · ${tabs(t)[view.mode]}`
  $('bar').innerHTML = bar(context, view)
  const f = snapshot()
  if (view.mode === 'crew') main.innerHTML = crew(context, f, view)
  else if (view.mode === 'plan') main.innerHTML = plan(context, f)
  else if (view.mode === 'log') main.innerHTML = journal(context, view)
  else main.innerHTML = desk(context, f, view)
  $('bottom').innerHTML = bottom(context, view)
  status(link.connected, link.error)
  if (focus) {
    const replacement = Array.from(document.querySelectorAll('button[data-do]')).find(
      (el) => identity(el) === focus && !el.disabled
    )
    if (replacement) replacement.focus({ preventScroll: true })
    else main.focus({ preventScroll: true })
  }
  if (wasTake) $('take')?.focus({ preventScroll: true })
  document.body.dataset.ready = 'true'
  syncURL()
}
function changed(state) {
  const prev = context?.s
  if (sheet.open && popup && popup.revision !== state.version && !link.pending) {
    sheet.querySelector('.error').textContent = words('stale')
  }
  render()
  if (prev && (prev.mode !== state.mode || prev.at !== state.at)) {
    const activeCue = active(state) ? label(lib, state.cues[state.at], lang) : ''
    $('announcer').textContent = statusLabel(t, state.mode) + ' ' + activeCue
  } else if (prev?.tip?.ticket !== state.tip?.ticket && state.tip) {
    $('announcer').textContent = t('Nový pokyn', 'New message')
  } else if (prev?.arm?.ticket !== state.arm?.ticket && state.arm) {
    $('announcer').textContent = t('Pripraviť', 'Standby') + ' ' + label(lib, next(state), lang)
  }
}
function refresh() {
  if (!context || !link.latest || document.hidden || view.mode === 'log') return
  const tickAt = Math.floor(link.now() / 200)
  if (updateAt === tickAt) return
  updateAt = tickAt
  tick(main, context, snapshot())
}
function close() {
  if (sheet.open) sheet.close()
  sheet.replaceChildren()
  popup = null
}
function modal(markup, f, extra) {
  sheet.innerHTML = markup
  popup = { revision: context.s.version, context, f, extra }
  const form = sheet.querySelector('form')
  refreshForm(form, context, f)
  if (!sheet.open) sheet.showModal()
  else
    (
      form.querySelector('[autofocus]') || form.querySelector('input:not([type=hidden]),select,button')
    )?.focus()
  form.querySelector('.sheet-body').scrollTop = 0
}
function switchTo(mode) {
  if (!Object.hasOwn(tabs(t), mode)) return
  view.mode = mode
  view.take = 0
  view.page = 0
  notice.textContent = ''
  close()
  render(false)
  window.scrollTo({ top: 0, behavior: 'instant' })
  main.focus({ preventScroll: true })
}
async function send(action, expect = context.s.version) {
  const oldVersion = context.s.version
  try {
    await link.act(action, expect)
    if (sheet.open) close()
    if (action.op === 'repeat') switchTo('desk')
    const notices = {
      edit: t('Vstup uložený', 'Cue saved'),
      config: t('Začiatok uložený', 'Start saved'),
      recover: t('Časy skrátené', 'Cuts applied'),
      restore: t('Trvanie obnovené', 'Time restored')
    }
    if (notices[action.op]) show(notices[action.op])
    else notice.textContent = ''
  } catch (e) {
    if (e.code === 'stale' && sheet.open && oldVersion !== context.s.version) close()
    throw e
  }
}
async function go(f) {
  const s = context.s
  const up = next(s)
  if (s.mode === 'hold' || s.mode === 'done' || (!up && !active(s))) return
  if (up && !s.arm) return send({ op: 'arm', id: up.id })
  const warn = goWarnings(s, f.now)
  if (!up || warn.missing || warn.early) return modal(confirmation(context, f, 'go'), f)
  return send({ op: 'go', id: up.id, force: false })
}
function openLocal(key) {
  if (!link.local || !/^(sample|[a-f0-9]{24})$/.test(key)) return
  const url = new URL(location.href)
  url.searchParams.set('book', key)
  url.searchParams.set('view', 'desk')
  location.assign(url)
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'rezia-' + name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 20000)
  close()
}
function paper(kind, f) {
  $('paper').innerHTML = printOut(context, f, kind, view.take)
  document.body.classList.add('printing')
}
function print(kind, f) {
  paper(kind, f)
  try {
    window.print()
  } finally {
    document.body.classList.remove('printing')
  }
}
window.addEventListener('beforeprint', () => {
  if (context && !document.body.classList.contains('printing'))
    paper(view.mode === 'log' ? 'report' : 'plan', snapshot())
})
window.addEventListener('afterprint', () => document.body.classList.remove('printing'))
async function click(el) {
  const { do: op, value, step } = el.dataset
  if (op === 'reload') return location.reload()
  if (op === 'sample') {
    const url = new URL(location.href)
    url.searchParams.set('book', 'sample')
    return location.assign(url)
  }
  if (!context) return
  const s = context.s
  const q = s.cues.find((x) => x.id === Number(value))
  const f = snapshot()
  const revision = popup?.revision ?? s.version
  switch (op) {
    case 'close':
      return close()
    case 'retry':
      return link.refresh()
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        throw new Fault('screen')
      }
      return
    case 'language':
      lang = lang ? 0 : 1
      render()
      return
    case 'view':
      return switchTo(value)
    case 'team':
      view.team = Number(value)
      render()
      return
    case 'page':
      view.page = Number(value)
      render()
      return
    case 'monitor': {
      if (!link.local) throw new Fault('role')
      const url = new URL(location.href)
      url.searchParams.set('view', 'crew')
      url.searchParams.set('team', view.team)
      window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    case 'info':
    case 'config':
    case 'recover':
    case 'tip':
    case 'export':
      return modal(openForm(op, context, f, view), f)
    case 'books':
      return modal(library(context, await link.books(), view), f)
    case 'open-book':
      return openLocal(value)
    case 'new-book':
      return modal(openForm('create', context, f, view), f)
    case 'inspect':
      return modal(inspector(context, q.id), f)
    case 'new-cue':
      return modal(inspector(context, 0), f)
    case 'print-plan':
      return print('plan', f)
    case 'print-report':
      return print('report', f)
    case 'csv':
      return download('rundown.csv', rundownCSV(lib, s, f, lang), 'text/csv')
    case 'report':
      return download('takes.csv', reportCSV(lib, s, lang), 'text/csv')
    case 'json':
      return download('plan.json', planFile(lib, s, lang), 'application/json')
    case 'arm':
      return send({ op, id: next(s).id })
    case 'go':
      return go(f)
    case 'disarm':
    case 'clear':
      return send({ op })
    case 'adjust':
      return send({ op, delta: Number(value) })
    case 'pause':
      if (active(s)) return send({ op: s.mode === 'hold' ? 'resume' : 'hold' })
      return
    case 'skip':
      return send({ op, id: q.id, skip: !q.skip }, revision)
    case 'restore':
      return send({ op, id: q.id }, revision)
    case 'move':
      return send({ op, id: q.id, step: Number(step) })
    case 'ack': {
      const type = el.dataset.for
      if (!s[type]) return
      return send({ op, for: type, ticket: s[type].ticket, team: Number(value) })
    }
    case 'reset':
    case 'repeat':
      return modal(confirmation(context, f, op), f)
  }
}
async function submit(form) {
  const op = form.dataset.form
  const { context: c, f, revision, extra } = popup
  if (op === 'reset') {
    close()
    await link.reset()
    return switchTo('desk')
  }
  if (op === 'import') return openLocal(await link.create(extra))
  if (op === 'create') return openLocal(await link.create(command(form, c, f)))
  if (context.s.version !== revision) {
    close()
    throw new Fault('stale')
  }
  await send(command(form, c, f), revision)
}
async function run(action) {
  if (busy) return
  busy = true
  document.body.dataset.busy = 'true'
  try {
    await action()
  } catch (e) {
    error(e)
  } finally {
    document.body.dataset.busy = 'false'
    busy = false
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-do]')
  if (button && !button.disabled) run(() => click(button))
})
sheet.addEventListener('submit', (e) => {
  e.preventDefault()
  run(() => submit(e.target))
})
sheet.addEventListener('cancel', (e) => {
  e.preventDefault()
  if (!busy) close()
})
sheet.addEventListener('input', (e) => {
  const form = e.target.form
  if (!form || !popup) return
  if (e.target.type === 'file') return
  refreshForm(form, popup.context, popup.f, e.target.name)
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'take') {
    view.take = Number(e.target.value)
    view.page = 0
    render()
  }
  if (e.target.id === 'import' && link.local && e.target.files?.length) {
    const file = e.target.files[0]
    e.target.value = ''
    run(async () => {
      try {
        if (file.size > MAX_PLAN) throw new Error()
        const data = importPlan(lib, await file.text())
        const f = snapshot()
        modal(confirmation(context, f, 'import', data), f, data)
      } catch {
        throw new Fault('file')
      }
    })
  }
})
document.addEventListener('keydown', (e) => {
  if (
    !context ||
    sheet.open ||
    e.altKey ||
    e.metaKey ||
    e.isComposing ||
    e.target.matches('input,textarea,select,[contenteditable=true]')
  )
    return
  let action
  if (view.mode === 'desk' && e.shiftKey && !e.ctrlKey && e.key === 'Enter') action = () => go(snapshot())
  if (view.mode === 'desk' && e.ctrlKey && !e.shiftKey && e.code === 'Space' && active(context.s))
    action = () => send({ op: context.s.mode === 'hold' ? 'resume' : 'hold' })
  if (view.mode === 'crew' && e.ctrlKey && !e.shiftKey && e.key === 'Enter') {
    const button = main.querySelector('[data-do="ack"][data-for="arm"]:enabled')
    if (button) action = () => click(button)
  }
  if (action) {
    e.preventDefault()
    if (!e.repeat) run(action)
  }
})
document.addEventListener('fullscreenchange', () => {
  if (context) $('bar').innerHTML = bar(context, view)
})
document.addEventListener('visibilitychange', refresh)
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) link?.stop()
})

async function boot() {
  document.documentElement.lang = lang ? 'en' : 'sk'
  try {
    lib = await (
      await fetch('./score.json', { credentials: 'omit', signal: AbortSignal.timeout(8500) })
    ).json()
    link = new Link({ change: changed, status })
    await link.start()
    setInterval(refresh, 200)
  } catch (e) {
    link?.stop()
    main.innerHTML = `<div class="boot">${logo()}<h1>${t('Pult nie je dostupný', 'Desk unavailable')}</h1>
     <p>${esc(words(e.code || 'unavailable'))}</p>${btn('reload', t('Skúsiť znova', 'Try again'), 'solid')}
     ${link?.local ? btn('sample', t('Otvoriť ukážku', 'Open sample'), 'key') : ''}</div>`
  }
}
boot()

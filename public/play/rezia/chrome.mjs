import { pad, delta, label, title, house, columns, wall } from './notation.mjs'

export const esc = (x) =>
  String(x ?? '').replace(
    /[<>"'&]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' })[c]
  )
const strokes = {
  desk: 'M3 5h18v14H3z M6 9h6m-6 3h6m-6 3h2m7-5v5l4-2.5z',
  plan: 'M5 6h1m3 0h11M5 12h1m3 0h11M5 18h1m3 0h11',
  crew: 'M7 17h10M4 4h16v13H4zM12 17v3m-4 0h8M7 8h10m-7 4h4',
  log: 'M4 20V4m0 16h16M8 16v-4m5 4V8m5 8V5',
  play: 'M7 4l12 8-12 8z',
  end: 'M5 5h14v14H5z',
  hold: 'M8 5v14m8-14v14',
  step: 'M5 6l10 6-10 6zM19 5v14',
  first: 'M18 6L8 12l10 6zM4 5v14',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18m0 4v5l3 2',
  sync: 'M19 6a9 9 0 0 0-15 5M5 18a9 9 0 0 0 15-5M19 2v5h-5M5 22v-5h5',
  arrow: 'M4 12h16m-6-6l6 6-6 6',
  back: 'M20 12H4m6-6l-6 6 6 6',
  chip: 'M12 3l8 9-8 9-8-9zM10 12h4',
  tip: 'M3 4h18v13H10l-5 4v-4H3zM7 9h10m-10 4h6',
  add: 'M4 12h16M12 4v16',
  subtract: 'M4 12h16',
  ok: 'M4 12l5 5L20 6',
  close: 'M5 5l14 14m0-14L5 19',
  book: 'M3 5h7l2 3h9v12H3zM3 11h18',
  save: 'M12 3v12m-5-5l5 5 5-5M4 16v4h16v-4',
  file: 'M12 15V3m-5 5l5-5 5 5M4 16v4h16v-4',
  print: 'M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7zm10-3h1',
  tool: 'M4 7h3m4 0h9M4 17h9m4 0h3M7 5h4v4H7zm6 10h4v4h-4z',
  open: 'M14 4h6v6m0-6L10 14M9 5H4v15h15v-5',
  full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  edit: 'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
  skip: 'M3 6l10 6-10 6zM16 6v12m5-12v12',
  cut: 'M4 4l16 16M5 20l15-15M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  help: 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18m-3 6a3 3 0 0 1 6 0c0 3-3 2-3 5m0 3v.1',
  alert: 'M12 3l10 17H2zM12 9v4m0 3v.1',
  lx: 'M12 7a5 5 0 1 1 0 10 5 5 0 1 1 0-10m0-5v2m0 16v2M2 12h2m16 0h2M4.6 4.6L6 6m12 12 1.4 1.4M4.6 19.4L6 18M18 6l1.4-1.4',
  snd: 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
  vid: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  stg: 'M4 4h16v16H4zm0 0q1 7 6 8-4 2-6 8M20 4q-1 7-6 8 4 2 6 8'
}
export function icon(name) {
  return `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`
}
// All HTML fragments originate in render functions. Escape external text at
// the edge, including attributes, accessible names and imported productions.
export const btn = (action, body, cls = '', attrs = '') =>
  `<button type="button" class="${cls}" data-do="${action}" ${attrs}>${body}</button>`
export const named = (name) => `aria-label="${esc(name)}" title="${esc(name)}"`
export const lock = (x) => (x ? 'disabled' : '')
export const sr = (text) => `<span class="sr">${esc(text)}</span>`
export const statusLabel = (t, mode) =>
  ({
    ready: t('Príprava', 'Ready'),
    live: t('Naživo', 'Live'),
    hold: t('Pauza', 'Hold'),
    done: t('Koniec', 'Ended')
  })[mode]
export const tabs = (t) => ({
  desk: t('Réžia', 'Desk'),
  plan: t('Program', 'Rundown'),
  crew: t('Tím', 'Crew'),
  log: t('Záznam', 'Report')
})
export const bad = (t) => ({
  bad: t('Skontroluj hodnoty vo formulári.', 'Check the fields and try again.'),
  first: t(
    'Prvý vstup začína so štartom, bez pevného bodu.',
    'First cue follows the start. Remove its fixed time.'
  ),
  empty: t('V programe musí zostať aspoň jeden vstup.', 'Keep at least one active cue.'),
  capacity: t(
    'Kapacita je plná. Vyber iný program alebo ulož kópiu.',
    'Capacity reached. Choose another show or save a copy.'
  ),
  minimum: t(
    'Trvanie musí byť aspoň minimálny čas a najviac dve hodiny.',
    'Duration must fit between minimum time and two hours.'
  ),
  changed: t(
    'Príkaz sa už nezhoduje s programom. Skontroluj stav.',
    'Command no longer matches the rundown. Check the desk.'
  ),
  same: t('Tento krok je už hotový.', 'That step is already complete.'),
  confirm: t('Over pripravenosť tímu a čas.', 'Check team readiness and time.'),
  unarmed: t('Najprv daj povel na prípravu.', 'Call standby first.'),
  hold: t('Ukonči pauzu pred ďalším vstupom.', 'Release hold before the next cue.'),
  locked: t('Tento vstup sa už nedá upraviť.', 'This cue is already locked.'),
  text: t('Skráť text a vynechaj neviditeľné znaky.', 'Shorten the text and remove invisible characters.'),
  clock: t(
    'Hodiny sa posunuli dozadu. Pred ďalším povelom skontroluj čas.',
    'Clock moved backwards. Verify it before the next call.'
  ),
  limit: t(
    'Limit zmien je vyčerpaný. Ulož plán a otvor novú skúšku.',
    'Revision limit reached. Export a plan and start a fresh show.'
  ),
  role: t('Pokyn patrí inému oddeleniu.', 'This action belongs to a different role.'),
  full: t('Všetky ukážky sú obsadené. Skús to neskôr.', 'All sample rooms are busy. Try again later.'),
  stale: t(
    'Program sa zmenil v inom okne. Skontroluj novú verziu a potvrď znova.',
    'Another view changed the show. Check it before retrying.'
  ),
  missing: t('Program sa nenašiel. Otvor zoznam programov.', 'Show not found. Open your local library.'),
  unavailable: t(
    'Spojenie vypadlo. Údaje môžu byť neaktuálne. Pred ďalším povelom obnov spojenie.',
    'Connection lost. Data may be stale. Reconnect and verify before sending another cue.'
  ),
  expired: t('Platnosť ukážky vypršala. Začni novú skúšku.', 'This sample expired. Start a fresh rehearsal.'),
  file: t('Vyber platný plán Réžie do 512 kB.', 'Choose a valid Réžia plan up to 512 KB.'),
  screen: t(
    'Celá obrazovka je tu nedostupná. Otvor Réžiu v novom okne.',
    'Fullscreen unavailable here. Open Réžia in a separate window.'
  ),
  time: t('Použi čas ako 19:30:00 alebo 19:30.', 'Use a time like 19:30:00 or 19:30.'),
  offset: t('Posun zadaj od −12:00:00 po +12:00:00.', 'Enter an offset from −12:00:00 to +12:00:00.'),
  duration: t(
    'Použi sekundy alebo tvar minúty:sekundy, od 0:05 do 2:00:00.',
    'Use seconds or minutes:seconds, from 0:05 to 2:00:00.'
  ),
  team: t('Vyber aspoň jedno oddelenie.', 'Choose at least one department.'),
  amount: t('Vyber čas v navrhnutom rozsahu.', 'Enter time within the proposed range.')
})
export function ui(lib, state, language) {
  const t = (sk, en) => (language ? en : sk)
  const qname = (q) => (q ? esc(label(lib, q, language)) : '—')
  const index = (q) => (q ? pad(state.cues.findIndex((x) => x.id === q.id) + 1) : '—')
  const tasks = (q) => columns(lib, q, language).map(esc)
  const codes = (who) =>
    lib.teams
      .filter((x) => x.bit & who)
      .map((x) => x.code)
      .join(' · ')
  const team = (bit) => lib.teams.find((x) => x.bit === bit)
  const instruction = (p) => esc(p.text || lib.tips[p.code - 1]?.[language] || '')
  const name = esc(title(lib, state, language))
  const venue = esc(house(lib, state, language))
  const time = (offset) => wall(state.start, offset)
  return { t, lib, s: state, l: language, qname, index, tasks, codes, team, instruction, name, venue, time }
}
export const drift = (n, t) => (n === 0 ? t('Načas', 'On time') : delta(n))
export const color = (n) => (n > 0 ? 'late' : n < 0 ? 'ahead' : '')
export function logo() {
  return `<span class="brand"><img src="./tally.svg" alt="" width="34" height="30"><span>Réžia</span></span>`
}
export function bar(c, v) {
  const { t, l, venue, name, s } = c
  const options = Object.entries(tabs(t))
    .map(([id, title]) =>
      btn('view', icon(id) + title, 'tab', `data-value="${id}" ${id === v.mode ? 'aria-current="page"' : ''}`)
    )
    .join('')
  return `<div class="top">
  ${logo()}
  ${btn(v.local ? 'books' : 'info', `<span class="top-title"><b>${name}</b><small>${venue ? venue + ' · ' : ''}${t('Skúška', 'Take')} ${pad(s.runs.length)}</small></span>${icon(v.local ? 'down' : 'help')}`, 'pick')}
  <nav aria-label="${t('Pracoviská', 'Workspaces')}">${options}</nav>
  <div class="utilities">
    ${v.local ? btn('info', icon('help'), 'key info', named(t('Návod', 'Guide'))) : ''}
    ${btn('language', l ? 'SK' : 'EN', 'key', named(l ? 'SK · Prepnúť na slovenčinu' : 'EN · Switch to English'))}
    ${btn('full', icon(document.fullscreenElement ? 'shrink' : 'full'), 'key', named(document.fullscreenElement ? t('Opustiť celú obrazovku', 'Leave fullscreen') : t('Celá obrazovka', 'Fullscreen')))}
  </div>
 </div>`
}
export function bottom(c, v) {
  const { t, s } = c
  const own = s.book === 'own'
  const where = v.local
    ? t('V tomto počítači', 'On this computer')
    : v.memory
      ? t('Len do obnovenia stránky', 'Until reload')
      : t('Ukážka na 6 h od zmeny', 'Sample · 6 h from last change')
  return `<div class="base">
   <span><span class="signal" data-status>${where}</span>${own ? '' : ' &nbsp;·&nbsp; ' + t('Vymyslený program', 'Fictional production')}</span>
   <span>${t('Zmeny', 'Revisions')} ${s.version} / ${own ? v.ownLimit : v.limit} &nbsp;·&nbsp; 1.0</span>
   <div>${btn('info', t('Návod a skratky', 'Guide and keys'), 'text-button')}
   ${v.local ? btn('books', t('Programy', 'Library'), 'text-button') : btn('reset', t('Nová ukážka', 'New demo'), 'text-button')}</div>
 </div>`
}
export function stamp(t, key) {
  const names = {
    late: t('Mešká', 'Late'),
    skip: t('Vynechaný', 'Omitted'),
    live: t('Naživo', 'Live'),
    hold: t('Pauza', 'Hold'),
    arm: t('Príprava', 'Standby'),
    past: t('Hotovo', 'Played'),
    fixed: t('Pevný', 'Fixed')
  }
  return `<span class="stamp ${key}">${names[key]}</span>`
}
export function showStatus(c, v) {
  const { s, t } = c
  const reason = s.book === 'sample' ? t('Ukážka', 'Sample') : t('Môj program', 'My show')
  return `<span class="skin-label">${reason} &nbsp;/&nbsp; ${v.local ? t('V počítači', 'On device') : t('Na webe', 'Online')}</span>`
}

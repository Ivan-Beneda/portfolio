import { fromKind, editable, next, current, goWarnings, cuts, Fault } from './rundown.mjs'
import { span, timeOfDay, wall, pad, duration, delta } from './notation.mjs'
import { esc, icon, btn, lock, named, sr, bad, statusLabel } from './chrome.mjs'

const option = (current, value, text) =>
  `<option value="${value}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`
const field = (key, label, value, attrs = '', hint = '') =>
  `<label>${label}<input name="${key}" value="${esc(value)}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</label>`
const radio = (text, description, field, value, checked) =>
  `<label class="choice"><input type="radio" name="${field}" value="${value}" ${checked ? 'checked' : ''}><span><b>${text}</b><small>${description}</small></span></label>`
function teams(c, who) {
  const { t, lib, l } = c
  return `<fieldset class="assign"><legend>${t('Oddelenia', 'Departments')}</legend>
   <div>${lib.teams.map((x) => `<label><input type="checkbox" name="team" value="${x.bit}" ${x.bit & who ? 'checked' : ''}><span>${x.label[l]}</span></label>`).join('')}</div>
 </fieldset>`
}
function panel(c, kind, title, body, commit = '', opts = {}) {
  const { t } = c
  const cancel = t('Zavrieť', 'Close')
  return `<form class="sheet-inner" data-form="${kind}" autocomplete="off">
   <div class="sheet-title"><h2 id="heading">${title}</h2>${btn('close', icon('close'), 'key', named(cancel))}</div>
   <div class="sheet-body">${body}</div>
   <div class="error" role="alert"></div>
   <div class="sheet-end">
     ${opts.tools || ''}
     ${btn('close', commit ? t('Späť', 'Back') : cancel, 'key', opts.cancelFirst ? 'autofocus' : '')}
     ${commit ? `<button type="submit" class="${opts.danger ? 'caution' : 'solid'}">${commit}</button>` : ''}
   </div>
 </form>`
}
export function inspector(c, id) {
  const { s, t, lib, l, index, qname, tasks } = c
  const own = s.book === 'own'
  const q = id ? s.cues.find((x) => x.id === id) : fromKind(lib, 13, 0)
  const i = id ? s.cues.indexOf(q) : s.cues.length
  const header = id ? `${t('Vstup', 'Cue')} ${index(q)} · ID ${pad(id)}` : t('Nový vstup', 'New cue')
  if (id && !editable(s, q))
    return panel(
      c,
      'details',
      header,
      `<h3>${qname(q)}</h3>
   <p>${t('Začatý alebo odohraný vstup sa už nedá upraviť.', 'This cue is already on stage or past. Its settings are locked.')}</p>
   <dl class="briefs">${tasks(q)
     .map((text, j) => (text ? `<dt>${lib.teams[j].code}</dt><dd>${text}</dd>` : ''))
     .join('')}</dl>`
    )
  const template = lib.templates[q.kind - 1]
  const length = t('Trvanie', 'Length')
  const min = t('Minimum', 'Minimum')
  const attrs = 'required maxlength="8" placeholder="02:30"'
  const tools = !id
    ? ''
    : btn(
        'skip',
        icon(q.skip ? 'sync' : 'skip') + (q.skip ? t('Zaradiť', 'Include') : t('Vynechať', 'Omit')),
        'key',
        `data-value="${id}"`
      ) +
      (q.cut
        ? btn(
            'restore',
            icon('sync') + delta(q.cut),
            'key',
            `data-value="${id}" ${named(delta(q.cut) + ' · ' + t('Vrátiť celý čas', 'Restore full duration'))}`
          )
        : '')
  const title = own
    ? field(
        'title',
        t('Vlastný názov', 'Custom title'),
        q.title,
        `maxlength="84" placeholder="${esc(template.label[l])}"`
      )
    : ''
  const choices = lib.templates.map((x) => option(q.kind, x.id, x.label[l])).join('')
  const body = `<input type="hidden" name="id" value="${q.id}">
    <label>${t('Predloha', 'Cue template')}<select name="kind">${choices}</select></label>
    ${title}
    <div class="duo">${field('seconds', length, duration(q.seconds), attrs)}${field('min', min, duration(q.min), attrs)}</div>
    <p class="note">${t('Minúty:sekundy alebo h:mm:ss. Zmena predlohy načíta jej časy a oddelenia.', 'Minutes:seconds or h:mm:ss. Selecting another template loads its timing and departments.')}</p>
    ${q.cut ? `<p class="warning">${t('Uložením sa zruší skrátenie', 'Saving removes a cut of')} ${duration(q.cut)}.</p>` : ''}
    ${
      i
        ? `<label class="check"><input type="checkbox" name="pinned" ${q.mark >= 0 ? 'checked' : ''}>${t('Pevný štart', 'Fixed start')}</label>
      ${field('mark', t('Čas od začiatku programu', 'Time from start of show'), duration(q.mark >= 0 ? q.mark : 0, true), `maxlength="8" ${q.mark < 0 ? 'disabled' : 'required'}`)}
      <p class="note" data-mark></p>`
        : ''
    }
    ${teams(c, q.who)}
    <div class="brief-list">
    ${lib.teams
      .map(
        (team, j) => `<div data-job="${team.bit}" ${team.bit & q.who ? '' : 'hidden'}>
       ${
         own
           ? field(
               'task' + j,
               team.label[l],
               q.brief[j],
               `maxlength="150" placeholder="${esc(template.tasks[j][l])}"`
             )
           : `<b>${team.code}</b><span>${esc(template.tasks[j][l])}</span>`
       }
    </div>`
      )
      .join('')}
    </div>
    ${own ? `<p class="note">${t('Prázdne polia preberú text predlohy.', 'Empty fields use the template copy.')}</p>` : ''}`
  return panel(c, 'edit', header, body, id ? t('Uložiť', 'Save cue') : t('Pridať na koniec', 'Append'), {
    tools
  })
}
function setup(c, create) {
  const { s, t } = c
  const own = create || s.book === 'own'
  const start = wall(s.start, 0)
  const fields = own
    ? field('title', t('Názov programu', 'Show title'), create ? '' : s.title, 'maxlength="66" required') +
      field('venue', t('Miesto', 'Venue'), create ? '' : s.venue, 'maxlength="54"')
    : ''
  const base = t('Skutočný posun pri štarte', 'Starting offset')
  const note = t(
    'Napríklad +01:30 pre meškanie 90 sekúnd, −00:30 pre predstih 30 sekúnd.',
    'For example, +01:30 is 90 seconds late, −00:30 is 30 seconds early.'
  )
  const body = `${fields}<div class="duo">
    ${field('start', t('Plánovaný štart', 'Planned start'), start, 'required maxlength="8"')}
    ${field('offset', base, create ? '00:00' : delta(s.offset), 'required maxlength="9"')}
    </div><p class="note">${note}</p>
    ${
      create
        ? `<fieldset><legend>${t('Obsah', 'Contents')}</legend>
      ${radio(t('Prázdny program', 'Empty show'), t('Vlastné vstupy od nuly', 'Create your own cues from scratch'), 'initial', 'blank', true)}
      ${radio(t('Kópia otvoreného programu', 'Copy current show'), t('Predlohy, časy a úlohy bez záznamov skúšok', 'Templates, timing and jobs without rehearsal logs'), 'initial', 'copy', false)}
    </fieldset>`
        : `<p>${t('Pevné časy sa posunú so začiatkom programu. Zmena zruší povel na prípravu.', 'Fixed marks move with the planned start. A change cancels standby.')}</p>`
    }`
  return panel(
    c,
    create ? 'create' : 'config',
    create ? t('Nový program', 'New show') : t('Čas štartu', 'Start time'),
    body,
    create ? t('Vytvoriť', 'Create show') : t('Uložiť', 'Save')
  )
}
export function library(c, list, v) {
  const { t, lib, l } = c
  const body = `<div class="actions">
    ${btn('new-book', icon('add') + t('Nový program', 'New show'), 'solid')}
    <label class="key file">${icon('file')} ${t('Načítať plán', 'Import plan')}<input type="file" id="import" accept=".json,application/json"></label>
   </div><p>${t('Každý plán sa načíta ako nový program v tomto počítači. Žiadny existujúci program sa neprepíše.', 'Plans open as new shows on this computer. Existing shows remain intact.')}</p>
   <ul class="library-list">${list
     .map((book) => {
       const sample = book.scope === 'sample'
       const name = sample ? lib.title[l] : book.title
       const venue = sample ? lib.venue[l] : book.venue
       return `<li>${btn(
         'open-book',
         `<span><b>${esc(name)}</b> <small>${esc(venue)} · ${book.count} ${t('vst.', 'cues')} · ${statusLabel(t, book.mode)} ${sample ? ' · ' + t('Ukážka', 'Sample') : ''}</small></span>
         ${icon(book.scope === v.key ? 'ok' : 'arrow')}`,
         'library-row',
         `data-value="${book.scope}" ${lock(v.key === book.scope)}`
       )}</li>`
     })
     .join('')}</ul>`
  return panel(c, 'library', t('Moje programy', 'My shows'), body)
}
export function confirmation(c, f, kind, action = null) {
  const { t, s, time, qname, index, codes } = c
  if (kind === 'go') {
    const up = next(s),
      cue = current(s)
    const { missing, early } = goWarnings(s, f.now)
    const body = `<div class="call-name">${up ? t('Spustiť', 'Start') + ' ' + index(up) + ' · ' + qname(up) : qname(cue)}</div>
    ${missing ? `<p class="warning">${t('Bez potvrdenia', 'Not ready')} · ${codes(missing)}</p>` : ''}
    ${early ? `<p class="warning">${t('Do pevného štartu', 'Until fixed start')} (${time(up.mark)}) · ${duration(early)}</p>` : ''}
    ${!up ? `<p>${t('Uzavrie sa posledný vstup aj záznam skúšky.', 'This closes the final cue and the take report.')}</p>` : ''}
    <p>${t('Táto zmena zostane v zázname.', 'This action stays in the cue log.')}</p>`
    return panel(
      c,
      'go',
      up ? t('Spustiť s výnimkou?', 'Override and go?') : t('Ukončiť skúšku?', 'Finish this take?'),
      body,
      up ? t('Spustiť aj tak', 'Go anyway') : t('Ukončiť', 'Finish'),
      { danger: true, cancelFirst: true }
    )
  }
  if (kind === 'reset')
    return panel(
      c,
      kind,
      t('Začať novú ukážku?', 'Start a fresh sample?'),
      `<p>${t('Táto karta otvorí nový ukážkový program. K aktuálnej skúške sa už z tejto karty nevrátiš. Exportuj si ju vopred.', 'This tab will open a fresh sample. You will lose access to the current take from this tab. Export it first if needed.')}</p>`,
      t('Nová ukážka', 'New demo'),
      { cancelFirst: true }
    )
  if (kind === 'import')
    return panel(
      c,
      kind,
      t('Pridať ako nový program?', 'Add as a new show?'),
      `<h3>${esc(action.title)}</h3><p>${esc(action.venue)}</p><p>${action.cues.length} ${t('vstupov', 'cues')} · ${wall(action.start, 0)}</p>`,
      t('Načítať', 'Import')
    )
  if (kind === 'repeat')
    return panel(
      c,
      kind,
      t('Ďalšia skúška', 'Next take'),
      `<p>${t('Záznam ostane uložený. Časy sa vrátia na pôvodné dĺžky, vynechané vstupy zostanú vynechané.', 'The report is saved. Cuts and timer adjustments reset. Omitted cues stay out.')}</p>`,
      t('Späť na začiatok', 'Back to first cue')
    )
  throw new Fault()
}
function tip(c) {
  const { t, s, lib, l } = c
  const own = s.book === 'own'
  const p = s.tip
  const selected = p?.code ?? 1
  const who = p?.who ?? current(s)?.who ?? next(s)?.who ?? 15
  const body = `<label>${t('Pokyn', 'Message')}<select name="code">
    ${lib.tips.map((x, i) => option(selected, i + 1, x[l])).join('')}
    ${own ? option(selected, 0, t('Vlastný text', 'Custom message')) : ''}
   </select></label>
   ${own ? `<div id="custom" ${selected ? 'hidden' : ''}>${field('text', t('Text pokynu', 'Custom message'), p?.text || '', 'maxlength="100"')}</div>` : ''}
   ${teams(c, who)}
   <p>${t('Zobrazí sa na monitoroch zvolených oddelení do ďalšieho povelu GO.', 'Shows on selected department displays until the next GO.')}</p>
   ${p ? `<p class="warning">${t('Nový pokyn nahradí aktuálny aj jeho potvrdenia.', 'The new message replaces the current one and its confirmations.')}</p>` : ''}`
  return panel(c, 'tip', t('Pokyn pre tím', 'Crew message'), body, t('Zobraziť', 'Show message'))
}
function changes(c, f, n) {
  const { t, qname, s } = c
  const list = cuts(f, n)
  return `<div class="adjustment">${list
    .map(
      ({ id, before, cut }) => `<div>
    <b>${qname(s.cues.find((q) => q.id === id))}</b><span>${duration(before)} → ${duration(before - cut)}</span>
   </div>`
    )
    .join('')}</div>
   <p class="${n < f.need ? 'warning' : 'note'}">${t('Meškanie po úprave', 'Remaining delay')} · ${duration(f.need - n)}</p>`
}
function recovery(c, f) {
  const { t, time } = c
  const n = Math.min(f.need, f.can, 86400)
  const body = `<p>${t('Najprv skrátim posledný voľný vstup pred bodom', 'Shorten the last flexible cue before')} ${time(f.targetPlan)}. ${t('Žiadny neklesne pod minimum.', 'Each cue keeps its minimum.')}</p>
    ${field('amount', t('Získať späť', 'Recover'), duration(n), 'required maxlength="8"', t('Najviac', 'Up to') + ' ' + duration(n))}
    <div id="changes">${changes(c, f, n)}</div>`
  return panel(c, 'recover', t('Návrh skrátenia', 'Proposed cuts'), body, t('Použiť úpravu', 'Apply cuts'))
}
function guide(c, v) {
  const { t } = c
  const body = `<h3>${t('Prvý povel', 'Your first cue')}</h3>
   <ol>
     <li>${t('Skontroluj program. Prvý povel GO spustí časomieru od plánovaného štartu s posunom.', 'Check the rundown. The first GO starts the show clock at the planned time plus offset.')}</li>
     <li>${t('Zvoľ Pripraviť. Rozsvietené oddelenia potvrdia svoju pripravenosť v časti Tím alebo na pulte.', 'Call standby. Each requested department confirms in Crew or via its lamp on the desk.')}</li>
     <li>${t('GO spustí vstup a uzavrie predošlý. Bez potvrdení alebo pred pevným časom vyžaduje výnimku.', 'GO starts the cue and closes the previous one. Missing confirmations and early starts need an override.')}</li>
     <li>${t('Pauza zastaví odpočet vstupu. Čas programu plynie ďalej. Po vypršaní odpočtu riadiš prechod ty.', 'Hold freezes the cue timer while the show clock continues. You still call the next GO after overtime.')}</li>
   </ol>
   <h3>${t('Skratky', 'Keyboard')}</h3>
   <dl class="briefs">
    <dt>Shift + Enter</dt><dd>${t('Pripraviť alebo GO na pulte', 'Standby or GO on the desk')}</dd>
    <dt>Ctrl + Space</dt><dd>${t('Pauza alebo pokračovanie', 'Hold or resume')}</dd>
    <dt>Ctrl + Enter</dt><dd>${t('Potvrdiť prípravu v časti Tím', 'Acknowledge standby in Crew')}</dd>
    <dt>Esc</dt><dd>${t('Zavrieť okno', 'Close dialog')}</dd>
   </dl>
   <p>${
     v.local
       ? t(
           'Miestne programy sú uložené v SQLite v tomto počítači. Druhý monitor otvorí okno na tom istom počítači. Na prenos programu použi export plánu.',
           'Local shows live in SQLite on this computer. The second display opens on the same machine. Export a plan to move the running order.'
         )
       : t(
           'Táto fiktívna skúška je viazaná na kartu prehliadača a zaniká šesť hodín po poslednej zmene. Vlastné programy sú dostupné len vo verzii pre Windows.',
           'This fictional rehearsal belongs to your tab and expires six hours after the last edit. Custom shows are available in the Windows app.'
         )
   }</p>
   <p>${t('Réžia neovláda techniku. Viditeľný čas je orientačný.', 'Réžia does not control hardware. Times are indicative.')}</p>`
  return panel(c, 'info', t('Práca s Réžiou', 'Using Réžia'), body)
}
export function openForm(kind, c, f, v) {
  const { t } = c
  switch (kind) {
    case 'create':
    case 'config':
      return setup(c, kind === 'create')
    case 'recover':
      return recovery(c, f)
    case 'tip':
      return tip(c)
    case 'info':
      return guide(c, v)
    case 'export':
      return panel(
        c,
        'export',
        t('Export programu', 'Export rundown'),
        `
     <p>${t('Plán JSON obsahuje vstupy a úlohy bez živých zmien, povelov a skrátení. Otvoríš ho vo verzii pre Windows.', 'The JSON plan holds cues and tasks without live adjustments, calls or cuts. Open it in the Windows version.')}</p>
     <div class="actions">${btn('json', icon('save') + t('Plán JSON', 'JSON plan'), 'solid')}
     ${btn('csv', icon('save') + t('Tabuľka CSV', 'CSV rundown'), 'key')}</div>`
      )
    default:
      throw new Fault()
  }
}
export function refreshForm(form, c, f, name = '') {
  const e = form.elements
  const { lib, l, t } = c
  const kind = form.dataset.form
  if (kind === 'edit') {
    const template = lib.templates[Number(e.kind.value) - 1]
    if (name === 'kind') {
      e.seconds.value = duration(template.duration)
      e.min.value = duration(template.floor)
      if (e.title) e.title.placeholder = template.label[l]
      for (const box of e.team) box.checked = !!(Number(box.value) & template.who)
    }
    for (const [idx, box] of Array.from(e.team).entries()) {
      const row = form.querySelector(`[data-job="${box.value}"]`)
      row.hidden = !box.checked
      const copy = template.tasks[idx][l]
      if (e['task' + idx]) e['task' + idx].placeholder = copy
      else row.querySelector('span').textContent = copy
    }
    if (e.pinned) {
      e.mark.disabled = !e.pinned.checked
      e.mark.required = e.pinned.checked
      const value = span(e.mark.value)
      form.querySelector('[data-mark]').textContent =
        e.pinned.checked && value !== null ? t('Štart', 'Starts') + ' · ' + c.time(value) : ''
    }
  }
  if (kind === 'tip' && e.text) {
    const custom = e.code.value === '0'
    e.text.required = custom
    form.querySelector('#custom').hidden = !custom
  }
  if (kind === 'recover') {
    const n = span(e.amount.value, { min: 1, max: Math.min(f.need, f.can, 86400) })
    form.querySelector('#changes').innerHTML = n
      ? changes(c, f, n)
      : `<p class="warning">${bad(t).amount}</p>`
  }
}
export function command(form, c, f) {
  const data = new FormData(form)
  const op = form.dataset.form
  const { s } = c
  const own = s.book === 'own'
  const text = (key) => String(data.get(key) || '').trim()
  const num = (key) => Number(text(key))
  const who = () => data.getAll('team').reduce((n, k) => n | Number(k), 0)
  const checked = (value, key, errorCode) => {
    if (value === null || value === false) {
      const input = form.querySelector(`[name="${key}"]`)
      input?.focus()
      throw new Fault(errorCode)
    }
    return value
  }
  switch (op) {
    case 'create':
    case 'config': {
      const start = checked(timeOfDay(text('start')), 'start', 'time')
      const offset = checked(
        span(text('offset'), { min: -43200, max: 43200, signed: true }),
        'offset',
        'offset'
      )
      const names = op === 'create' || own ? { title: text('title'), venue: text('venue') } : {}
      if (op === 'create') {
        const cues =
          text('initial') === 'copy'
            ? s.cues.map(({ kind, who, seconds, min, mark, skip, title, brief }) => ({
                id: 0,
                kind,
                who,
                seconds,
                min,
                mark,
                skip,
                title,
                brief
              }))
            : []
        return { op, ...names, start, offset, cues }
      }
      return { op, ...names, start, offset }
    }
    case 'edit': {
      const seconds = checked(span(text('seconds'), { min: 5, max: 7200 }), 'seconds', 'duration')
      const min = checked(span(text('min'), { min: 5, max: 7200 }), 'min', 'duration')
      checked(min <= seconds, 'min', 'minimum')
      const mark = data.has('pinned') ? checked(span(text('mark')), 'mark', 'duration') : -1
      const names = own ? { title: text('title'), brief: [0, 1, 2, 3].map((i) => text('task' + i)) } : {}
      return {
        op,
        id: num('id'),
        kind: num('kind'),
        seconds,
        min,
        mark,
        who: checked(who() || false, 'team', 'team'),
        ...names
      }
    }
    case 'recover':
      return {
        op,
        target: f.target,
        amount: checked(
          span(text('amount'), { min: 1, max: Math.min(f.need, f.can, 86400) }),
          'amount',
          'amount'
        )
      }
    case 'tip':
      return {
        op,
        who: checked(who() || false, 'team', 'team'),
        code: num('code'),
        ...(num('code') === 0 ? { text: text('text') } : {})
      }
    case 'go':
      return { op, id: next(s)?.id || 0, force: true }
    case 'repeat':
      return { op }
    default:
      throw new Fault()
  }
}

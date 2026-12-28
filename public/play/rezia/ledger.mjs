import { editable } from './rundown.mjs'
import { pad, duration, delta, metrics } from './notation.mjs'
import { icon, btn, lock, named, sr, stamp, color } from './chrome.mjs'
import { ribbon, recover } from './stage.mjs'

const action = (op, text, image, disabled = false) => btn(op, icon(image) + text, 'key', lock(disabled))
const page = 20
const cap = (s) => (s.book === 'own' ? 120 : 28)
function strip(c, f) {
  const { s, t, time } = c
  const pins = f.rows.filter((row) => row.collision && !row.q.skip)
  const pinned = pins.length
    ? `<span class="late">${icon('alert')} ${t('Prekrytia v pláne', 'Overlaps in plan')} ${pins.length}</span>`
    : ''
  return `<div class="summary">
   <span>${t('Štart', 'Start')} <b>${time(0)}</b></span>
   <span>${t('Posun', 'Offset')} <b class="${color(s.offset)}">${delta(s.offset)}</b></span>
   <span>${t('Plánovaný koniec', 'Planned end')} <b>${time(f.planned)}</b></span>
   <span>${t('Odhad', 'Expected')} <b data-end>${time(f.finish)}</b></span>
   ${pinned}
 </div>`
}
export function plan(c, f) {
  const { s, t, qname, index, time, codes } = c
  const total = s.cues.length
  return `<section class="book">
    <div class="toolbar">
      <h1>${t('Program', 'Rundown')} <small>${total}/${cap(s)}</small></h1>
      <div>
        ${action('config', t('Začiatok', 'Start time'), 'tool', s.mode !== 'ready')}
        ${action('export', t('Export', 'Export'), 'save')}
        ${action('print-plan', t('Tlačiť', 'Print'), 'print', !total)}
        ${btn('new-cue', icon('add') + t('Pridať vstup', 'Add cue'), 'solid', lock(s.mode === 'done' || total >= cap(s)))}
      </div>
    </div>
    ${strip(c, f)}
    ${ribbon(c, f)}
    <div class="book-grid">
       <div class="rows">
         <div aria-hidden="true" class="row heading">
          <span>#</span><span>${t('Vstup', 'Cue')}</span><span>${t('Plán', 'Plan')}</span>
          <span>${t('Od / odhad', 'At / est.')}</span>
          <span>${t('Čas', 'Length')}</span>
          <span>${t('Poradie', 'Order')}</span>
         </div>
         ${
           f.rows
             .map((row) => {
               const { q, i, log, isNow, plan, start, collision, late, length } = row
               const can = editable(s, q)
               const mark = log
                 ? 'past'
                 : isNow
                   ? s.mode
                   : q.skip
                     ? 'skip'
                     : s.arm?.id === q.id
                       ? 'arm'
                       : q.mark >= 0
                         ? 'fixed'
                         : ''
               const tools = can
                 ? [-1, 1]
                     .map((n) => {
                       const neighbour = s.cues[i + n]
                       const fixed = (i === 0 || i + n === 0) && (q.mark >= 0 || neighbour?.mark >= 0)
                       const desc =
                         (n < 0 ? t('Vyššie', 'Move up') : t('Nižšie', 'Move down')) + ' · ' + index(q)
                       return btn(
                         'move',
                         icon(n < 0 ? 'up' : 'down'),
                         'order-key',
                         `data-value="${q.id}" data-step="${n}" ${named(desc)} ${lock(!neighbour || i + n <= s.at || fixed)}`
                       )
                     })
                     .join('')
                 : ''
               return `<div class="row cue-row ${q.skip ? 'omitted' : isNow ? 'playing' : ''}" data-row="${q.id}">
              <span class="position">${index(q)}</span>
              <div class="entry">
                ${btn('inspect', qname(q) + icon(can ? 'edit' : 'open'), 'title-button', `data-value="${q.id}"`)}
                <small>${mark ? stamp(t, mark) : ''} ${codes(q.who)}</small>
              </div>
              <span class="plan-time">${sr(t('Plán', 'Planned'))}${q.mark >= 0 ? icon('chip') : ''}${time(plan)}
                ${collision ? `<small class="late">${t('Prekryv', 'Overlap')} ${duration(collision)}</small>` : ''}</span>
              <span class="est-time">${sr(t('Začiatok alebo odhad', 'Actual or estimated'))}
                ${q.skip ? '—' : `<span class="estimated ${late ? 'late' : ''}" data-start="${i}">${time(start)}</span>`}</span>
              <span class="length">${sr(t('Trvanie', 'Duration'))}${duration(log ? log.spent : length)}
                ${q.cut ? `<small class="ahead">${delta(-q.cut)}</small>` : ''}</span>
              <div class="moves">${tools}</div>
            </div>`
             })
             .join('') ||
           `<p class="empty">${t('Pridaj prvý vstup a jeho minimálny čas.', 'Add the first cue and its minimum duration.')}</p>`
         }
       </div>
       <aside>
         ${recover(c, f)}
         <div class="legend">
           <h2>${t('Ako čítať program', 'Reading a plan')}</h2>
           <p>${icon('chip')} ${t('Pevný štart zostáva na mieste. Červený odhad znamená meškanie.', 'Fixed starts stay in place. A red estimate means a late start.')}</p>
           <p>${icon('edit')} ${t('Otvor názov a uprav čas, vynechanie alebo úlohy.', 'Open the cue title to edit timings, omit the cue or check jobs.')}</p>
           <p>${t('Vynechaný vstup si v pláne drží pôvodné miesto. Z odhadu sa jeho čas odpočíta.', 'Omitted cues keep their planned position but take no time in the forecast.')}</p>
           <p>${t('Odohrané riadky ukazujú skutočný začiatok a čistý čas bez prestávok.', 'Played cues show their actual start and time excluding holds.')}</p>
         </div>
       </aside>
    </div>
 </section>`
}
function recorded(c, take) {
  const { t, s, qname } = c
  const run = s.runs[take - 1] ?? []
  const earlier = s.runs[take - 2] ?? []
  if (!run.length)
    return `<p class="empty">${t('Po ukončení prvého vstupu tu uvidíš plánovaný a skutočný čas.', 'Finish the first cue to compare its target and runtime.')}</p>`
  const m = metrics(run, earlier)
  const span = Math.max(1, ...run.flatMap((x) => [x.target, x.spent]))
  const entries = [
    [t('Čistý čas', 'Playing time'), duration(m.played), ''],
    [t('Odchýlka trvania', 'Runtime variance'), delta(m.played - m.budget), color(m.played - m.budget)],
    [t('Prestávky', 'Held'), duration(m.held), ''],
    [t('Neskorý štart', 'Late starts'), m.late + ' / ' + run.length, m.late ? 'late' : '']
  ]
  return `<div class="stats">${entries.map(([key, value, cls]) => `<span>${key}<strong class="${cls}">${value}</strong></span>`).join('')}</div>
    <div class="details">
      <h2>${t('Plán a skutočnosť', 'Target and actual')}</h2>
      <small>${t('Zvislá značka je cieľové trvanie.', 'The vertical mark is the target length.')}</small>
      <div class="actual heading" aria-hidden="true">
        <span>${t('Vstup', 'Cue')}</span><span>${t('Začiatok oproti plánu', 'Start variance')}</span>
        <span>${t('Cieľ', 'Target')}</span><span>${t('Čistý čas', 'Played')}</span><span>${t('Pauza', 'Hold')}</span>
        <span>${t('Oproti minulej', 'vs prior')}</span>
      </div>
      ${run
        .map((x, i) => {
          const drift = x.began - x.planned
          return `<div class="actual">
           <div class="actual-name"><b>${qname(x)}</b>
             <div class="bar-graph" aria-hidden="true">
               <i style="width:${(100 * x.spent) / span}%" class="${color(x.spent - x.target)}"></i>
               <b style="left:${(100 * x.target) / span}%"></b>
             </div>
           </div>
           ${[
             [t('Štart', 'Start'), delta(drift), color(drift)],
             [t('Cieľ', 'Target'), duration(x.target), ''],
             [t('Čas', 'Played'), duration(x.spent), color(x.spent - x.target)],
             [t('Pauza', 'Hold'), duration(x.held), ''],
             [t('Zmena', 'Change'), m.diff[i] === null ? '—' : delta(m.diff[i]), color(m.diff[i])]
           ]
             .map(([label, num, cls]) => `<span class="${cls}"><small>${label}</small>${num}</span>`)
             .join('')}
         </div>`
        })
        .join('')}
    </div>`
}
function eventText(c, e) {
  const { t, codes } = c
  const labels = {
    config: t('Zmenený štart', 'Start updated'),
    edit: t('Úprava vstupu', 'Cue edited'),
    move: t('Zmena poradia', 'Reordered'),
    skip: e.value ? t('Vynechanie', 'Omitted') : t('Vrátenie', 'Included'),
    recover: t('Skrátenie', 'Recovered'),
    restore: t('Vrátenie času', 'Time restored'),
    arm: t('Pripraviť', 'Standby'),
    disarm: t('Príprava zrušená', 'Standby cancelled'),
    ack: e.extra ? t('Pokyn prijatý', 'Message read') : t('Pripravené', 'Standing by'),
    tip: t('Pokyn', 'Message'),
    clear: t('Pokyn zrušený', 'Message cleared'),
    hold: t('Pauza', 'Hold'),
    resume: t('Pokračovať', 'Resume'),
    adjust: t('Zmena času', 'Runtime adjusted'),
    go: 'GO',
    end: t('Koniec', 'End'),
    repeat: t('Nová skúška', 'New take')
  }
  const detail = []
  if (e.id) detail.push('ID ' + pad(e.id))
  if (e.who) detail.push((e.op === 'go' ? t('bez', 'without') + ' ' : '') + codes(e.who))
  if (e.op === 'recover') detail.push(delta(-e.value))
  if (['adjust', 'restore'].includes(e.op)) detail.push(delta(e.value))
  if (e.op === 'go' && e.value) detail.push(t('predčasne', 'early') + ' ' + duration(e.value))
  if (e.op === 'go' && e.force) detail.push(t('výnimka', 'override'))
  if (e.op === 'ack') detail.push('↳ ' + e.value)
  if (e.op === 'tip' && e.value) detail.push(c.instruction({ code: e.value }))
  return `<b>${labels[e.op]}</b><span>${detail.join(' · ')}</span>`
}
export function journal(c, v) {
  const { s, t } = c
  const take = Math.min(v.take || s.runs.length, s.runs.length)
  const events = s.events.filter((e) => e.take === take)
  const last = Math.max(0, Math.ceil(events.length / page) - 1)
  const p = Math.min(last, v.page)
  const listed = events
    .slice()
    .reverse()
    .slice(p * page, p * page + page)
  return `<section class="report">
   <div class="toolbar">
     <h1>${t('Záznam', 'Report')}</h1>
     <div>
       <label class="picker">${t('Skúška', 'Take')} <select id="take">
         ${s.runs.map((r, i) => `<option value="${i + 1}" ${take === i + 1 ? 'selected' : ''}>${pad(i + 1)} · ${r.length} ${t('vst.', 'cues')}</option>`).join('')}
       </select></label>
       ${action('report', t('Všetky CSV', 'All as CSV'), 'save', !s.runs.some((r) => r.length))}
       ${action('print-report', t('Tlačiť', 'Print'), 'print', !s.runs[take - 1].length)}
       ${s.mode === 'done' ? btn('repeat', icon('sync') + t('Ďalšia skúška', 'New take'), 'solid') : ''}
     </div>
   </div>
   <div class="report-grid">
     <div>${recorded(c, take)}</div>
     <section class="journal">
       <h2>${t('Denník zmien', 'Cue log')} <small>${events.length}</small></h2>
       <ol>
         ${listed
           .map(
             (
               e
             ) => `<li><small>${e.version}<br><span>${duration(Math.floor((e.ms - events[0].ms) / 1000))}</span></small>
            <div>${eventText(c, e)}</div></li>`
           )
           .join('')}
       </ol>
       ${
         events.length
           ? `<p>${t('Čas od prvej zmeny skúšky. Číslo ID patrí vstupu aj po zmene poradia.', 'Time since the first change in this take. Cue IDs survive reordering.')}</p>`
           : `<p>${t('Zatiaľ bez zmien.', 'No changes yet.')}</p>`
       }
       ${
         last
           ? `<div class="pages">${btn('page', icon('back'), 'key', `data-value="${p - 1}" ${named(t('Novšie', 'Newer'))} ${lock(!p)}`)}
         <span>${p + 1} / ${last + 1}</span>${btn('page', icon('arrow'), 'key', `data-value="${p + 1}" ${named(t('Staršie', 'Older'))} ${lock(p >= last)}`)}</div>`
           : ''
       }
     </section>
   </div>
 </section>`
}
export function printOut(c, f, kind, selected) {
  const { s, t, name, venue, index, qname, tasks, time, l, lib } = c
  const take = kind === 'plan' ? s.runs.length : Math.min(selected || s.runs.length, s.runs.length)
  const intro = `<h1>${name} · ${kind === 'plan' ? t('Scenár', 'Running order') : t('Záznam', 'Report')}</h1>
    <p>${venue ? venue + ' · ' : ''}${t('Skúška', 'Take')} ${pad(take)} · ${t('Verzia', 'Version')} ${s.version} · Réžia</p>`
  if (kind === 'plan') {
    return (
      intro +
      `<p>${t('Plánovaný štart', 'Planned start')} ${time(0)} · ${t('Posun', 'Offset')} ${delta(s.offset)} · ${t('Odhad konca', 'Expected end')} ${time(f.finish)} · ◆ ${t('Pevný štart', 'Fixed start')}</p>
    <table><thead><tr><th>${t('Plán / odhad', 'Plan / est.')}</th><th>${t('Vstup / čas', 'Cue / length')}</th>
      ${lib.teams.map((x) => `<th>${x.code} · ${x.label[l]}</th>`).join('')}</tr></thead>
    <tbody>${f.rows
      .map(
        ({ q, plan, start, length, log }) => `<tr>
      <td>${q.mark >= 0 ? '◆ ' : ''}${time(plan)}<br>${q.skip ? '—' : time(start)}</td>
      <td><b>${index(q)} ${qname(q)}</b><br>${q.skip ? t('Vynechať', 'Omit') : duration(log?.spent ?? length)}</td>
      ${tasks(q)
        .map((text) => `<td>${q.skip ? '—' : text || '·'}</td>`)
        .join('')}</tr>`
      )
      .join('')}</tbody></table>`
    )
  }
  const data = s.runs[take - 1]
  const m = metrics(data, s.runs[take - 2])
  const fields = l
    ? ['Cue', 'Plan', 'Start', 'Target', 'Played', 'Held', 'vs prior']
    : ['Vstup', 'Plán', 'Štart', 'Cieľ', 'Odohrané', 'Pauza', 'Zmena']
  return (
    intro +
    `<p>${t('Časy od plánovaného štartu.', 'Times relative to planned start.')} ${t('Čistý čas', 'Played')} ${duration(m.played)} · ${t('Prestávky', 'Held')} ${duration(m.held)}</p>
    <table><thead><tr>${fields.map((x) => '<th>' + x + '</th>').join('')}</tr></thead>
     <tbody>${data
       .map(
         (
           x,
           i
         ) => `<tr><td>${qname(x)}</td>${[x.planned, x.began, x.target, x.spent, x.held].map((n) => `<td>${duration(n)}</td>`).join('')}
       <td>${m.diff[i] === null ? '—' : delta(m.diff[i])}</td></tr>`
       )
       .join('')}</tbody></table>`
  )
}

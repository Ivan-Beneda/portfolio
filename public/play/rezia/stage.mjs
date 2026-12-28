import { current, next, budget, active, missing, idOf } from './rundown.mjs'
import { duration, delta, pad } from './notation.mjs'
import { icon, btn, lock, named, sr, stamp, color, statusLabel, showStatus, drift } from './chrome.mjs'

const pin = (c, q) =>
  q.mark < 0 ? '' : `<span class="anchor">${icon('chip')} ${c.t('Pevne', 'Fixed')} ${c.time(q.mark)}</span>`
const tint = (left, mode) =>
  mode === 'hold' ? 'wait' : mode !== 'live' ? '' : left < 0 ? 'over' : left <= 30 ? 'warn' : ''
const longTime = (value) => (value.length > 5 ? 'long' : '')
const counterTitle = (t, mode, left) =>
  mode === 'ready'
    ? t('Dĺžka vstupu', 'First cue length')
    : mode === 'done'
      ? t('Dĺžka skúšky', 'Total runtime')
      : mode === 'hold'
        ? t('Čas zastavený', 'Timer held')
        : left < 0
          ? t('Čas navyše', 'Overtime')
          : t('Zostáva', 'Remaining')
const countdown = (c, f) => {
  const { s } = c
  if (s.mode === 'done') return duration(f.wall - s.offset)
  if (s.mode === 'ready') return next(s) ? duration(budget(s, next(s))) : '--:--'
  return (f.left < 0 ? '+' : '') + duration(Math.abs(f.left))
}
const percent = (s, f) =>
  s.mode === 'done' ? 100 : active(s) ? Math.min(100, Math.max(0, 100 * (1 - f.left / budget(s)))) : 0
function meter(c, f) {
  const { t, s } = c
  return `<div class="meter ${tint(f.left, s.mode)}" data-meter>
    <div><small data-counter-caption>${counterTitle(t, s.mode, f.left)}</small>
      <strong data-counter class="${longTime(countdown(c, f))}" role="timer" aria-live="off">${countdown(c, f)}</strong>
    </div>
    <div class="track" aria-hidden="true"><i style="width:${percent(s, f)}%"></i></div>
  </div>`
}
function line(c, f, v) {
  const { s, time, t } = c
  return `<div class="timebar">
   <span class="flag ${s.mode}"><i></i>${statusLabel(t, s.mode)}</span>
   <span>${t('Čas programu', 'Show clock')} <b data-clock>${time(f.wall)}</b></span>
   <span>${t('Posun štartu', 'Start drift')} <b class="${color(f.drift)}" data-offset>${drift(f.drift, t)}</b></span>
   <span>${t('Odhad konca', 'Expected end')} <b data-end>${time(f.finish)}</b></span>
   ${showStatus(c, v)}
 </div>`
}
// Ticked show reel. The labels and pin markers stay independent from the
// actual lengths. The playhead follows show time, including through a hold.
export function ribbon(c, f) {
  const { t, qname, s, index, time } = c
  if (!s.cues.length) return ''
  const span = Math.max(1, f.finish - f.rows[0].start, ...f.rows.map((row) => row.end - s.offset))
  const extent = Math.max(1, span, f.planned - s.offset)
  const toX = (n) => Math.max(0, Math.min(100, (100 * (n - s.offset)) / extent))
  const pins = f.rows.filter((row) => row.q.mark >= 0 && !row.q.skip)
  const widths = f.rows
    .filter((row) => !row.q.skip)
    .map(({ q, start, end, isNow, log }, i) => {
      const w = Math.min(100 - toX(start), Math.max(0.35, toX(end) - toX(start)))
      const state = isNow ? 'playing' : log ? 'played' : s.arm?.id === q.id ? 'armed' : ''
      return `<i class="piece ${i % 2 ? 'even' : ''} ${state}" style="left:${toX(start)}%;width:${w}%" title="${index(q)} · ${qname(q)} · ${time(start)}">${w >= 4 ? index(q) : ''}</i>`
    })
    .join('')
  return `<div class="ribbon" data-scale="${extent}" data-finish="${f.finish}" data-eta="${f.rows.find((x) => x.i > s.at && !x.q.skip)?.start ?? -1}" role="img" aria-label="${t('Priebeh programu od', 'Timeline from')} ${time(s.offset)} ${t('do', 'to')} ${time(f.finish)}. ${pins.map(({ q }) => time(q.mark) + ' ' + qname(q)).join(' · ')}">
   <span>${widths}
    ${pins.map(({ q }) => `<em style="left:${toX(q.mark)}%"></em>`).join('')}
    <b data-head style="left:${toX(f.wall)}%"></b>
   </span></div>`
}
function transport(c) {
  const { s, t, index, qname } = c
  const up = next(s),
    open = active(s),
    ready = !!s.arm
  if (s.mode === 'done')
    return `<div class="end-row">${btn('view', icon('log') + t('Zobraziť záznam', 'Open report'), 'go', 'data-value="log"')}${btn('repeat', icon('sync') + t('Ďalšia skúška', 'Next take'), 'key')}</div>`
  if (!up && !open)
    return `<div class="end-row">${btn('new-cue', icon('add') + t('Pridať prvý vstup', 'Add the first cue'), 'go')}</div>`
  const primary = up ? 'GO ' + index(up) : t('Koniec', 'End')
  const label = up ? `GO ${index(up)} · ${qname(up)}` : t('Ukončiť skúšku', 'Finish this take')
  return `<div class="transport">
  ${btn(ready ? 'disarm' : 'arm', icon(ready ? 'close' : 'chip') + `<span>${ready ? t('Zrušiť prípravu', 'Cancel standby') : t('Pripraviť', 'Standby') + (up ? ' ' + index(up) : '')}</span>`, 'standby ' + (ready ? 'set' : ''), lock(!up))}
  ${btn('go', icon(up ? 'play' : 'end') + primary, 'go', `aria-label="${label}" aria-keyshortcuts="Shift+Enter" ${lock((up && !ready) || s.mode === 'hold')}`)}
  ${btn('pause', icon(s.mode === 'hold' ? 'play' : 'hold') + `<span>${s.mode === 'hold' ? t('Pokračovať', 'Resume') : t('Pauza', 'Hold')}</span>`, 'pause ' + (s.mode === 'hold' ? 'set' : ''), `aria-keyshortcuts="Control+Space" ${lock(!open)}`)}
 </div>`
}
function stage(c, f) {
  const { s, t, index, qname, time, codes } = c
  const cue = current(s),
    up = next(s)
  const featured = cue || up
  const ended = s.mode === 'done'
  const head = cue
    ? t('Práve beží', 'On stage')
    : ended
      ? t('Odohrané vstupy', 'Cues played')
      : t('Otvárací vstup', 'First cue')
  const hint = cue
    ? `${t('Od', 'From')} ${time(f.rows[s.at].start)}`
    : ended
      ? `${t('Koniec', 'Ended')} ${time(f.wall)}`
      : `${t('Štart', 'Start')} ${time(s.offset)}`
  const extra = cue ? s.added : ''
  return `<section class="stage ${s.mode}">
    <div class="display">
      <div class="now">
        <p class="label">${head} ${featured ? index(featured) : ''}</p>
        <h2>${featured ? qname(featured) : ended ? `${s.runs.at(-1).length} / ${s.cues.length}` : t('Prázdny program', 'Empty show')}</h2>
        <p class="mono">${hint}${featured ? ' &nbsp; / &nbsp; ' + duration(budget(s, featured)) : ''}${extra ? ' (' + delta(extra) + ')' : ''}</p>
        <small class="roster">${featured ? codes(featured.who) : t('Žiadny ďalší vstup', 'No more cues')}</small>
      </div>
      ${meter(c, f)}
    </div>
    ${transport(c)}
    ${
      !ended
        ? `<div class="trim">
      ${[-60, -30, -15, 15, 30, 60].map((n) => btn('adjust', (n > 0 ? '+' : '−') + Math.abs(n), 'trim-btn', `data-value="${n}" ${named((n > 0 ? '+' : '−') + Math.abs(n) + ' ' + t('sekúnd · Upraviť trvanie', 'seconds · Adjust runtime'))} ${lock(!cue || budget(s) + n < cue.min || budget(s) + n > 7200)}`)).join('')}
      <span>${t('sekúnd', 'seconds')}</span>
    </div>`
        : ''
    }
 </section>`
}
function teamLamps(c, packet, focus) {
  const { t, lib } = c
  const up = packet || focus
  if (!up) return ''
  return `<div class="lamps">${lib.teams
    .map((team) => {
      const called = !!(team.bit & up.who),
        yes = called && !!(team.bit & packet?.acks)
      const word = !called
        ? t('Bez úlohy', 'Off cue')
        : yes
          ? t('Pripravené', 'Standing by')
          : packet
            ? t('Potvrdiť', 'Confirm')
            : t('V zostave', 'Assigned')
      return btn(
        'ack',
        `<span class="department">${icon(team.code.toLowerCase())} ${team.code} ${yes ? icon('ok') : ''}</span>
      <small>${word}</small>`,
        'lamp ' + (!called ? 'off' : yes ? 'lit' : packet ? 'waiting' : ''),
        `data-value="${team.bit}" data-for="arm" ${named(team.code + ' ' + word + ' · ' + team.label[c.l])} ${lock(!called || yes || !packet)}`
      )
    })
    .join('')}</div>`
}
function nextCard(c, f) {
  const { s, t, index, qname, time } = c
  const up = next(s)
  if (!up)
    return `<section class="notice-line"><p>${s.mode === 'done' ? t('Skúška je uzavretá. Každý odohraný vstup nájdeš v zázname.', 'Take complete. See the report for each played cue.') : active(s) ? t('Posledný vstup. Ukončenie skúšky vyžaduje potvrdenie.', 'Final cue. Ending the take requires confirmation.') : t('Do programu pridaj vstupy v poradí od prvého po posledný.', 'Add cues to the rundown in order.')}</p></section>`
  const row = f.rows.find((x) => x.q.id === up.id)
  const missingCount = c.lib.teams.filter((x) => x.bit & missing(s.arm)).length
  const need = c.lib.teams.filter((x) => x.bit & up.who).length
  const focus = s.arm
    ? missingCount
      ? t('Čakám na', 'Awaiting') + ' ' + c.codes(missing(s.arm))
      : t('Tím je pripravený', 'Team is ready')
    : t('Povelom Pripraviť vyžiadaš potvrdenia tímu.', 'Call standby to request confirmations.')
  return `<section class="next ${s.arm ? 'armed' : ''}">
    <div class="lead">
      <span class="tag">${icon('step')} ${index(up)}</span>
      <div><small class="label">${s.arm ? t('Príprava', 'Standby') : s.mode === 'ready' ? t('Pred štartom', 'Before the show') : t('Na rade', 'Next up')}</small>
        <h3>${s.mode === 'ready' ? t('Pripravenosť tímu', 'Crew readiness') : qname(up)}</h3></div>
      <div class="when"><strong data-next-start>${time(row.start)}</strong><small>${pin(c, up) || duration(row.length)}</small></div>
    </div>
    ${teamLamps(c, s.arm, up)}
    <div class="reading">
      <p>${s.arm ? `<b>${need - missingCount}/${need}</b> · ` : ''}${focus}</p>
      ${btn('view', t('Monitor tímu', 'Crew view') + icon('arrow'), 'text-button', 'data-value="crew"')}
    </div>
 </section>`
}
function message(c) {
  const { s, t, instruction, codes } = c
  if (s.mode === 'done') return ''
  const p = s.tip
  return `<div class="message ${p ? 'sent' : ''}">
   ${icon('tip')}<div><b>${p ? instruction(p) : t('Pokyn pre tím', 'Crew message')}</b>
   <small>${p ? codes(p.who) + ' · ' + (missing(p) ? t('Čakám na', 'Awaiting') + ' ' + codes(missing(p)) : t('Potvrdené', 'Acknowledged')) : t('Svetlá, zvuk, obraz alebo pódium', 'Lighting, sound, video or stage')}</small></div>
   ${p ? btn('clear', icon('close'), 'key', named(t('Zrušiť pokyn', 'Clear message'))) : ''}
   ${btn('tip', p ? t('Zmeniť', 'Replace') : t('Zadať', 'Write'), 'key')}
 </div>`
}
export function recover(c, f) {
  const { t, qname, s, time } = c
  if (s.mode === 'done') return ''
  const fixed = s.cues.find((q) => q.id === f.target)
  const sum = Math.min(f.need, f.can)
  return `<div class="recovery ${f.need ? 'due' : ''}" data-repair>
    <p class="label">${icon('chip')} ${fixed ? t('Pevný bod', 'Fixed time') : t('Cieľový koniec', 'Target end')} &nbsp; ${time(f.targetPlan)}</p>
    <p><strong>${fixed ? qname(fixed) : t('Koniec programu', 'End of show')}</strong></p>
    <p class="repair-text" data-repair-text>${repairText(c, f)}</p>
    ${btn('recover', icon('cut') + `<span data-repair-button>${t('Získať späť', 'Recover')} ${duration(sum)}</span>`, 'key', lock(!sum))}
 </div>`
}
function repairText({ t }, f) {
  return f.need
    ? t('Chýba ', 'Behind ') + duration(f.need) + ' · ' + t('K dispozícii ', 'Available ') + duration(f.can)
    : t('Odhad je včas. Skrátenie netreba.', 'On schedule. No cuts needed.')
}
function sequence(c, f) {
  const { t, s, index, time, qname } = c
  const from = s.mode === 'done' ? Math.max(0, s.cues.length - 6) : Math.max(0, s.at)
  const rows = f.rows.slice(from, from + 6)
  return `<section class="sequence">
   <div class="section-title"><h2>${t('Poradie', 'Running order')}</h2>
   ${btn('view', t('Program', 'Rundown') + ' ' + pad(s.cues.length) + icon('arrow'), 'text-button', 'data-value="plan"')}</div>
   <ol>${rows
     .map(({ q, start, isNow, log, length, i }) => {
       const state = q.skip ? 'omit' : isNow ? s.mode : log ? 'past' : idOf(next(s)) === q.id ? 'up' : ''
       return `<li class="run-row ${state}">
      ${btn(
        'inspect',
        `<span class="seq-no">${index(q)}</span>
         <span class="seq-copy"><strong>${qname(q)}</strong>
            <small>${q.skip ? stamp(t, 'skip') : isNow ? stamp(t, s.mode) : log ? stamp(t, 'past') : s.arm?.id === q.id ? stamp(t, 'arm') : ''}
            ${q.mark >= 0 ? icon('chip') + sr(t('Pevný bod', 'Fixed start')) : ''}
            ${q.skip ? '' : `<span data-start="${i}">${time(start)}</span>`}</small>
         </span>
         <span class="run-length mono">${q.cut && !log ? '−' + duration(q.cut) + ' · ' : ''}${duration(log?.spent ?? length)}</span>`,
        'run-btn',
        `data-value="${q.id}"`
      )}
    </li>`
     })
     .join('')}</ol>
   ${recover(c, f)}
 </section>`
}
export function desk(c, f, v) {
  const { t } = c
  return `<h1 class="sr">${t('Réžia', 'Show desk')} · ${c.name}</h1>
    ${line(c, f, v)}
    ${ribbon(c, f)}
    <div class="station">
      <div class="controls">
        ${stage(c, f)}
        ${nextCard(c, f)}
        ${message(c)}
      </div>
      ${sequence(c, f)}
    </div>`
}
function tipFor(c, v) {
  const { s, t, instruction } = c
  if (!s.tip || !(s.tip.who & v.team)) return ''
  const done = !!(s.tip.acks & v.team)
  return `<section class="team-tip">
   ${icon('tip')}<strong>${instruction(s.tip)}</strong>
   ${btn('ack', icon('ok') + (done ? t('Potvrdené', 'Confirmed') : t('Potvrdiť pokyn', 'Confirm message')), 'key', `data-value="${v.team}" data-for="tip" ${lock(done)}`)}
 </section>`
}
export function crew(c, f, v) {
  const { s, t, qname, index, team, tasks, lib, l } = c
  const department = team(v.team)
  const up = next(s),
    cue = current(s)
  const idx = lib.teams.indexOf(department)
  const assigned = !!(up?.who & v.team)
  const awake = assigned && !!s.arm
  const ready = !!(s.arm?.acks & v.team)
  const note = (q) =>
    q && q.who & v.team ? tasks(q)[idx] : t('Tento vstup je bez úlohy.', 'No task on this cue.')
  const badge = ready
    ? t('Pripravené', 'Standing by')
    : awake
      ? t('Potvrdiť prípravu', 'Confirm standby')
      : assigned
        ? t('Čakám na povel', 'Awaiting call')
        : t('Bez úlohy', 'Off cue')
  return `<div class="team-surface">
   <div class="switches">
     <h1>${department.label[l]}</h1>
     <div class="team-tabs" role="group" aria-label="${t('Oddelenie', 'Department')}">
     ${lib.teams.map((x) => btn('team', icon(x.code.toLowerCase()) + x.code, 'key', `data-value="${x.bit}" aria-pressed="${x.bit === v.team}" ${named(x.code + ' · ' + x.label[l])}`)).join('')}
     </div>
     ${v.local ? btn('monitor', icon('open') + t('Druhý monitor', 'Second display'), 'key') : ''}
   </div>
   ${line(c, f, v)}
   ${tipFor(c, v)}
   <section class="team-main ${s.mode}">
     <div><p class="label">${cue ? t('Na pódiu', 'On stage') + ' / ' + index(cue) : statusLabel(t, s.mode)}</p>
       <h2>${cue ? qname(cue) : c.name}</h2>
       <p>${cue ? note(cue) : s.mode === 'done' ? t('Skúška ukončená.', 'Take complete.') : t('Prvý vstup sa spustí povelom GO.', 'First cue starts on GO.')}</p>
     </div>
     ${meter(c, f)}
   </section>
   ${
     up
       ? `<section class="team-next ${awake ? 'lit' : ''}">
     <div><small class="label">${awake ? t('Príprava', 'Standby') : t('Na rade', 'Next up')} / ${index(up)}</small>
       <h3>${qname(up)}</h3><p>${note(up)}</p></div>
     ${btn('ack', icon(ready ? 'ok' : 'chip') + badge, 'ack-btn', `data-for="arm" data-value="${v.team}" aria-keyshortcuts="Control+Enter" ${lock(!awake || ready)}`)}
   </section>`
       : ''
   }
   ${ribbon(c, f)}
 </div>`
}

export function tick(root, c, f) {
  const { s, t, time } = c
  const set = (selector, text, style) => {
    const el = root.querySelector(selector)
    if (el && el.textContent !== text) el.textContent = text
    if (el && style !== undefined && el.className !== style) el.className = style
  }
  set('[data-clock]', time(f.wall))
  set('[data-offset]', drift(f.drift, t), color(f.drift))
  set('[data-end]', time(f.finish))
  const meter = root.querySelector('[data-meter]')
  if (meter) {
    set('[data-counter-caption]', counterTitle(t, s.mode, f.left))
    set('[data-counter]', countdown(c, f), longTime(countdown(c, f)))
    meter.className = 'meter ' + tint(f.left, s.mode)
    meter.querySelector('i').style.width = percent(s, f) + '%'
  }
  const reel = root.querySelector('.ribbon')
  if (reel) {
    const eta = f.rows.find((x) => x.i > s.at && !x.q.skip)?.start ?? -1
    if (Number(reel.dataset.finish) !== f.finish || Number(reel.dataset.eta) !== eta)
      reel.outerHTML = ribbon(c, f)
    else
      reel.querySelector('[data-head]').style.left =
        Math.min(100, (100 * (f.wall - s.offset)) / Number(reel.dataset.scale)) + '%'
  }
  const up = next(s)
  if (up) set('[data-next-start]', time(f.rows.find((x) => x.q.id === up.id).start))
  for (const el of root.querySelectorAll('[data-start]')) {
    const row = f.rows[Number(el.dataset.start)]
    el.textContent = time(row.start)
    if (el.classList.contains('estimated')) el.classList.toggle('late', !!row.late)
  }
  const repair = root.querySelector('[data-repair]')
  if (repair) {
    const sum = Math.min(f.need, f.can)
    repair.classList.toggle('due', !!f.need)
    set('[data-repair-text]', repairText(c, f))
    set('[data-repair-button]', t('Získať späť', 'Recover') + ' ' + duration(sum))
    repair.querySelector('button').disabled = !sum
  }
}

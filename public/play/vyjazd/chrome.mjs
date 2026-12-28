import { moveDate } from './dispatch.mjs';
import { t, daystring, dayLimits, viewLabel, button, square, icon } from './ui.mjs';
import { dispatch } from './plan.mjs';
import { jobs, stock, crews, history } from './records.mjs';
import { shift } from './shift.mjs';
export const routes = { plan: dispatch, shift, jobs, crews, stock, history };
function header(ctx) {
  const model = ctx.s.book === 'sample';
  const name = model ? t('Cvičná zmena', 'Practice shift') : t('Vlastná prevádzka', 'Own desk');
  const title = ctx.local
    ? t('Otvoriť knihu a zálohu', 'Books and backups')
    : t('O cvičnej zmene', 'About this sample');
  return `<header class="mast">
   <h1><img alt="" src="./mark.svg" width="36" height="36">Výjazd</h1>
   <nav aria-label="${t('Hlavná ponuka', 'Main menu')}">
    ${Object.keys(routes)
      .map(
        (k) =>
          `<button type="button" data-cmd="view" data-to="${k}"${ctx.view === k ? ' aria-current="page"' : ''}>${icon(k, 18)}<span>${viewLabel(k)}</span></button>`,
      )
      .join('')}
   </nav>
   <div class="mast-end">
    ${button(ctx.local ? 'books' : 'help', name, ctx.local ? 'book' : 'map', `title="${title}"`, 'book-link')}
    ${square('help', t('Sprievodca zmenou', 'Shift guide'), 'help')}
    ${button('lang', t('EN', 'SK'), '', `lang="${t('en', 'sk')}" title="${t('Switch to English', 'Prepnúť na slovenčinu')}" aria-label="${t('EN · Switch to English', 'SK · Prepnúť na slovenčinu')}"`, 'language')}
   </div>
 </header>`;
}
function daybar(ctx) {
  const { date, s } = ctx;
  const simulation = s.book === 'sample';
  const first = simulation ? s.base : '2000-01-01';
  const last = simulation ? moveDate(s.base, ctx.cat.days - 1) : '2099-12-31';
  const count = s.jobs.filter((j) => j.date === date);
  const open = count.filter((j) => j.state !== 'done').length;
  const busy = count.filter((j) => j.state === 'active' || j.state === 'travel').length;
  const done = count.length - open;
  const calendar = t('Vybrať dátum zmeny', 'Choose shift date');
  const detail =
    ctx.view === 'plan'
      ? `<span class="shift-summary">
     <span>${t('Otvorené', 'Open')} <b>${open}</b></span>
     <span>${t('V teréne', 'In field')} <b>${busy}</b></span>
     <span>${t('Hotovo', 'Complete')} <b>${done}</b></span></span>`
      : '';
  const datebar = `<div class="datebar">
    ${square('prev-day', t('Predchádzajúci deň', 'Previous day'), 'left', date <= first ? 'disabled' : '')}
    <label class="date-button" title="${calendar}">
      ${icon('day', 17)}
      <span class="long-date">${daystring(date)}</span>
      <span class="short-date">${daystring(date, true)}</span>
      <input type="date" aria-label="${calendar}" data-change="date" value="${date}" ${dayLimits(ctx)} required>
    </label>
    ${square('next-day', t('Ďalší deň', 'Next day'), 'right', date >= last ? 'disabled' : '')}
    ${date === ctx.firstDay ? '' : button('base-day', simulation ? t('Prvý deň', 'First day') : t('Dnes', 'Today'), '', '', 'text-btn base-day')}
    </div>`;
  return `<div class="daybar">
  ${['stock', 'history'].includes(ctx.view) ? `<h2>${viewLabel(ctx.view)}</h2>` : datebar}
  ${detail}
  <span class="push"></span>
  <div class="day-actions">
    ${
      ctx.view === 'shift'
        ? `<span class="shift-tools">
       ${button('shift-rules', `<span>${t('Pravidlá', 'Rules')}</span>`, 'help', `aria-label="${t('Pravidlá plánovania', 'Planner rules')}"`, 'text-btn')}
       ${button('print-shift', `<span>${t('Listy A4', 'A4 sheets')}</span>`, 'print', `aria-label="${t('Listy A4 pre posádky', 'A4 sheets for crews')}"`, 'text-btn')}
       ${button('shift-csv', '<span>CSV</span>', 'export', `aria-label="${t('Rozpis do CSV', 'Schedule CSV')}"`, 'text-btn')}
    </span>`
        : ''
    }
    ${ctx.sandbox ? '' : square('refresh', t('Obnoviť údaje', 'Refresh data'), 'refresh')}
    ${button('new', `<span>${t('Nový zásah', 'New job')}</span>`, 'add', `aria-label="${t('Nový zásah', 'New job')}"`, 'main create-job')}
  </div>
 </div>`;
}
export function renderPage(ctx) {
  const s = ctx.s;
  const notice = ctx.sandbox
    ? `<p class="offline">${icon('warning', 16)}${t(
        'Dočasná ukážka bez servera. Úpravy ostanú iba do obnovenia stránky.',
        'Temporary sample, server unavailable. Changes last only until reload.',
      )}</p>`
    : '';
  const mode = ctx.local
    ? t('Miestna kniha', 'Local book')
    : ctx.sandbox
      ? t('Bez servera', 'Offline')
      : t('Verejná ukážka', 'Public sample');
  const info =
    s.book === 'sample'
      ? t('Javorov · vymyslené údaje', 'Javorov · fictional data')
      : t('Sieť bez údajov o polohe', 'No location tracking');
  return `${header(ctx)}${notice}<div id="desk" tabindex="-1">
 ${daybar(ctx)}${routes[ctx.view](ctx)}</div>
 <footer class="base">
   <span>${icon('book', 15)} ${mode} <span> / </span> ${info}</span>
   <span>${t('Revízia', 'Revision')} ${s.rev}${s.book === 'sample' ? ' / ' + ctx.limit : ''}</span>
 </footer>`;
}

export function failure() {
  return `<section class="boot error"><img alt="" height="42" width="42" src="./mark.svg"><h1>Výjazd</h1>
 <p>${t('Knihu sa nepodarilo načítať. Skontroluj, či beží server.', 'The book could not be opened. Check the server is running.')}</p>
 ${button('retry', t('Skúsiť znova', 'Try again'), 'refresh', '', 'main')}</section>`;
}

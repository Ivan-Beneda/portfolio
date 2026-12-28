// UI vocabulary shared by the plan, detail sheets and print layouts.
// Only hand-authored markup is trusted. Every label supplied by a book
// goes through esc() before it becomes part of a document.
export let en = false;
export function language(value) {
  en = value;
}
export function t(sk, english) {
  return en ? english : sk;
}
export function local(pair) {
  return pair[en ? 1 : 0];
}
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(s = '') {
  return String(s).replace(/[&<>"']/g, (ch) => entities[ch]);
}
export const label = (o) => esc(local(o.label));
export const z = (n, width = 2) => String(n).padStart(width, '0');
export const number = (n) => z(n, 3);
export const jobId = (n) => 'V–' + number(n);
export const clock = (n) => z(Math.floor(n / 60)) + ':' + z(n % 60);
export const range = (a, b) => clock(a) + '–' + clock(b);
export function duration(minutes) {
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
}
export function money(cents) {
  return new Intl.NumberFormat(t('sk-SK', 'en-IE'), { style: 'currency', currency: 'EUR' }).format(
    cents / 100,
  );
}
export const daystring = (s, short = false) =>
  new Intl.DateTimeFormat(t('sk-SK', 'en-GB'), {
    weekday: short ? 'short' : 'long',
    year: 'numeric',
    month: short ? 'numeric' : 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(s + 'T12:00:00Z'));
export const stamp = (n, short = false) =>
  n
    ? new Intl.DateTimeFormat(t('sk-SK', 'en-GB'), {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        ...(short ? {} : { year: 'numeric', second: '2-digit' }),
      }).format(n * 1000)
    : t('Vzor', 'Seed');
export const find = (rows, id) => rows.find((r) => r.id === Number(id));
export const normal = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
export const place = (ctx, id) => label(find(ctx.s.stops, id));
export const crewName = (ctx, id) =>
  id ? label(find(ctx.s.crews, id)) : t('Bez posádky', 'Unassigned');
export const issue = (ctx, j) => label(find(ctx.cat.issues, j.issue));
export const skill = (ctx, k) => esc(local(ctx.cat.skills[k - 1]));
export const unit = (ctx, k) => esc(local(ctx.cat.units[k - 1]));
export const titleOf = (ctx, j) =>
  t('Zásah', 'Job') + ' ' + jobId(j.id) + ' · ' + issue(ctx, j) + ' · ' + place(ctx, j.site);
export const readyJob = (ctx) => find(ctx.s.jobs, ctx.current);
export const jobWindow = (j) => range(j.earliest, j.latest);
export const assignedWindow = (j) => (j.at ? range(j.at, j.at + j.duration) : '—');
export const byPriority = (a, b) => a.priority - b.priority || a.latest - b.latest || a.id - b.id;
export const compareJobs = (a, b) =>
  a.date.localeCompare(b.date) || a.at - b.at || byPriority(a, b);
export const level = (n) =>
  ['', t('Súrne', 'Urgent'), t('Bežné', 'Standard'), t('Plánované', 'Routine')][n];
export const status = (k) =>
  ({
    waiting: t('Čaká', 'Waiting'),
    planned: t('V pláne', 'Booked'),
    travel: t('Na ceste', 'En route'),
    active: t('Na mieste', 'On site'),
    done: t('Hotovo', 'Complete'),
  })[k];
export const action = (k) =>
  ({
    depart: t('Vyslať posádku', 'Dispatch crew'),
    begin: t('Potvrdiť príchod', 'Confirm arrival'),
    finish: t('Dokončiť zásah', 'Finish job'),
  })[k];
export const result = (n) =>
  [
    t('Neuzavreté', 'Open'),
    t('Opravené', 'Repaired'),
    t('Skontrolované', 'Inspected'),
    t('Vymenené', 'Replaced'),
  ][n];
export const delay = (n) =>
  [
    '',
    t('Neprístupné miesto', 'No access'),
    t('Chýba materiál', 'Missing parts'),
    t('Počasie', 'Weather'),
  ][n];
export const moveReason = (key) =>
  ({
    opening: t('Počiatočný stav', 'Opening balance'),
    supply: t('Príjem', 'Delivery'),
    return: t('Vrátenie', 'Return'),
    loss: t('Vyradenie', 'Write-off'),
    issue: t('Spotreba', 'Usage'),
  })[key];
export const viewLabel = (v) =>
  ({
    plan: t('Dispečing', 'Dispatch'),
    shift: t('Plánovač', 'Planner'),
    jobs: t('Zásahy', 'Jobs'),
    stock: t('Sklad', 'Stock'),
    crews: t('Posádky', 'Crews'),
    history: t('Denník', 'Journal'),
  })[v];
export const eventName = (op) =>
  ({
    plan: t('Priradenie', 'Booking'),
    shift: t('Plán zmeny', 'Shift booking'),
    release: t('Uvoľnenie termínu', 'Slot released'),
    depart: t('Odchod', 'Departure'),
    begin: t('Príchod', 'Arrival'),
    finish: t('Ukončenie', 'Completion'),
    defer: t('Odklad', 'Deferral'),
    new: t('Nový zásah', 'New job'),
    stock: t('Pohyb v sklade', 'Stock change'),
    absence: t('Zmena služby', 'Duty change'),
    window: t('Zmena termínu', 'Window changed'),
    parts: t('Úprava materiálu', 'Parts changed'),
    revise: t('Úprava zásahu', 'Job correction'),
    new_crew: t('Nová posádka', 'New crew'),
    new_stop: t('Nové miesto', 'New site'),
    new_item: t('Nová položka', 'New item'),
  })[op] || op;

// Small, deliberately square mechanical symbols drawn for the four services.
const symbols = {
  plan: 'M3 4v16h18M7 6h7v4H7zM11 14h10v3H11z',
  shift: 'M3 4h5v5H3zM16 15h5v5h-5zM10 6h9l-3-3m3 3-3 3M5 11v6h8m-3-3 3 3-3 3',
  jobs: 'M7 5H4v16h16V5h-3M8 3h8v4H8zM8 12h8M8 16h6',
  stock: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M8 5l9 4v4',
  crews:
    'M3 7h11v10H8m-4 0H2V7m12 3h4l4 4v3h-2m-4 0h-2M8 17a2.1 2.1 0 1 1-4.2 0A2.1 2.1 0 1 1 8 17m12 0a2.1 2.1 0 1 1-4.2 0A2.1 2.1 0 1 1 20 17',
  history: 'M3.3 10a9 9 0 1 1 .6 6M2 5v6h6M12 7v6l4 2',
  help: 'M12 2.7a9.3 9.3 0 1 0 .1 0M9 9a3 3 0 1 1 4.7 2.5c-1.6 1-1.7 1.7-1.7 2.5M12 17v.1',
  book: 'M4 3h14v18H4zM8 3v18M11 8h4M11 12h4',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  next: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  day: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 14h2M13 14h1M8 17h1',
  add: 'M12 4v16M4 12h16',
  minus: 'M5 12h14',
  close: 'M5 5l14 14m0-14L5 19',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17.5 11.6h.1',
  export: 'M3 15v6h18v-6M12 3v12M7 10l5 5 5-5',
  lookup: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  warning: 'M12 3 2 21h20zM12 9v5M12 17v.15',
  point: 'M12 21c-3-4-7-8-7-12a7 7 0 1 1 14 0c0 4-4 8-7 12zM12 6.7a2.3 2.3 0 1 0 .01 0',
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
  tick: 'M4 12l5 5L20 6',
  route: 'M6 4a2.5 2.5 0 1 0 0.1 0M5 9v5h7v-4h5v5M17 15a2.5 2.5 0 1 0 0.1 0',
  arrow: 'M4 11l16-7-7 16-2-7z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  adjust: 'M3 6h6m4 0h8M3 17h10m4 0h4M9 4h4v4H9zM13 15h4v4h-4z',
  refresh: 'M4 10a8 8 0 1 1 1.2 7M3 5v6h6',
  link: 'M5 17h11v-4m-5-3 8-8M12 2h7v7M8 4H3v17h17v-6',
  drag: 'M6 7h12M6 12h12M6 17h12',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
  edit: 'M4 16 17 3l4 4L8 20H4zM14 6l4 4',
  save: 'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  zoom: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  call: 'M4 4h16v13H9l-5 4zM8 9h8M8 13h5',
  1: 'M13 2 5 14h6l-1 8 9-13h-7z',
  2: 'M12 2C9 7 5 11 5 14a7 7 0 1 0 14 0c0-3-4-7-7-12ZM8.5 14a4 4 0 0 0 3 3.8',
  3: 'M12 3 6 11h3l-5 7h16l-5-7h3zM12 18v4',
  4: 'M8 3 3 21M16 3l5 18M12 3v4m0 4v3m0 4v3',
};
export function icon(name, size = 18) {
  return `<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[name] || symbols.point}"/></svg>`;
}
export function button(cmd, word, glyph = '', extra = '', cls = '') {
  return `<button type="button" class="btn ${cls}" data-cmd="${cmd}" ${extra}>${glyph ? icon(glyph) : ''}${word}</button>`;
}
export function square(cmd, words, glyph, extra = '') {
  return `<button type="button" class="square" data-cmd="${cmd}" title="${words}" aria-label="${words}" ${extra}>${icon(glyph)}</button>`;
}
export const option = (value, caption, selected, disabled = false) =>
  `<option value="${esc(value)}"${String(value) === String(selected) ? ' selected' : ''}${disabled ? ' disabled' : ''}>${caption}</option>`;
export const statusText = (j) =>
  `<span class="state state-${j.state}"><i></i>${status(j.state)}</span>`;
export const priorityText = (j) =>
  `<span class="priority grade-${j.priority}"><b>${j.priority}</b>${level(j.priority)}</span>`;
export function times(selected, start = 360, end = 1140) {
  let out = '';
  for (let i = start; i <= end; i += 15) out += option(i, clock(i), selected);
  return out;
}
export function dayLimits(ctx) {
  return ctx.s.book === 'sample'
    ? `min="${ctx.s.base}" max="${new Date(Date.parse(ctx.s.base + 'T00:00:00Z') + (ctx.cat.days - 1) * 86400000).toISOString().slice(0, 10)}"`
    : 'min="2000-01-01" max="2099-12-31"';
}
export function textFor(ctx, code, d = {}, job = null) {
  const o = (n) => jobId(n === job?.id ? d.b : d.a);
  switch (code) {
    case 'skill':
      return t('Chýba odbornosť', 'Skill required') + ' · ' + skill(ctx, d.skill);
    case 'window':
      return job
        ? t('Práca musí skončiť v okne ', 'Keep the work inside ') + jobWindow(job) + '.'
        : t('Na prácu treba dlhšie časové okno.', 'Allow a longer service window.');
    case 'rest':
      return t('Práca zasahuje do prestávky posádky.', 'The job overlaps the crew break.');
    case 'hours':
      return t('Termín je mimo služby posádky.', 'The job falls outside working hours.');
    case 'past':
      return t(
        'Predchádzajúci zásah už začal alebo skončil.',
        'An earlier visit has already started or finished.',
      );
    case 'busy':
      return t('Termín sa prekrýva so zásahom ', 'This overlaps ') + o(d.a) + '.';
    case 'travel':
      return (
        t('Na presun chýba ', 'Drive time is short by ') +
        d.missing +
        ' min (' +
        d.minutes +
        ' min ' +
        t('spolu', 'required') +
        ').'
      );
    case 'return':
      return (
        t(
          'Do konca služby sa nedá vrátiť do dielní. Treba ',
          'The crew would return after shift end. Allow ',
        ) +
        d.minutes +
        ' min.'
      );
    case 'stock':
    case 'held': {
      const i = find(ctx.s.items, d.item);
      return (
        (code === 'held' ? t('Časť materiálu je viazaná. ', 'Some stock is reserved. ') : '') +
        (i
          ? label(i) + ' · ' + t('chýba ', 'short by ') + d.need + ' ' + unit(ctx, i.unit)
          : t('Chýba materiál.', 'Insufficient stock.'))
      );
    }
    case 'turn':
      return t('Najprv dokonči alebo prelož ', 'Finish or reschedule ') + jobId(d.job) + '.';
    case 'booked':
      return t(
        'Posádka má na tento deň zásahy. Najprv ich prelož.',
        'This crew has bookings. Move them before marking the day off.',
      );
    case 'absent':
      return t('Posádka má voľno.', 'Crew off duty.');
    case 'locked':
      return t('Tento krok sa už nedá vykonať.', 'This step is unavailable at the current stage.');
    case 'unchanged':
      return t('Termín ostal rovnaký.', 'The slot is unchanged.');
    case 'date':
      return t('Zvoľ deň v povolenom rozsahu.', 'Choose a date in the allowed range.');
    case 'duplicate':
      return t('Položka je uvedená dvakrát.', 'This entry is already listed.');
    case 'position':
      return t(
        'Zvoľ bod aspoň 30 jednotiek od iného miesta.',
        'Place the new site at least 30 units away from another.',
      );
    case 'links':
      return t(
        'Pridaj aspoň jedno spojenie s časom jazdy.',
        'Add at least one link with a drive time.',
      );
    case 'route':
      return t('Chýba spojenie medzi miestami.', 'There is no link between these sites.');
    case 'text':
      return t('Skontroluj dĺžku a obsah textu.', 'Check the text and its length.');
    case 'limit':
      return ctx.local
        ? t(
            'Cvičná kniha dosiahla limit. Pokračuj vo vlastnej prevádzke alebo spusti novú cvičnú knihu cez --data-dir.',
            'Practice book full. Continue in Own desk or launch with --data-dir pointing to a fresh folder.',
          )
        : t(
            'Táto ukážka dosiahla počet povolených úprav. Na ďalší tréning otvor nové okno.',
            'This sample has reached its edit limit. Start a new browser session to practise again.',
          );
    case 'book':
      return t('V tomto zozname už nie je voľné miesto.', 'This list is full.');
    case 'capacity':
      return t(
        'Všetky cvičné knihy sú obsadené. Skús to neskôr.',
        'All sample desks are occupied. Try again later.',
      );
    case 'budget':
      return (
        t('Nové jazdy presahujú limit.', 'Extra driving exceeds the cap.') +
        ' ' +
        d.extra +
        ' / ' +
        d.cap +
        ' min.'
      );
    case 'preview':
      return t(
        'Údaje návrhu sa nezhodujú. Obnov knihu a skontroluj plán.',
        'Preview mismatch. Refresh the book and check the plan.',
      );
    case 'stale':
      return t(
        'Iná karta zmenila knihu. Načítali sa nové údaje, posledný úkon zopakuj.',
        'Another tab changed the book. Check the refreshed entries and repeat your last action.',
      );
    case 'unavailable':
      return t(
        'Spojenie sa prerušilo. Obnov údaje a skontroluj denník.',
        'Connection lost. Refresh the book and check the journal.',
      );
    default:
      return t('Skontroluj zadané hodnoty.', 'Check the entered values.');
  }
}

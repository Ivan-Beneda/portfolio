import { t, sk, one, saveFile } from './client.js';
import {
  cards,
  places,
  projects,
  dishes,
  FEE,
  END,
  time,
  deadline,
  pending,
  pickups,
} from './data.js';
import { avatar, panorama, landscape } from './art.js';
import { journey } from './journey.js';

const tr = (a) => a[sk ? 0 : 1];
const name = (i) => places[i][sk ? 'sk' : 'en'];
const dayName = t('Pohľadnica z Trnavy', 'Postcard from Trnava');
const setting = (key) => {
  try {
    return localStorage.getItem('trnky-ui-' + key) === '1';
  } catch {
    return false;
  }
};
let audible = setting('sound'),
  still = setting('still');
const systemStill = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () =>
  document.documentElement.classList.toggle('still', systemStill.matches || still);
motion();
systemStill.addEventListener('change', motion);
let context;
export function sound(what) {
  if (!audible || !globalThis.AudioContext) return;
  // Short aperiodic paper, wooden peg and stamp impacts. No external audio.
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume().catch(() => {});
    const stamp = what === 'stamp',
      paper = what === 'paper';
    const duration = stamp ? 0.24 : paper ? 0.14 : 0.075;
    const buffer = context.createBuffer(
      1,
      Math.floor(context.sampleRate * duration),
      context.sampleRate
    );
    const samples = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < samples.length; i++) {
      const n = i / context.sampleRate;
      const strike = stamp ? 135 : paper ? 160 : 440;
      const transient = Math.exp(-n * (paper ? 26 : stamp ? 39 : 83));
      const noise = Math.random() * 2 - 1;
      last = 0.68 * last + 0.32 * noise;
      const impact = Math.sin(n * strike * 6.283 * 0.94) * 0.39 + last * 0.67;
      samples[i] = 0.46 * transient * (paper ? last * 0.58 : impact) * (1 - Math.exp(-n * 2100));
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    source.start();
  } catch {
    /* The same actions always have visual feedback. */
  }
}
const speaker = `<path d="M3 9h4l6-5v16l-6-5H3z M16 8q5 4 0 8 M19 5q7 7 0 14"/>`;
const motionIcon = `<path d="M10 3v18l12-9zM3 6h4M1 12h6M3 18h4"/>`;
function switcher(kind) {
  const audio = kind === 'sound',
    on = audio ? audible : still || systemStill.matches;
  const label = audio ? t('Zvuk', 'Sound') : t('Obmedziť pohyb', 'Reduce motion');
  const title = label + ' · ' + (on ? t('zapnuté', 'on') : t('vypnuté', 'off'));
  return `<button type="button" data-pref="${kind}" aria-label="${label}" title="${title}" aria-pressed="${on}"${!audio && systemStill.matches ? ' disabled' : ''}>
 <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${audio ? speaker : motionIcon}${audio ? (!on ? '<path d="M2 2L22 22"/>' : '') : on ? '<path d="M2 2L22 22"/>' : ''}</svg></button>`;
}
export function settings() {
  return `<div class="gamePrefs" role="group" aria-label="${t('Herné nastavenia', 'Game settings')}">${switcher('sound')}${switcher('still')}</div>`;
}
function redrawSettings(kind) {
  const old = document.activeElement?.dataset.pref;
  for (const el of document.querySelectorAll(`button[data-pref="${kind}"]`))
    el.outerHTML = switcher(kind);
  if (old === kind) one(`button[data-pref="${kind}"]`)?.focus({ preventScroll: true });
}
systemStill.addEventListener('change', () => redrawSettings('still'));
document.addEventListener('click', (e) => {
  const pref = e.target.closest('button[data-pref]')?.dataset.pref;
  if (pref) {
    if (pref === 'sound') audible = !audible;
    if (pref === 'still') {
      still = !still;
      motion();
    }
    try {
      localStorage.setItem('trnky-ui-' + pref, (pref === 'sound' ? audible : still) ? '1' : '0');
    } catch {}
    redrawSettings(pref);
    sound('stamp');
  } else if (e.target.closest('[data-do]:enabled')) sound('paper');
});

const sealNames = [
  t('Remeslo', 'Craft'),
  t('Banka', 'Bank'),
  t('Oddych', 'Break'),
  t('Radnica', 'Town hall'),
];
const symbols = [
  'M5 10l5-5h7l4 4h-7l-6 10-3-3 6-7-2-2-4 3z',
  'M3 8l9-5 9 5H3M6 11v7m6-7v7m6-7v7M3 21h18',
  'M3 11h18q-2 8-9 8t-9-8M5 21h14M9 8q2-1 0-5m6 5q2-1 0-5',
  'M4 20v-9h16v9M2 20h20M6 11V5h12v6M9 2h6M10 6l2 2 3-3M10 20v-5h4v5',
];
const seal = (i, earned) =>
  `<i class="engraved${earned ? ' stamped' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[i]}"/></svg></i>`;
function instruction(j) {
  return {
    gate: t('Vstúp do mesta cez Matriku.', 'Check in at the registry.'),
    exit: t('Výlet je za nami.', 'This visit has ended.'),
    bank:
      t('Vyber si výplatu do ', 'Collect your pay by ') + time(j.statement.validUntil ?? 0) + '.',
    work: t('Dokonči svoju zmenu.', 'Finish your shift.'),
    pickup:
      t('Pri výdaji ukáž ', 'Show ticket ') +
      'J' +
      String(j.statement.meals[0]).padStart(3, '0') +
      '.',
    postcard: t('Štyri pečiatky! Otvor si pohľadnicu.', 'Four stamps! Open your postcard.'),
    meal: t('Vyber si občerstvenie alebo choď do kina.', 'Choose a snack or go to the cinema.'),
    film: t('Kúp si lístok do kina.', 'Get a cinema ticket.'),
    apply: t('Vyber si remeslo na prvú pečiatku.', 'Pick a job to earn a stamp.'),
    full: t('Všetky dostupné miesta sú obsadené.', 'All eligible jobs are taken.'),
    closed: t('Dnes sa už nepracuje.', 'Shifts are closed for today.'),
    vote: t('Rozhodni, čo mesto postaví.', 'Vote on the next city project.'),
  }[j.next];
}
export function ribbon(s, id) {
  const j = journey(s, id);
  return `<button class="letterStrip${j.complete ? ' ready' : ''}" data-do="journal:${id}">
 <span class="imprints">${j.seals.map((ok, i) => seal(i, ok)).join('')}</span>
 <span><b>${dayName} · ${j.count}/4</b><small>${instruction(j)}</small></span><i aria-hidden="true">›</i></button>`;
}

function keepsake(s, id, j) {
  const gross = j.statement.gross - j.statement.tax;
  const souvenir = j.meal ? dishes[j.meal.dish][sk ? 'sk' : 'en'] : name(7);
  const job = j.jobs.map(name).join(' · ');
  const print = (x, y, n, label, fill = '#21347b', bold = 640) =>
    `<text x="${x}" y="${y}" font-family="Work Sans, Arial, sans-serif" font-size="${n}" font-weight="${bold}" fill="${fill}">${label}</text>`;
  // Only catalogue labels, animal and combined earnings. No pass identifier,
  // PII, meeting, invitation, address, source URL or request data.
  return `<svg xmlns="http://www.w3.org/2000/svg" class="keepsake" viewBox="0 0 700 456" role="img" aria-label="${dayName}">
 <rect width="700" height="456" fill="#fff9e6"/>
 ${panorama(j.choice, s.minute)}
 <rect x="2" y="2" width="696" height="452" fill="none" stroke="#21347b" stroke-dasharray="14 12" stroke-width="4"/>
 <rect x="580" y="267" width="92" height="103" fill="#ffe3a2" stroke="#c6a171" stroke-width="4" stroke-dasharray="6 4"/>
 ${avatar(id).replace('<svg ', '<svg x="593" y="271" width="66" height="66" ')}
 ${print(626, 356, 15, tr(cards[id])).replace('<text ', '<text text-anchor="middle" ')}
 ${print(26, 299, 39, t('Pozdrav z Trnavy!', 'Greetings from Trnava!'), '#21347b', 780)}
 ${print(27, 335, job.length > 44 ? 16 : 21, job)}
 ${print(27, 367, 21, t('Výplata', 'Pay') + ' ' + gross + ' T   ·   ' + souvenir)}
 ${print(27, 399, 21, ((s.me ?? s.people[id]).vote === null ? t('Mesto vybralo', 'City decision') : t('Môj hlas', 'My vote')) + '   ·   ' + tr(projects[j.choice]))}
 ${print(27, 436, 15, t('Trnky    /    Herná pohľadnica    /    Neoficiálna ukážka', 'Trnky    /    Game postcard    /    Unofficial demo'), '#704a25')}
 </svg>`;
}
export function savePostcard(s, id) {
  const j = journey(s, id);
  if (!j?.complete) return;
  saveFile(
    'trnky-' + (sk ? 'pohladnica' : 'postcard') + '.svg',
    keepsake(s, id, j),
    'image/svg+xml;charset=utf-8'
  );
  sound('stamp');
}
export function journal(s, id) {
  const j = journey(s, id);
  if (j.complete)
    return `<h2 id="dialogTitle">${dayName}</h2><p>${t('Všetky štyri pečiatky sú tvoje. Pohľadnicu si môžeš uložiť alebo ďalej objavovať mesto.', 'All four stamps are yours. Keep the postcard or carry on exploring.')}</p>
 ${keepsake(s, id, j)}
 <button class="primary wide" data-do="souvenir:${id}">${t('Uložiť pohľadnicu (SVG)', 'Save postcard (SVG)')}</button>`;
  const detail = [
    t(
      'Vezmi si kartu, vyrieš dve úlohy a získaj šek.',
      'Take a card, solve two tasks and collect a voucher.'
    ),
    t(
      'Vymeň si šek za trnky do pol hodiny.',
      'Exchange the voucher for tokens within half an hour.'
    ),
    t(
      'Vyzdvihni si jedlo v jedálni alebo si kúp lístok do kina.',
      'Pick up food at the canteen or buy a cinema ticket.'
    ),
    t(
      'Zahlasuj na radnici. Ak už mesto rozhodlo, pečiatku získa každý.',
      'Vote at the town hall. Once a project is funded, everyone gets a stamp.'
    ),
  ];
  const action = {
    gate: t('K vstupnej karte', 'Go to pass'),
    bank: t('Do banky', 'Go to bank'),
    work: t('Na stanovište', 'Back to work'),
    meal: t('Do jedálne', 'Go to canteen'),
    pickup: t('K výdaju', 'Go to pickup'),
    film: t('Do kina', 'Go to cinema'),
    vote: t('Na radnicu', 'To town hall'),
    apply: t('Vybrať prácu', 'Choose a job'),
  }[j.next];
  return `<h2 id="dialogTitle">${dayName} · ${j.count}/4</h2>
 <p>${t('Doma čakajú na správu z tvojho výletu. Na štyroch miestach zbieraj pečiatky. Na konci ťa čaká vlastná pohľadnica.', 'Your family is waiting to hear about your day. Collect four stamps around town to make your own postcard.')}</p>
 <ol class="sealLog">${j.seals.map((ok, i) => `<li>${seal(i, ok)}<div><b>${sealNames[i]}${ok ? ' ✓' : ''}</b><span>${detail[i]}</span></div></li>`).join('')}</ol>
 <p>${instruction(j)}</p>
 ${action ? `<button class="primary wide" data-do="goNext:${id}">${action} →</button>` : ''}`;
}

export function skyline(s) {
  return `<svg class="skyline" aria-hidden="true" viewBox="0 0 700 252">${panorama(s.funded, s.minute)}</svg>`;
}
export function dayline(s, board = false) {
  const left = END - s.minute;
  const vouchers = s.stubs.filter((v) => pending(s, v)).map(deadline);
  const meetings = (s.visits || [])
    .filter((v) => v && v.joined !== null && v.left === null)
    .map((v) => pickups[v.pickup]);
  const nearest = Math.min(...vouchers, ...meetings);
  const label = Number.isFinite(nearest)
    ? (vouchers.includes(nearest)
        ? t('Najbližší termín výplaty', 'Next voucher deadline')
        : t('Najbližšie stretnutie', 'Next pickup')) +
      ' · ' +
      time(nearest)
    : t('Koniec dňa', 'Closing time') + ' · ' + time(END);
  return `<div class="cityTime${board ? ' publicTime' : ''}">
 <div class="sunClock">
 <b>${board ? t('Otvorené do ', 'Open until ') + time(END) : time(s.minute)}</b><span>${left > 0 ? t('Do konca dňa', 'Time left') + ' · ' + left + ' min' : t('Koniec dňa', 'Day over')}</span>
 </div>
 <div class="cityRule">
 <div role="progressbar" aria-label="${t('Uplynutý čas v meste', 'Elapsed game time')}" aria-valuenow="${s.minute}" aria-valuemax="${END}" aria-valuetext="${time(s.minute)}"><i style="width:${(s.minute / END) * 100}%"></i>${board ? '' : [...new Set(vouchers)].map((n) => (n > END ? '' : `<strong style="left:${(n / END) * 100}%"></strong>`)).join('')}</div>
 <div aria-hidden="true"><span>08:00</span><span>10:00</span><span>12:00</span><span>14:30</span></div></div>
 ${board ? skyline(s) : `<div class="nextTime${nearest <= s.minute + 15 ? ' due' : ''}">${label}</div>`}</div>`;
}
export function phoneCity(s) {
  const result = s.funded !== null;
  const cards = projects
    .map((p, i) => {
      const mine = s.me.vote === i;
      return `<section class="projectRow"><div><b>${tr(p)}</b><small>${t('Hlasy', 'Votes')} · ${s.ballots[i]}${mine ? ' · ' + t('Tvoj hlas', 'Your vote') : ''}</small></div>
    ${result ? (s.funded === i ? `<b>${t('Schválené', 'Funded')} ✓</b>` : '') : s.me.vote === null ? `<button class="light" data-do="vote:${i}" aria-label="${t('Hlasovať', 'Vote')} · ${tr(p)}">${t('Hlasovať', 'Vote')}</button>` : ''}</section>`;
    })
    .join('');
  const bought = s.me.ticket;
  return `<div class="cityWindow">${skyline(s)}</div>
 <section class="servicePanel townBallot" tabindex="-1"><h2>${name(6)}</h2>
 <p>${result ? t('Mesto už vybralo svoj projekt.', 'The city has selected its project.') : t('Hlasuješ raz. Projekt môže schváliť organizátor z mestskej pokladnice.', 'Vote once. The organiser can fund a winning project from the treasury.')}</p>${cards}</section>
 <section class="servicePanel cinemaLine" tabindex="-1"><h2>${name(7)}</h2><p>${t('Posledný bochník · krátky príbeh zo života mesta.', 'The last loaf · a short story from the city.')}</p>
 <button class="primary wide" data-do="${bought ? 'film' : 'buy'}"${!bought && s.me.wallet < FEE ? ' disabled' : ''}>${bought ? t('Prehrať film', 'Play film') : t('Kúpiť lístok', 'Buy ticket') + ' · ' + FEE + ' T'}</button>
 ${!bought && s.me.wallet < FEE ? `<small>${t('Chýba', 'You need')} ${FEE - s.me.wallet} T${t('', ' more')}</small>` : ''}</section>`;
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-pause]');
  const film = button?.closest('dialog')?.querySelector('.film');
  if (!film) return;
  const paused = film.classList.toggle('paused');
  button.textContent = paused
    ? t('Pokračovať vo filme', 'Resume film')
    : t('Pozastaviť film', 'Pause film');
  button.setAttribute('aria-pressed', String(paused));
});
export function cinema(state) {
  const frames = [
    [14, 23, t('O ôsmej sa otvorilo prvé okno.', 'At eight, the first window opened.')],
    [82, 53, t('Z pekárne sa niesla vôňa čerstvého chleba.', 'The bakery smelled of fresh bread.')],
    [
      69,
      65,
      t('Posledný bochník cestoval cez celé mesto.', 'The last loaf made its way across town.'),
    ],
    [
      46,
      31,
      t('Na námestí sa oň podelili šiesti kamaráti.', 'Six friends shared it in the square.'),
    ],
  ];
  return `<h2 id="dialogTitle">${t('Posledný bochník', 'The last loaf')}</h2>
 <div class="film">${frames
   .map(
     ([x, y, title], i) =>
       '<section style="--x:' +
       x +
       '%;--y:' +
       y +
       '%;--time:' +
       i * 3 +
       's"><div>' +
       landscape(state.funded, state.minute, -1, sk)
         .replaceAll('id="tree', 'id="f' + i + 'tree')
         .replaceAll('#tree', '#f' + i + 'tree') +
       '</div><p>' +
       title +
       '</p></section>'
   )
   .join(
     ''
   )}<div class="endframe">${cards.map((v, i) => avatar(i)).join('')}<b>${t('Koniec', 'The end')}</b></div></div>
 <button class="light wide pauseMovie" aria-pressed="false" data-pause>${t('Pozastaviť film', 'Pause film')}</button>`;
}

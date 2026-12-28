import {
  PARTS,
  JOBS,
  job,
  bench,
  powered,
  busy,
  canLoad,
  bios,
  detect,
  leds,
  nextIssue,
  par,
  score,
  SAMPLES,
  probe,
} from './logic.mjs';
import { keys, names, orders, manual, info, hints, postLines, failures } from './labels.js';
import { icon } from './icons.js';
export const pad = (n) => String(n).padStart(2, '0');
const key = (id, attr = '') => `type="button" data-do="${id}" ${attr}`;
const pressed = (v) => `aria-pressed="${!!v}"`;
const disable = (v) => (v ? 'disabled' : '');
const lampNames = ['CPU', 'DRAM', 'VGA', 'BOOT'];
function button(id, tool, label, extra = '', cls = '', visible = false) {
  return `<button ${key(id, extra)} class="${cls}" aria-label="${label}" title="${label}">${tool ? icon(tool) : ''}${visible ? `<span>${label}</span>` : ''}</button>`;
}
const txt = (id, tool, label, extra = '', cls = '') => button(id, tool, label, extra, cls, true);
const joined = (items, render) => items.map(render).join('');
const field = (key, label, value) =>
  `<div class="spec"><dt>${label}</dt><dd data-value="${key}">${value}</dd></div>`;
export function localize(language) {
  const lang = language === 'en' ? 1 : 0,
    L = (sk, en) => (lang ? en : sk),
    get = (pair) => pair[lang];
  const drive = (d) => (d === 'm2' ? 'M.2' : 'SATA');
  const orderName = (s) => 'M.2 ' + (job(s).drive === 'sata' ? 'SATA' : 'NVMe');
  const partLabel = (id, s) => (id === 'm2' ? orderName(s) : get(names[id]));
  const shortProfile = (id) =>
    ({ quiet: L('Tichý', 'Quiet'), normal: L('Bežný', 'Normal'), boost: L('Výkonný', 'Boost') })[id];
  const live = L('Zapnuté', 'Live'),
    cold = L('Vypnuté', 'Off');
  const headings = {
    help: L('Príručka', 'Field guide'),
    jobs: L('Zákazky', 'Orders'),
    settings: L('Nastavenia', 'Settings'),
    reset: L('Od začiatku?', 'Start over?'),
    bios: 'BIOS / SB–07',
    hint: L('Rada k poruche', 'Troubleshooting'),
    results: L('Odovzdané', 'Delivered'),
    navigation: L('Kamera', 'Camera'),
  };
  function header(s, options) {
    return `<div class="brand">${icon('logo')}<h1>SWITCHBOARD <b>07</b></h1></div>
  <div class="headTools">
    ${txt('jobs', 'jobs', headings.jobs)}
    ${txt('help', 'book', headings.help)}
    ${button('sound', options.sound ? 'audio' : 'mute', L('Zvukové efekty', 'Sound effects'), pressed(options.sound))}
    ${button('settings', 'gear', headings.settings)}
    <button ${key('language')} lang="${lang ? 'sk' : 'en'}" aria-label="${lang ? 'SK · Prepnúť na slovenčinu' : 'EN · Switch to English'}">${lang ? 'SK' : 'EN'}</button>
  </div>`;
  }
  const cameraLabels = {
    left: L('Otočiť vľavo', 'Rotate left'),
    right: L('Otočiť vpravo', 'Rotate right'),
    up: L('Zdvihnúť pohľad', 'Tilt up'),
    down: L('Znížiť pohľad', 'Tilt down'),
    top: L('Pohľad zhora', 'Top view'),
    closer: L('Priblížiť', 'Zoom in'),
    farther: L('Oddialiť', 'Zoom out'),
    home: L('Stred', 'Reset view'),
  };
  function controls(ui) {
    const toggles = ui.flat
      ? `<strong class="plate">SB–07 / ${L('SCHÉMA', 'SCHEMATIC')}</strong>`
      : txt('explode', 'layers', L('Rozložiť', 'Explode'), pressed(ui.explode)) +
        txt('wiring', 'route', L('Zapojenie', 'Wiring'), pressed(ui.wiring));
    return `<div class="viewToggles">${toggles}</div>
    ${
      ui.flat
        ? ''
        : `<div class="viewPad">${joined(
            ['left', 'right', 'up', 'down', 'top', 'farther', 'closer', 'home'],
            (k) => button('move:' + k, k, cameraLabels[k]),
          )}</div>`
    }`;
  }
  function keyboard(s, id) {
    return joined(
      PARTS,
      (
        part,
        i,
      ) => `<button ${key('part:' + part, pressed(id === part))} aria-label="${i + 1} ${keys[i]} · ${partLabel(part, s)}"
     title="${i + 1} · ${partLabel(part, s)}"><kbd>${i + 1}</kbd> ${icon(part)} <b>${keys[i]}</b></button>`,
    );
  }
  const choice = (k, value) => {
    if (value === true) return L('Pripojené', 'Connected');
    if (value === false) return L('Odpojené', 'Unplugged');
    if (k === 'ram') return { pair: 'A2 + B2', single: 'A2 · 16 GB', open: L('Voľné', 'Loose') }[value];
    if (k === 'fan') return value === 'cpu' ? 'CPU_FAN' : 'AUX';
    if (k === 'm2') return value === 'A' ? 'A · SATA / NVMe' : 'B · NVMe';
    if (k === 'sata') return value ? 'SATA ' + value : L('Bez dát', 'No data');
    if (k === 'air') return value === 'out' ? L('Odťah von', 'Exhaust') : L('Dovnútra', 'Intake');
    return '';
  };
  function panel(s, part) {
    if (!part) return '';
    const row = (
      field,
      values,
      label = '',
    ) => `<div class="fitRow" role="group" aria-label="${label || partLabel(part, s)}">
    ${label ? `<b>${label}</b>` : ''}
    ${joined(values, (v, i) => {
      const selected = s.hw[field] === v;
      return `<button ${key('fit:' + field + ':' + String(v), pressed(selected))} ${disable(!bench(s))}>
          ${selected ? icon('check') : ''}${choice(field, v)}</button>`;
    })}</div>`;
    const [ok, reading] = probe(s, part);
    const rows = () =>
      ({
        eps: () => row('eps', [true, false]),
        gpu: () => row('gpu', [true, false]),
        ram: () => row('ram', ['pair', 'single', 'open']),
        m2: () => row('m2', ['A', 'B']),
        sata: () => row('sata', [1, 2, 0], 'DATA') + row('power', [true, false], 'DC'),
        cooler: () => row('fan', ['cpu', 'aux']),
        air: () => row('air', ['out', 'in']),
      })[part]();
    return `<div class="instruction">
   <div><h2><i>${pad(PARTS.indexOf(part) + 1)}</i> ${partLabel(part, s)}</h2>
   <p>${get(info[part])}</p><output class="continuity ${ok ? 'ok' : 'gap'}">${ok ? '✓' : '×'} ${reading}</output></div>
   <div class="choices">${rows()}${
     powered(s) && s.phase !== 'passed'
       ? txt('isolate', 'power', L('Vypnúť pred úpravou', 'Power off to edit'), '', 'isolate')
       : ''
   }</div>
   ${button('dismiss', 'close', L('Zavrieť diel', 'Close part'))}
   </div>`;
  }
  function ticket(s) {
    const order = job(s),
      done = ['closed', 'passed'].includes(s.phase);
    const details = orders[s.id - 1],
      num = pad(s.id);
    const thermal = `≤ ${order.cap} °C${order.maxFan < 2600 ? ` · ≤ ${order.maxFan} RPM` : ''}`;
    return `<div class="stub"><span>${L('Servisný lístok', 'Work order')}</span><span class="code"></span><b>№ 07–${num}</b></div>
    <h2>${get(details[0])}</h2><p>${get(details[1])}</p>
    <dl>${field('drive', L('Štart', 'Boot'), 'SYS / ' + drive(order.system))}
      ${field('parts', L('Výbava', 'Spec'), '32 GB + 2 ' + L('disky', 'drives'))}
      ${field('thermal', L('Limit', 'Limit'), thermal)}</dl>
    <div class="stubFoot"><span>${orderName(s)} &nbsp; / &nbsp; ${num} · ${pad(JOBS.length)}</span>
      ${
        done
          ? `<strong class="seal">${L('PREŠLO', 'PASS')}</strong>`
          : txt(
              'hint',
              'hint',
              nextIssue(s) && !s.helped.includes(nextIssue(s))
                ? L('Rada −4', 'Hint −4')
                : L('Rada', 'Hint'),
              disable(busy(s)),
              'paperHint',
            )
      }</div>`;
  }
  function chart(s) {
    const values = s.samples,
      limit = job(s).cap;
    const point = (sample, i) => [(i * 230) / SAMPLES, 43 - (sample.degrees - 30) * 0.57];
    const coords = values.map((p, i) => point(p, i + 1).join(',')).join(' ');
    const path = `0,42 ${coords}`,
      threshold = 43 - (limit - 30) * 0.57;
    const last = values.at(-1),
      dangerous = last?.degrees > limit || last?.rpm > job(s).maxFan;
    return `<div class="trace${dangerous ? ' over' : ''}">
    <svg aria-hidden="true" viewBox="0 0 230 46" preserveAspectRatio="none">
      <path d="M0 ${threshold}H230" stroke="#f8b96d" stroke-dasharray="4 3" fill="none"/>
      <polygon fill="currentColor" opacity=".16" points="0,46 ${path} ${(values.length * 230) / SAMPLES},46"/>
      <polyline stroke="currentColor" stroke-width="2.3" fill="none" points="${path}"/>
    </svg>
    <b>${last ? last.degrees + ' °C' : '— °C'}<br>${last ? last.rpm : '—'} RPM</b></div>`;
  }
  const archive = ['m2', 'power', 'sata', 'share'];
  function describe(s) {
    const info = detect(s),
      phase = s.phase;
    const fix = L('Vypni PC a skontroluj diel.', 'Power off and inspect the part.');
    const statusLine = `${info.ram} GB  ·  ${info.total}/2 ${L('disky', 'drives')}  ·  ${shortProfile(s.hw.profile)}`;
    if (phase === 'off') {
      return [
        '00  /  ' + L('BEZ NAPÄTIA', 'ISOLATED'),
        s.issue ? L('Pripravené na opravu', 'Ready for repair') : L('Zapni PC', 'Start the PC'),
        s.issue
          ? L('Vyber diel na doske alebo dole.', 'Pick a part on the board or below.')
          : L('POST preverí diely pri štarte.', 'POST checks the parts at startup.'),
      ];
    }
    if (phase === 'post')
      return [
        'P' + pad(s.post + 1) + '  /  POST',
        get(postLines[s.post]),
        L('Prebieha kontrola…', 'Checking…'),
      ];
    if (phase === 'halt')
      return [
        'E' + pad(s.post + 1) + '  /  POST',
        get(failures[s.issue]),
        s.issue === 'boot' || archive.includes(s.issue)
          ? L('BIOS zobrazí rozpoznané disky.', 'Open BIOS to see detected drives.')
          : fix,
      ];
    if (phase === 'ready')
      return ['10  /  SYS · ' + drive(job(s).system), L('Spusti záťaž', 'Run load test'), statusLine];
    if (phase === 'load')
      return [
        '20  /  ' + L('ZÁŤAŽ', 'LOAD') + '  ' + pad(s.samples.length) + ' / ' + SAMPLES,
        s.samples.length < 4
          ? L('Kontrola RAM', 'Memory check')
          : s.samples.length < 8
            ? L('Čítanie diskov', 'Drive reads')
            : L('Výkon CPU', 'CPU workload'),
        statusLine,
      ];
    if (phase === 'failed')
      return [
        'E7  /  ' + L('SKÚŠKA', 'TEST'),
        archive.includes(s.issue) ? L('Chýba archív', 'Archive missing') : get(failures[s.issue]),
        s.samples.at(-1)?.degrees >= 90
          ? L('Test zastavený pri 90 °C.', 'Stopped at the 90 °C cutoff.')
          : ['heat', 'noise'].includes(s.issue)
            ? L('Skús iný profil v BIOSe.', 'Try another profile in BIOS.')
            : fix,
      ];
    return ['OK  /  ' + L('SKÚŠKA', 'TEST'), L('Skúška úspešná', 'Test passed'), statusLine];
  }
  function meter(s) {
    const light = leds(s),
      fault = ['halt', 'failed'].includes(s.phase),
      pass = ['passed', 'closed'].includes(s.phase);
    const banner = describe(s);
    const states = { test: L('kontrola', 'test'), pass: 'OK', fail: L('chyba', 'fault') };
    const hand =
      s.phase === 'closed'
        ? txt('results', 'stamp', L('Výsledok', 'Report'), '', 'stampAction')
        : pass
          ? txt('closeJob', 'stamp', L('Odovzdať zákazku', 'Deliver order'), '', 'stampAction')
          : txt(
              'power',
              'power',
              powered(s) ? L('Vypnúť', 'Power off') : L('Zapnúť', 'Power on'),
              '',
              'powerKey',
            ) +
            txt('bios', 'bios', 'BIOS', disable(!bios(s))) +
            txt('load', 'load', L('Záťaž', 'Load'), disable(!canLoad(s)), 'runKey');
    return `<div class="bezel"><b>PROBE 04</b><span>POST · BIOS · °C</span></div>
    <div class="ledset">${joined(
      lampNames,
      (name, i) => `<span class="${light[i] || ''}"><i aria-hidden="true"></i>${name}
       <strong>${{ pass: '✓', test: '…', fail: '×' }[light[i]] || '–'}</strong>
       <span class="sr">${states[light[i]] || cold}</span></span>`,
    )}</div>
    <div class="readout ${fault ? 'fault' : ''}">
     <div class="line"><b>${banner[0]}</b><span>${powered(s) ? live : cold}</span></div>
     <h3>${banner[1]}</h3><p>${banner[2]}</p>
     ${s.samples.length || s.phase === 'load' ? chart(s) : `<div class="progress"><i style="width:${s.post * 20}%"></i></div>`}
    </div>
    <div class="testKeys">${hand}</div>`;
  }

  function dialogBody(kind, s, options, career, flatForced) {
    const progress = career.best.filter(Boolean).length;
    const ids = JOBS.map((_, i) => i + 1);
    const radios = (name, label, values, current) => `<fieldset><legend>${label}</legend>
    ${joined(
      values,
      ([value, title, locked, caption]) => `<label>
    <input type="radio" name="${name}" value="${value}" ${current === value ? 'checked' : ''} ${disable(locked)}>
    <span>${title}${caption ? `<small>${caption}</small>` : ''}</span></label>`,
    )}
    </fieldset>`;
    switch (kind) {
      case 'jobs':
        return `<p>${L('Odovzdané', 'Delivered')} <b>${progress} / 8</b>. ${career.stored ? L('Uložené na tomto zariadení.', 'Stored on this device.') : L('Iba počas relácie.', 'Session only.')}</p>
     <div class="orderList">${joined(
       ids,
       (id) => `<button ${key('job:' + id)} ${id === s.id ? 'aria-current="true"' : ''}>
       <b>${pad(id)}</b> <span>${get(orders[id - 1][0])}</span>
       <strong>${career.best[id - 1] ? career.best[id - 1] + ' /100' : id === s.id ? '◀' : career.saved[id] ? L('Rozrobené', 'In progress') : '—'}</strong></button>`,
     )}</div>
     <div class="actions">${txt('reset', 'retry', L('Od začiatku', 'Restart order'))}
       ${txt('cancel', 'left', L('Späť k stolu', 'Back to bench'), '', 'action')}</div>`;
      case 'reset':
        return `<p>${L(
          'Resetovať zapojenie a postup aktuálnej zákazky? Najlepšie skóre zostane uložené.',
          'Reset wiring and progress for this order? Your best score will stay saved.',
        )}</p>
      <div class="actions">${txt('cancel', 'close', L('Zrušiť', 'Cancel'))}
      ${txt('restart', 'retry', L('Začať znova', 'Restart'), '', 'action')}</div>`;
      case 'settings': {
        const toggle = (name, label) =>
          `<label class="tick"><input name="${name}" type="checkbox" ${options[name] ? 'checked' : ''}><span>${label}</span></label>`;
        return `<form id="config">
     ${radios(
       'quality',
       L('Obraz', 'Graphics'),
       [
         ['fine', L('3D · Jemné detaily', '3D · Fine detail'), flatForced],
         ['normal', L('3D · Bežné', '3D · Standard'), flatForced],
         ['eco', L('3D · Úsporné', '3D · Low power'), flatForced],
         ['flat', L('2D · Schéma', '2D · Schematic')],
       ],
       flatForced ? 'flat' : options.quality,
     )}
     ${flatForced ? `<p>${L('Táto relácia používa schému. Sú dostupné všetky zákazky.', 'This session uses a schematic. Every order is available.')}</p>` : ''}
     ${toggle('sound', L('Zvukové efekty', 'Sound effects'))}
     ${toggle('motion', L('Animácie a otáčanie ventilátorov', 'Animations and fan motion'))}
     ${toggle('hotkeys', L('Jednoklávesové skratky', 'Single-key shortcuts'))}
     ${toggle('contrast', L('Výraznejšie označenia', 'Stronger labels'))}
     <div class="actions">${txt('cancel', 'close', L('Zrušiť', 'Cancel'))}
     ${txt('apply', 'check', L('Použiť', 'Apply'), '', 'action')}</div></form>`;
      }
      case 'bios': {
        const info = detect(s),
          q = s.hw,
          order = job(s);
        const devices = ['m2', 'sata'].map((d) => [
          d,
          d === 'm2' ? orderName(s) : 'SATA 2.5″',
          !info[d],
          info[d]
            ? (order.system === d ? 'SYS' : 'DATA') + ' / ' + (d === 'm2' ? '512 GB' : '1 TB')
            : L('Nenájdené', 'Not found'),
        ]);
        return `<form id="firmware"><div class="bootstrip">POST ∙ ${info.ram} GB &nbsp; / &nbsp; CPU_FAN ${q.fan === 'aux' ? '0 RPM' : 'OK'}</div>
      ${radios('boot', L('1. disk pri štarte', 'First boot device'), devices, q.boot)}
      ${radios(
        'profile',
        L('Profil ventilátora', 'Fan curve'),
        ['quiet', 'normal', 'boost'].map((k) => [k, shortProfile(k)]),
        q.profile,
      )}
      <p>${L(
        'SYS obsahuje systém, DATA archív. Zmena profilu ovplyvní teplotu aj otáčky počas skúšky.',
        'SYS holds the system, DATA the archive. The fan profile affects both speed and temperature during the test.',
      )}</p>
      <div class="actions">${txt('cancel', 'left', L('Späť', 'Back'))}
       ${txt('saveBios', 'check', L('Uložiť a spustiť', 'Apply and restart'), 'disabled', 'action')}</div></form>`;
      }
      case 'hint': {
        const k = nextIssue(s);
        if (!k)
          return `<p>${L(
            'Diely aj nastavenia sú pripravené. Zapni PC a spusti záťaž.',
            'Parts and settings look ready. Start the PC and run the load test.',
          )}</p>
       <div class="actions">${txt('cancel', 'check', 'OK', '', 'action')}</div>`;
        const data = hints[k],
          firm = data[0] === 'bios';
        return `<p>${data[1 + lang]}</p><p>${
          firm
            ? L(
                'BIOS sa sprístupní po kontrole grafiky pri zapnutom PC.',
                'BIOS becomes available after graphics checks on a running PC.',
              )
            : L(
                'Diely možno meniť len pri vypnutom PC.',
                'Parts can be changed only while power is off.',
              )
        }</p>
      <div class="actions">${txt('cancel', 'close', L('Späť', 'Back'))}
      ${firm ? (bios(s) ? txt('bios', 'bios', 'BIOS', '', 'action') : '') : txt('inspect:' + data[0], data[0], partLabel(data[0], s), '', 'action')}</div>`;
      }
      case 'help':
        return `<article class="handbook">
       <h3>${get(manual[0])}</h3>
       ${joined(manual.slice(1, 5), (p) => `<p>${get(p)}</p>`)}
       <h3>${get(manual[5])}</h3><p>${get(manual[6])}</p>
       <h3>${L('Klávesy', 'Keys')}</h3>
       <dl>${joined(
         [
           ['1–7', L('Výber dielu', 'Pick part')],
           ['P / B / T', L('Napájanie / BIOS / záťaž', 'Power / BIOS / load')],
           ['X / V', L('Rozloženie / vodiče', 'Explode / wiring')],
           ['↑ ↓ ← →', L('Otočiť kameru', 'Rotate camera')],
           ['+ / − / 0', L('Detail / oddialiť / stred', 'Zoom in / out / reset')],
           ['Tab / Enter', L('Výber / potvrdenie', 'Select / confirm')],
           ['Esc', L('Zavrieť', 'Close')],
         ],
         ([k, l]) => field('shortcut', k, l),
       )}</dl>
       <p>${L(
         'Na dotykovej obrazovke potiahni dosku vodorovne. Kameru ovládajú aj šípky pri modeli.',
         'On touchscreens swipe horizontally across the board. The camera also has arrow controls.',
       )}</p>
       <p>${get(manual[7])}</p>
       <p>${L(
         'Samostatná webová hra vytvorená s pomocou AI. Pôvodný projekt CLOCKWORK v Unity je samostatné dielo.',
         'An AI-assisted browser companion. The original CLOCKWORK project in Unity is a separate work.',
       )}</p>
       <div class="actions">${txt('cancel', 'left', L('Späť k stolu', 'Back to bench'), '', 'action')}</div>
      </article>`;
      case 'results': {
        const next =
          ids.find((i) => i > s.id && !career.best[i - 1]) ?? ids.find((i) => !career.best[i - 1]);
        return `<div class="certificate">
       <div class="stamp">${progress === 8 ? L('Dielňa hotová', 'Shift complete') : L('PREVZATÉ', 'ACCEPTED')}</div>
       <h3>${pad(s.id)} / ${get(orders[s.id - 1][0])}</h3>
       <p>${get(orders[s.id - 1][2])}</p><dl>
       ${field('load', 'CPU', s.samples.at(-1).degrees + ' °C · ' + s.samples.at(-1).rpm + ' RPM')}
       ${field('rate', L('Zmeny / minimum', 'Changes / minimum'), s.changes + ' / ' + par(s))}
       ${field('assist', L('Rady', 'Hints'), s.helped.length)}
       ${field('grade', L('Body', 'Score'), score(s) + ' / 100')}
       ${field('total', L('Hotové zákazky', 'Delivered'), progress + ' / 8')}
       ${progress === 8 ? field('career', L('Súčet rekordov', 'Total best'), career.best.reduce((a, b) => a + b, 0) + ' / 800') : ''}</dl>
       <div class="actions">${txt('restart', 'retry', L('Opakovať', 'Replay'))}
       ${next ? txt('job:' + next, 'right', L('Ďalšia zákazka', 'Next order'), '', 'action') : txt('jobs', 'jobs', headings.jobs, '', 'action')}</div>
       </div>`;
      }
    }
  }
  function dialog(kind, s, options, career, flatForced) {
    return `<div class="panelHead"><h2 id="modalTitle">${headings[kind]}</h2>${button('cancel', 'close', L('Zavrieť okno', 'Close dialog'))}</div>
          <div class="modalBody">${dialogBody(kind, s, options, career, flatForced)}</div>`;
  }
  return {
    get,
    L,
    partLabel,
    header,
    ticket,
    meter,
    controls,
    keyboard,
    panel,
    dialog,
    describe,
    choice,
  };
}

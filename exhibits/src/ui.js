const symbols = {
  play: '<path d="M7.5 4.8 19 12 7.5 19.2Z" fill="currentColor"/>',
  pause: '<path d="M8.5 5.5v13m7-13v13" stroke-width="3.3"/>',
  wire: '<path d="M12 2.6 21 8v9l-9 5-9-5V8Z M3 8l9 5 9-5M12 13v9M3 8l9-5.4 9 5.4M3 17l9-4 9 4M12 2.6v10.3"/>',
  info: '<path d="M3 5h4m4 0h10M3 12h10m4 0h4M3 19h4m4 0h10"/><circle cx="9" cy="5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="19" r="2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.6 2.52c-1.6 1-1.6 1.15-1.6 2M12 17v.1"/>',
  reset: '<path d="M3 11V5m0 6h6M3.3 10A8.5 8.5 0 1 1 5 17"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  turn: '<path d="M8 5C4.4 6 2 7.7 2 10s4.5 5 10 5 10-2.8 10-5-2.4-4-6-5M9 12l3 3-3 3"/>',
  focus: '<path d="M3 9V4h5M3 15v5h5m8-16h5v5m0 6v5h-5"/><circle cx="12" cy="12" r="3"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
}

const button = (id, label, name, visible = false) => `
  <button type="button" id="${id}" title="${label}" aria-label="${label}">
    ${icon(name)}${visible ? '<span>' + label + '</span>' : ''}
  </button>`;

export function mount(viewer, { item, lang, id }, t) {
  const title = t(...item.title), alt = t(...item.alt);
  const control = t(...item.control);
  const drag = t('Ťahaním otáčaj', 'Drag to rotate');
  document.documentElement.lang = lang;
  document.title = title + ' · ' + item.game + ' · 3D';
  document.body.dataset.model = id;
  viewer.innerHTML = `
    <header>
      <h1><small>${item.game}</small>${title}</h1>
      <div class="tools">
        ${button('wire', t('Sieť', 'Wireframe'), 'wire', true)}
        ${button('info', t('Materiály', 'Materials'), 'info', true)}
        ${button('help', t('Ovládanie', 'Controls'), 'help')}
      </div>
    </header>
    <div id="stage">
      <canvas id="model" tabindex="0" role="application" aria-label="${title}. ${alt}" aria-describedby="instruction"></canvas>
      <p class="visually-hidden" id="instruction">${t(
        'Šípky otáčajú, plus a mínus menia mierku. Kláves Home obnoví pohľad. Medzerník spustí alebo pozastaví pohyb.',
        'Rotate with arrows and zoom with plus and minus. Home resets the view. Space plays or pauses motion.'
      )}</p>
      <p id="loading" role="status">${t('Načítavam model…', 'Loading model…')}</p>
    </div>
    <div id="viewbar">
      <nav aria-label="${t('Pohľad', 'Camera angle')}">
        ${icon('focus')}
        ${item.views.map(({ label }, i) => `<button data-view="${i}" aria-pressed="${i === 0}">${t(...label)}</button>`).join('')}
      </nav>
      <p id="hint">${icon('turn')}${drag}</p>
      <div class="scale" role="group" aria-label="${t('Priblíženie', 'Zoom')}">
        ${button('minus', t('Oddialiť', 'Zoom out'), 'minus')}
        <span id="zoom" aria-live="polite" aria-atomic="true">100 %</span>
        ${button('plus', t('Priblížiť', 'Zoom in'), 'plus')}
        ${button('reset', t('Obnoviť pohľad', 'Reset view'), 'reset')}
      </div>
    </div>
    <footer>
      ${button('play', t('Prehrať pohyb', 'Play motion'), 'play')}
      <label for="pose">${control}</label>
      <input id="pose" type="range" min="${item.min}" max="${item.max}" value="${item.initial}">
      <span class="readout" id="value"></span>
    </footer>
    <aside id="panel" hidden aria-labelledby="inspector">
      <div class="caption">
        <h2 id="inspector">${t('Materiály', 'Materials')}</h2>
        ${button('close', t('Zavrieť materiály', 'Close materials'), 'close')}
      </div>
      <dl class="counts">
        <div><dt>${t('Trojuholníky', 'Triangles')}</dt><dd id="triangles"></dd></div>
        <div><dt>${t('Vrcholy', 'Vertices')}</dt><dd id="vertices"></dd></div>
        <div><dt>${t('Siete', 'Meshes')}</dt><dd id="meshes"></dd></div>
        <div><dt>${t('Materiály', 'Materials')}</dt><dd id="materials"></dd></div>
      </dl>
      <p class="note">${t('Vyber povrch na modeli alebo v zozname.', 'Pick a surface on the model or use the list.')}</p>
      <div class="picker">
        <span id="swatch"></span>
        <select id="paint" aria-label="${t('Vybraný materiál', 'Selected material')}"></select>
      </div>
      <dl class="finish">
        <div><dt>${t('Farba', 'Colour')}</dt><dd id="hex"></dd></div>
        <div><dt>${t('Kovovosť', 'Metallic')}</dt><dd id="metal"></dd></div>
        <div><dt>${t('Drsnosť', 'Roughness')}</dt><dd id="rough"></dd></div>
      </dl>
      <label class="solo"><input type="checkbox" id="solo">${t('Len tento materiál', 'Only this material')}</label>
    </aside>
    <dialog aria-labelledby="directions" id="manual">
      <div class="caption">
        <h2 id="directions">${t('Ovládanie', 'Controls')}</h2>
        ${button('dismiss', t('Zavrieť', 'Close'), 'close')}
      </div>
      <p>${t(
        'Ťahaním otoč model. Kliknutím na povrch zistíš jeho materiál. Potom môžeš približovať kolieskom alebo dvoma prstami.',
        'Drag to rotate. Select a surface to inspect its material. Once focused, zoom with the wheel or pinch with two fingers.'
      )}</p>
      <p>${t(
        'Po priblížení posuň model dvoma prstami alebo podrž Shift a ťahaj. Posuvníkom nastavíš polohu aj bez prehrávania.',
        'When zoomed in, pan with two fingers or Shift and drag. Scrub the slider to set a pose without playing.'
      )}</p>
      <h3>${t('Klávesnica v 3D zobrazení', 'Keyboard in the 3D view')}</h3>
      <dl>
        <div><dt>${t('Otáčať', 'Rotate')}</dt><dd>← ↑ ↓ →</dd></div>
        <div><dt>${t('Posúvať', 'Pan')}</dt><dd>Shift + ← ↑ ↓ →</dd></div>
        <div><dt>${t('Mierka', 'Zoom')}</dt><dd>+ / −</dd></div>
        <div><dt>${t('Obnoviť pohľad', 'Reset view')}</dt><dd>Home</dd></div>
        <div><dt>${t('Sieť / materiály', 'Wireframe / materials')}</dt><dd>W / I</dd></div>
        <div><dt>${t('Prehrať / pauza', 'Play / pause')}</dt><dd>${t('Medzerník', 'Space')}</dd></div>
      </dl>
      <a href="?model=${id}&amp;lang=${t('en', 'sk')}" lang="${t('en', 'sk')}">${t('English', 'Slovenčina')}</a>
    </dialog>
  `;
}

export function fallback(viewer, { item, id }, t, reason) {
  const title = t(...item.title);
  viewer.className = 'still';
  viewer.innerHTML = `
    <header><h1><small>${item.game}</small>${title}</h1></header>
    <img alt="${t(...item.alt)}" src="./${id}.webp">
    <footer role="status">
      <p>${reason === 'webgl' ? t('WebGL 2 nie je k dispozícii. Vidíš statický náhľad.', 'WebGL 2 is unavailable. Showing a still preview.')
      : t('Model sa nepodarilo zobraziť v 3D.', 'The 3D view could not be displayed.')}</p>
      <button id="retry">${t('Skúsiť znova', 'Try again')}</button>
    </footer>`;
  viewer.querySelector('#retry').onclick = () => location.reload();
}

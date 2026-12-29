// Rebuild the static, bilingual film pages in the public portfolio.
// Syntax: node scripts/studio.mjs [output folder] [folder with the new MP4]
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import plans from './film-plan.cjs';

const root = fileURLToPath(new URL('../public/studio/', import.meta.url));
const dest = process.argv[2] ? path.resolve(process.argv[2]) : root;
const film = 'ivan-beneda-games.mp4';
const size = (await stat(path.join(process.argv[3] || root, film))).size;
const site = 'https://ivan-beneda.vezen.chatgpt.site/';
const { shots, captions: vtt } = plans.timeline('studio');

const paths = {
  play: 'M8 4 21 12 8 20Z',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  external: 'M5 19 19 5M6 5h13v13',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-9-9c-5 6-5 12 0 18 5-6 5-12 0-18Z',
  sheet: 'M6 2h8l5 5v15H5V2ZM14 2v6h5M9 13h6m-6 4h6',
  box: 'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
  more: 'M5 9l7 7 7-7',
};
const icon = (name) =>
  `<svg width="20" height="20" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const esc = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const clock = (t) => '0:' + String(t).padStart(2, '0');

async function save(rel, text) {
  const filename = path.join(dest, rel);
  const old = await readFile(filename, 'utf8').catch((e) => {
    if (e.code !== 'ENOENT') throw e;
  });
  if (old === text) return;
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, text);
  if ((await readFile(filename, 'utf8')) !== text) throw Error('Failed to verify ' + rel);
}

function render(en) {
  const t = (sk, english) => (en ? english : sk);
  const lang = t('sk', 'en');
  const dir = t('', '../'),
    home = dir + '../';
  const langUrl = t('en/index.html', '../index.html');
  const title = t('Osem hier za 48 sekúnd', 'Eight games in 48 seconds');
  const desc = t(
    'S Pipom nad oblaky, s teodolitom k plesu a s A79 do boxov. Osem záberov z hrania s odkazmi na hry, modely a zdrojové súbory.',
    'Fly with Pip, survey a mountain lake and take the A79 into the pits. Eight gameplay clips with links to games, models and source code.',
  );
  const url = site + 'studio/' + t('', 'en/');
  const art = site + 'og/view-gamedev-' + lang + '.jpg';
  const alt = t(
    'Vývoj hier. Postava z Numerionu, robot Pip z Copperwake a električka zo Snowline 47.',
    'Game development. A character from Numerion, Pip from Copperwake and the Snowline 47 tram.',
  );
  const collection = site + '?' + t('', 'lang=en&') + 'view=gamedev';
  const project = (id) => esc(site + '?p=' + id + t('', '&lang=en'));
  const file = dir + film;
  const sizeText = (size / 1e6).toFixed(1).replace('.', t(',', '.')) + ' MB';
  const toc = shots
    .map(
      ([time, id, name, engine, sk, eng], k) => `<li>
 <a class="chapter" href="${project(id)}" data-time="${time}" data-description="${esc(t(sk, eng))}" data-name="${esc(name)}">
   <img alt="" width="96" height="54" src="${dir}thumbs/${id}.webp">
   <span><b>${esc(name)}</b><small>${esc(engine)}</small></span>
   <span class="time">${icon('play')}${clock(time)}</span>
 </a>
</li>`,
    )
    .join('\n');
  const transcript = shots
    .map(
      ([time, id, name, engine, sk, eng]) =>
        `<li><a href="${project(id)}">${clock(time)} · ${esc(name)}</a> ${esc(t(sk, eng))}</li>`,
    )
    .join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0c101c">
  <title>${title} · Ivan Beneda</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="sk" href="${site}studio/">
  <link rel="alternate" hreflang="en" href="${site}studio/en/">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${t('sk_SK', 'en_GB')}">
  <meta property="og:site_name" content="Ivan Beneda">
  <meta property="og:title" content="${title} · Ivan Beneda">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${art}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title} · Ivan Beneda">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${art}">
  <meta name="twitter:image:alt" content="${alt}">
  <link rel="icon" href="${home}favicon.svg">
  <link rel="stylesheet" href="${dir}studio.css">
  <script defer src="${dir}player.js"></script>
</head>
<body>
  <a class="skip" href="#film">${t('Preskočiť na video', 'Skip to film')}</a>
  <header>
    <div class="wrap">
      <a class="brand" href="${site}${t('', '?lang=en')}"><img src="${home}favicon.svg" alt="" width="32" height="32">Ivan Beneda</a>
      <nav aria-label="${t('Odkazy', 'Links')}">
        <a class="catalogue" href="${esc(collection)}#projekty">${t('Hry a nástroje', 'Games and tools')}</a>
        <a href="https://github.com/Ivan-Beneda/portfolio">GitHub ${icon('external')}</a>
        <a class="lang" href="${langUrl}" lang="${t('en', 'sk')}" hreflang="${t('en', 'sk')}" aria-label="${t('EN · English', 'SK · Slovenčina')}">${icon('globe')}${t('EN', 'SK')}</a>
      </nav>
    </div>
  </header>
  <main class="wrap">
    <div class="headline">
      <h1>${title}</h1>
      <a class="download" href="${file}" download="Ivan-Beneda-Games.mp4">${icon('download')}${t('Stiahnuť video', 'Download film')} <span>${sizeText}</span></a>
    </div>
    <div class="screening">
      <section id="film" aria-label="${t('Herný zostrih', 'Gameplay reel')}">
        <div class="stage">
          <video width="1280" height="800" controls playsinline preload="none" poster="${dir}poster.webp" aria-label="${title}" src="${file}">
            <track kind="captions" label="${t('Slovenčina', 'English')}" srclang="${lang}" src="${dir}film.${lang}.vtt">
            <track kind="captions" label="${t('English', 'Slovenčina')}" srclang="${t('en', 'sk')}" src="${dir}film.${t('en', 'sk')}.vtt">
            <a href="${file}">${t('Otvoriť video', 'Open video')}</a>
          </video>
          <button class="launch" type="button" hidden>${icon('play')}${t('Prehrať zostrih', 'Play reel')}<span>0:48</span></button>
        </div>
        <p class="status" role="status"></p>
        <div class="now" hidden>
          <div><h2>${shots[0][2]}</h2><p>${shots[0][en ? 5 : 4]}</p></div>
          <a class="open" href="${project(shots[0][1])}">${t('Otvoriť projekt', 'Open project')} ${icon('arrow')}</a>
        </div>
      </section>
      <section class="list" aria-label="${t('Hry v zostrihu', 'Games in the reel')}">
        <ol>${toc}</ol>
      </section>
    </div>

    <div class="more">
      <details>
        <summary>${t('Obsah videa a odkazy', 'Film description and links')} ${icon('more')}</summary>
        <p>${t('Herné zábery sprevádza hudba bez hovoreného slova. Na konci nájdeš adresu portfólia a odkaz na GitHub.', 'An instrumental score accompanies the gameplay. The film ends with the portfolio address and a GitHub link.')}</p>
        <ol>${transcript}</ol>
      </details>
      <p>${t('V Medzníku je upravený výrez terénu z', 'Medzník uses terrain adapted from')} <a href="https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/">DMR 5.0 © ÚGKK SR</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). ${t('V hre sa mení mierka a tvar brehu. Pribudli chodníky, pleso a skaly.', 'The game changes the scale and the shoreline and adds trails, a lake and rock formations.')}</p>
      <p>${t('Hry a zostrih vznikli s pomocou AI. Hudbu vytvoril nástroj Sound.', 'The games and editing were AI-assisted. The instrumental score was generated with Sound.')}</p>
    </div>
    <footer>
      <a href="${esc(collection)}#projekty">${t('Všetky hry a nástroje', 'All games and tools')} ${icon('arrow')}</a>
      <a href="${esc(collection)}#modely">${icon('box')} ${t('3D modely', '3D models')}</a>
      <a href="${home}Ivan-Beneda-Portfolio-${lang}.pdf" type="application/pdf">${icon('sheet')} ${t('Prehľad hier', 'Game portfolio')} · PDF</a>
      <a href="${home}Ivan-Beneda-Game-Dev-${lang}.pdf" type="application/pdf">${icon('sheet')} ${t('Ako fungujú hry', 'Inside five games')} · PDF</a>
    </footer>
  </main>
</body>
</html>
`;
}
for (const en of [false, true]) {
  await save(en ? 'en/index.html' : 'index.html', render(en));
  await save(en ? 'film.en.vtt' : 'film.sk.vtt', vtt(en));
}

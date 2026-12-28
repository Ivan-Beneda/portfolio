// Rebuild the static, bilingual film pages in the public portfolio.
// Syntax: node scripts/studio.mjs [output folder] [folder with the new MP4]
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/studio/', import.meta.url));
const dest = process.argv[2] ? path.resolve(process.argv[2]) : root;
const film = 'ivan-beneda-games.mp4';
const size = (await stat(path.join(process.argv[3] || root, film))).size;
const site = 'https://ivan-beneda.vezen.chatgpt.site/';
const shots = [
  [
    0,
    'copperwake',
    'Copperwake',
    'Unreal Engine 5.9 · C++',
    'Pip sa odrazí nad oblakmi a cestou za veľrybou zažne dva lampáše.',
    'Pip leaps above the clouds, lighting two lanterns as he follows the whale.',
  ],
  [
    6,
    'tideglass',
    'Tideglass',
    'Unity 6 · C#',
    'V Dvore orchideí sa po skúške otočia posledné kanály. Voda zaplní všetkých 25 polí.',
    'After a trial run in Orchid Court, one last turn sends water to all 25 tiles.',
  ],
  [
    12,
    'vetrisko',
    'Vetrisko',
    'Unity 6 · UI Toolkit',
    'Z dediny vedie cesta do priesmyku. Červené čiary ukážu, kam vyrazí mosadzný jeleň.',
    'The village road leads to the pass. Red lines mark where a brass stag is about to charge.',
  ],
  [
    18,
    'snowline-47',
    'Snowline 47',
    'Godot 4.7 · GDScript',
    'Linka 47 prejde za svitania po moste a zastaví v Dolinkách.',
    'At dawn, tram 47 crosses a bridge and pulls into Dolinky.',
  ],
  [
    24,
    'sachta',
    'Šachta',
    'Unreal Engine 5.9 · C++',
    'Podzemný vozík vbehne do tunela. Pri východe čaká mechanický strážca.',
    'A mine cart rattles through a tunnel. A mechanical guard waits at the other end.',
  ],
  [
    30,
    'priehrada',
    'Priehrada',
    'Godot 4.7 · GDScript',
    'Hliadka mieri na stroje okolo Strážcu. Ručička na zbrani sleduje teplotu.',
    'The patrol targets the Guardian’s escorts. A needle on the weapon tracks its temperature.',
  ],
  [
    36,
    'bellwood',
    'Bellwood',
    'Canvas 2D · TypeScript',
    'Mila zbiera hviezdy na brode. Na ďalšom javisku prepína medzi dňom a nocou.',
    'Mila collects stars at the ford. On the next stage she switches between day and night.',
  ],
  [
    40,
    'solstice-drift',
    'Solstice Drift',
    'Three.js · WebGL',
    'V tieni zatmenia Meridian prerazí obranu jadra.',
    'Under the eclipse, Meridian breaks through the core’s defences.',
  ],
];
const dialogue = [
  [0.1, 2.95, '[Hudba] Pip zažne prvý lampáš.', '[Music] Pip lights the first lantern.'],
  [3.05, 5.91, 'Za druhým sa stočí doľava.', 'He banks left towards the second.'],
  [6.1, 8.94, 'Skúška zavlaží dvadsať polí.', 'A trial run waters twenty tiles.'],
  [9.05, 11.92, 'Po otočení je voda na všetkých 25.', 'One turn brings water to all 25.'],
  [12.05, 13.97, 'Z dediny do priesmyku.', 'From village to mountain pass.'],
  [
    14.06,
    17.92,
    'Červené čiary varujú pred útokom jeleňa.',
    'Red lines warn of the stag’s charge.',
  ],
  [18.12, 20.87, 'Električka 47 prechádza cez most.', 'Tram 47 crosses the bridge.'],
  [20.99, 23.86, 'V Dolinkách už svitá.', 'Day breaks over Dolinky.'],
  [24.08, 27.7, 'Z kabíny vozíka vidno koľaje v bani.', 'Rails run ahead of the mine cart.'],
  [27.82, 29.88, 'Strážca v ceste.', 'A guard blocks the way.'],
  [30.08, 32.85, 'Nad dvorom sa vznáša Strážca.', 'The Guardian hovers over the yard.'],
  [32.95, 35.9, 'Sprievodné stroje kryjú jeho jadro.', 'Escorts shield its core.'],
  [36.06, 38.44, 'Mila zbiera hviezdy na brode.', 'Mila gathers stars at the ford.'],
  [38.5, 39.96, 'Padá súmrak.', 'Dusk falls.'],
  [
    40.06,
    44.38,
    'Meridian pod zatmením prestrelí ochranu jadra.',
    'Beneath the eclipse, Meridian shoots through the core’s shield.',
  ],
  [
    44.57,
    47.79,
    '[Hudba doznieva] Ivan Beneda · Portfólio hier',
    '[Music fades] Ivan Beneda · Games portfolio',
  ],
];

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
const stamp = (t) => '00:00:' + t.toFixed(3).padStart(6, '0');
const vtt = (en) =>
  'WEBVTT\n\n' +
  dialogue
    .map(
      ([start, end, sk, eng]) =>
        stamp(start) +
        ' --> ' +
        stamp(end) +
        ((start >= 6 && start < 12) || (start >= 36 && start < 40) ? ' line:12%' : ' line:70%') +
        '\n' +
        (en ? eng : sk),
    )
    .join('\n\n') +
  '\n';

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
    'Preleť s Pipom ponad oblaky, vyskúšaj podzemnú dráhu a nájdi cestu k jadru. Osem krátkych ukážok s odkazmi na hry, modely a zdrojové súbory.',
    'Glide above the clouds, ride a mine cart and break through a core’s shield. Eight gameplay clips with links to the games, models and source code.',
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
          <button class="launch" type="button" hidden>${icon('play')}${t('Prehrať', 'Play')}<span>0:48</span></button>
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
      <p>${t('Hry a zostrih vznikli s pomocou AI. Hudbu vytvoril nástroj Sound.', 'The games and editing were AI-assisted. The instrumental score was generated with Sound.')}</p>
    </div>
    <footer>
      <a href="${esc(collection)}#projekty">${t('Všetky hry a nástroje', 'All games and tools')} ${icon('arrow')}</a>
      <a href="${esc(collection)}#modely">${icon('box')} ${t('3D modely', '3D models')}</a>
      <a href="${home}Ivan-Beneda-Portfolio-${lang}.pdf" type="application/pdf">${icon('sheet')} ${t('Prehľad hier', 'Game portfolio')} · PDF</a>
      <a href="${home}Ivan-Beneda-Game-Dev-${lang}.pdf" type="application/pdf">${icon('sheet')} ${t('Ako fungujú hry', 'Inside four games')} · PDF</a>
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

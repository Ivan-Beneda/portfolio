// Rebuild the static, bilingual film pages in the public portfolio.
// The only optional argument is an alternate output directory for a build check.
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/studio/', import.meta.url));
const dest = process.argv[2] ? path.resolve(process.argv[2]) : root;
const film = 'ivan-beneda-games.mp4';
const size = (await stat(path.join(root, film))).size;
const site = 'https://ivan-beneda.vezen.chatgpt.site/';
const shots = [
  [
    0,
    'copperwake',
    'Copperwake',
    'Unreal Engine 5.9 · C++',
    'Pip preletí zlatým kruhom a zloží krídla.',
    'Pip flies through a golden ring and folds his wings.',
  ],
  [
    6,
    'numerion',
    'Numerion',
    'Unity · C#',
    'Postava prechádza námestím k akadémii a jej hodinám.',
    'A character crosses the square towards the academy clock.',
  ],
  [
    12,
    'solstice-drift',
    'Solstice Drift',
    'Three.js · WebGL',
    'Pilot uhýba pred prekážkou a preletí cez bránu v kaňone.',
    'The pilot steers around an obstacle and through the canyon gate.',
  ],
  [
    18,
    'tideglass',
    'Tideglass',
    'Unity 6 · C#',
    'Dve otočenia prepoja kanály. Voda sa dostane na každý ostrov.',
    'Two turns connect the canals. Water reaches every island.',
  ],
  [
    24,
    'bellwood',
    'Bellwood',
    'TypeScript · Canvas 2D',
    'Mila sa vracia k starej mame. Môže sa opýtať na zvonicu alebo na mamu.',
    'Mila returns to her grandmother. She can ask about the bell tower or her mother.',
  ],
  [
    30,
    'harbor-shift',
    'Harbor Shift',
    'Unreal Engine 5.8 · C++',
    'Žeriav najskôr odloží náklad bokom. Na zoradenie stačia tri ťahy.',
    'The crane sets a container aside. Three moves solve the shift.',
  ],
  [
    36,
    'snowline-47',
    'Snowline 47',
    'Godot 4.7 · GDScript',
    'Električka vezie poštu. Ela ponúkne výber medzi listami a krehkým balíkom.',
    'The tram carries the post. Ela offers a choice between letters and a fragile parcel.',
  ],
];
const dialogue = [
  [0.12, 2.85, '[Hudba] Pip sa odrazí z plošiny.', '[Music] Pip leaps from a platform.'],
  [
    2.95,
    5.86,
    'Preletí zlatým kruhom a zloží krídla.',
    'He glides through a ring and folds his wings.',
  ],
  [6.1, 8.88, 'Numerion. Cesta na námestie.', 'Numerion. A path leads to the square.'],
  [
    8.94,
    11.86,
    'Za fontánou vidno hodiny akadémie.',
    'The academy clock rises behind the fountain.',
  ],
  [12.1, 14.88, 'Lietadlo letí nízko nad vodou.', 'The plane flies low over the water.'],
  [15, 17.92, 'Medzi bralami sa otáča brána.', 'A gate rotates between the cliffs.'],
  [
    18.12,
    20.78,
    'Prvý kanál privedie vodu na päť ostrovov.',
    'The first canal brings water to five islands.',
  ],
  [20.9, 23.91, 'Druhé otočenie prepojí zvyšné štyri.', 'A second turn connects the last four.'],
  [24.08, 26.49, 'Mila beží za starou mamou.', 'Mila runs back to her grandmother.'],
  [
    26.58,
    29.89,
    'Opýta sa na zvonicu alebo na mamu?',
    'Will she ask about the bell tower or her mother?',
  ],
  [
    30.11,
    32.86,
    'Žeriav presúva kontajnery medzi mólami.',
    'The crane moves containers between piers.',
  ],
  [32.95, 35.9, 'Na dokončenie zmeny stačia tri ťahy.', 'Three moves complete the shift.'],
  [
    36.08,
    39.88,
    'Linka 47 vezie list cez zasnežený les.',
    'Line 47 carries a letter through a snowy forest.',
  ],
  [40.02, 41.96, 'Dva listy alebo balík?', 'Two letters or a parcel?'],
  [42.07, 43.91, 'Zastávka Hvezdáreň.', 'The Observatory stop.'],
  [44.21, 47.73, '[Hudba doznieva] Ivan Beneda.', '[Music fades] Ivan Beneda.'],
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
        ((start >= 24 && start < 30) || (start >= 40 && start < 42) ? ' line:11%' : ' line:72%') +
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
  const title = t('Sedem hier za 48 sekúnd', 'Seven games in 48 seconds');
  const desc = t(
    'Od námestia v Numerione po horskú električku v Snowline 47. Zostrih siedmich hier s odkazmi na hry, 3D modely a technické poznámky.',
    'From the town square in Numerion to a mountain tram in Snowline 47. A short film with links to seven games, 3D models and technical notes.',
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
          <video width="1280" height="800" controls playsinline preload="none" poster="${home}copperwake.webp" aria-label="${title}" src="${file}">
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
        <p>${t('Zábery z hier sprevádza hudba bez hovoreného slova. Zostrih končí pri táboráku v horách.', 'Music accompanies gameplay without narration. The film ends by a campfire in the mountains.')}</p>
        <ol>${transcript}</ol>
      </details>
      <p>${t('Nové prototypy označené vo videu vznikli s pomocou AI.', 'The new prototypes labelled in the film were created with AI assistance.')}</p>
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

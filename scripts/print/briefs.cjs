// Public copy. Direct links use the same language as the document.
async function brief(ctx, data) {
  const { t, sk, base, git, view, repo, esc, anchor, code, list, detail, picture } = ctx;
  const ink = data.name;
  const cards = [];
  for (const [i, [name, tag, id, key, body, items]] of data.entries.entries()) {
    const lead = i === 0;
    const label = `<div class="kicker">${esc(tag)}</div>`;
    const title = `<h2>${esc(name)}</h2>`;
    cards.push(`<section class="${lead ? 'feature' : 'item'}">
    ${await picture(id, key, lead ? 1060 : 720)}
    <div class="copy">
      ${lead ? label + title : `<div class="subhead">${title}${label}</div>`}
      <p>${esc(body)}</p>${list(items)}
    </div>
    </section>`);
  }
  return {
    label: ink,
    pages: [
      `<article class="${data.cls}">
  <div data-flow>
   <div class="nameplate">
     <span>${esc(ink)}</span>
     ${anchor(base + t('', '?lang=en'), 'ivan-beneda.vezen.chatgpt.site')}
     ${anchor(git, 'github.com/Ivan-Beneda')}
   </div>
   <header class="intro">
    <div><h1>Ivan Beneda</h1><p>${esc(data.deck)}</p></div>
    ${code(...data.qr)}
   </header>
   ${cards.join('')}
   <aside class="related"><h3>${esc(data.more)}</h3>${list(data.links)}</aside>
  </div>
  <footer>
    <p>${esc(data.credit)}</p>
    <div>${anchor(repo('portfolio'), t('Zdroj portfólia', 'Portfolio source'))}<br>${t('December 2026', 'December 2026')}</div>
  </footer>
 </article>`,
    ],
  };
}

function Apps(ctx) {
  const { t, detail, view, play, repo, release } = ctx;
  return brief(ctx, {
    cls: 'apps',
    name: t('Aplikácie a weby', 'Applications and websites'),
    deck: t(
      'Študujem aplikovanú informatiku na UCM v Trnave. Pri vývoji aplikácií ma zaujíma, čo sa stane, keď dvaja ľudia zmenia tie isté údaje.',
      'I study Applied Computer Science at UCM in Trnava. I am interested in how applications handle two people changing the same record.',
    ),
    qr: [view('apps'), t('Otvoriť výber', 'Open the collection')],
    entries: [
      [
        'Montio',
        t('Kontrola odmien', 'Claim review'),
        'montio-workflow',
        'exceptions',
        t(
          'V denníku aj na výpise je 255 €. Vo výpise sa však položka #005 opakuje a #006 chýba. Samostatná simulácia odhalí obe chyby. Pôvodný projekt využíva FastAPI a SQLite.',
          'The ledger and the statement both show €255. The statement lists item #005 twice and omits #006. A standalone simulation flags both errors. The original project uses FastAPI and SQLite.',
        ),
        [
          [t('Skontrolovať výpis', 'Check the statement'), detail('montio-workflow')],
          [t('Kód ukážky', 'Demo code'), repo('montio-workflow')],
        ],
      ],
      [
        'Výjazd',
        'Python · SQLite · D1',
        'vyjazd',
        'budget',
        t(
          'Pri limite 60 minút navyše zostane jeden zásah v poradovníku. Pri 76 minútach sa do trasy zmestia všetky štyri. Server potvrdí rozpis a rezerváciu dielov v jednej transakcii.',
          'With 60 extra minutes on the road, one call still has to wait. At 76 minutes, all four fit. The server confirms the crew schedule and reserves the necessary parts in one transaction.',
        ),
        [
          [t('Porovnať trasy', 'Compare routes'), detail('vyjazd')],
          [t('Testy plánu', 'Scheduling tests'), repo('vyjazd', 'docs/VERIFY.md')],
          ['Windows', release('vyjazd')],
        ],
      ],
      [
        'Dvorná',
        'Java 21 · SQLite · D1',
        'dvorna',
        'move',
        t(
          'V teste sa 24 klientov pokúsilo presunúť rezerváciu na rovnaký čas. Voľný termín získal jeden z nich. Zvyšným 23 zostali pôvodné rezervácie.',
          'In a concurrency test, 24 clients tried to move their bookings to the same time. One secured the new slot. The other 23 kept their original bookings.',
        ),
        [
          [t('Zmeniť termín', 'Reschedule a session'), detail('dvorna')],
          [t('Test v Jave', 'Java test'), repo('dvorna', 'tests/StudioTest.java')],
        ],
      ],
      [
        'Dielňa',
        'Python · SQLite · PDF',
        'dielna',
        'versions',
        t(
          'Knižnica s dyhou vyjde po zľave o 58,19 € lacnejšie. Obe ponuky majú vlastnú históriu. Úprava nového variantu nezmení schválenú cenu. K zákazke sa dá vytlačiť aj kontrolný list.',
          'The veneer option saves €58.19 after discounts. Each bookcase quote has its own history. Editing a new version keeps the approved price intact. A printable checklist helps with handover.',
        ),
        [
          [t('Porovnať ponuky', 'Compare quotes'), detail('dielna')],
          [t('Program pre Windows', 'Windows release'), release('dielna')],
        ],
      ],
    ],
    more: t('Ďalšie nástroje', 'More tools'),
    links: [
      [t('Atlas Forge pre web', 'Atlas Forge for web'), detail('atlas-forge')],
      [t('Atlas Forge pre Windows', 'Atlas Forge for Windows'), release('atlas-forge')],
      ['Réžia', detail('rezia')],
      ['Výdajňa', detail('vydajna')],
      ['Kolobeh', detail('kolobeh')],
      [t('Všetky programy', 'All downloads'), view('windows')],
    ],
    credit: t(
      'Verejné ukážky vznikli s podporou AI. Všetky zákazky a platby sú vymyslené. Montio neposiela peniaze ani údaje zo skutočných účtov.',
      'These public demos were developed with AI assistance. All jobs and payments are fictional. The Montio demo uses no real accounts and sends no money.',
    ),
  });
}

function Portfolio(ctx) {
  const { t, base, detail, view, watch, repo, release } = ctx;
  const studio = base + t('studio/', 'studio/en/');
  return brief(ctx, {
    cls: 'games',
    name: t('Herné portfólio', 'Game portfolio'),
    deck: t(
      'Študujem aplikovanú informatiku na UCM v Trnave. Hľadám stáž alebo juniorskú pozíciu v hernom tíme. Zaujíma ma programovanie herných mechaník a meranie výkonu.',
      'I study Applied Computer Science at UCM in Trnava. I am looking for an internship or junior role in gameplay programming, with an interest in performance measurement.',
    ),
    qr: [studio, t('8 hier za 48 s', '8 games in 48 s')],
    entries: [
      [
        'Vetrisko',
        'Unity 6 · C# · UI Toolkit',
        'vetrisko',
        'light-cover',
        t(
          'V jednej z 13 úloh stráži sklenený mlok poslednú šošovku. Ada má na zásah do odkrytého rebra osem sekúnd, v režime Príbeh trinásť. Rozsvieti lampu pri ceste alebo na prievoze?',
          'In one of 13 quests, a glass newt guards the last lens. Ada has eight seconds to hit an exposed rib, or thirteen in Story mode. Will she light the road or the ferry?',
        ),
        [
          [t('Spustiť RPG', 'Play the RPG'), detail('vetrisko')],
          [t('Súboj a testy', 'Combat and tests'), repo('vetrisko', 'docs/LIGHT.md', 'v1.3.0')],
          ['Windows', release('vetrisko')],
        ],
      ],
      [
        'Protisvit',
        'Unreal Engine 5.9 · C++',
        'protisvit',
        'reflection',
        t(
          'Jediný záblesk odrazí strelu aj rozsvieti prijímač. Pri meraní v editore prekročilo 16,67 ms všetkých 123 krokov s požiadavkou na zápis PNG. Bez nej limit prekročil jeden z nich.',
          'One flash can deflect a shot and light a receiver. In an editor test, all 123 frames with a PNG capture request exceeded 16.67 ms. Only one matched frame did so with capture off.',
        ),
        [
          [t('Hra a záznam', 'Game and footage'), detail('protisvit')],
          [t('Šesť meraní', 'Six runs'), repo('protisvit', 'Docs/FrameTime.md')],
          ['Windows', release('protisvit')],
        ],
      ],
      [
        'Numerion',
        t('Unity · C# · výprava', 'Unity · C# · adventure'),
        'numerion',
        'cover',
        t(
          'Na ostrovoch čakajú matematické úlohy. Terénny denník započíta prvú návštevu iba raz. Čítanie učebnice zaeviduje až po návšteve príslušného ostrova.',
          'Each island has a maths challenge. The field journal counts a first visit only once. Reading the textbook counts only after visiting the corresponding island.',
        ),
        [
          [t('Terénny denník', 'Field journal'), detail('numerion')],
          [
            t('Kód a testy v C#', 'C# code and tests'),
            'https://github.com/UCM-MS/Amogus67-Numerion/commit/b837448bc91d2d6e1741629cbfbd188fbbc2d052',
          ],
        ],
      ],
      [
        'NaniteBench',
        t('Unreal Engine 5.7.4 · meranie', 'Unreal Engine 5.7.4 · profiling'),
        'frame',
        'median',
        t(
          'V bakalárskom projekte porovnávam 120 meraní zo štyroch scén. V scéne S1 pri 1080p bol čas GPU s Nanite o 17,8 % kratší než s klasickými LOD. Celá snímka trvala o 42,2 % dlhšie.',
          'My bachelor’s project compares 120 measurements in four scenes. At 1080p in scene S1, Nanite cut GPU time by 17.8% compared with conventional LODs, while total frame time rose by 42.2%.',
        ),
        [
          [t('Porovnať grafy', 'Compare plots'), detail('frame')],
          [t('Metodika merania', 'Method and data'), repo('portfolio', 'BENCHMARK.md')],
        ],
      ],
    ],
    more: t('Ďalšie hry a nástroje', 'More games and tools'),
    links: [
      ['Medzník', detail('medznik')],
      [t('Zimný premer', 'Winter survey'), watch(t('medznik', 'medznik-en'))],
      ['Tideglass', detail('tideglass')],
      [t('Kanály v C#', 'Canals in C#'), repo('tideglass', 'Assets/Tideglass/Canals.cs')],
      ['Harbor Shift', detail('harbor-shift')],
      [t('Žeriav v C++', 'Crane logic in C++'), repo('harbor-shift', 'Source/HarborShift/Yard.h')],
      ['Snowline 47', detail('snowline-47')],
      ['Ink Trail', detail('ink-trail')],
      [t('Video 60 s', '60 s reel'), base + 'showreel.mp4'],
      [t('Všetky hry', 'All games'), view('games')],
    ],
    credit: t(
      'Vetrisko, Protisvit, portfólio a projekty v spodnom výbere vznikli s podporou AI. Zábery pochádzajú zo spustených hier a aplikácií.',
      'Vetrisko, Protisvit, this portfolio and the additional projects below the main selection were developed with AI assistance. All captures come from running builds.',
    ),
  });
}

module.exports = { Apps, Portfolio, ...require('./civic.cjs'), ...require('./games.cjs') };

import { labs } from './labs.js';
import { browserFilm } from './films.js';
export const repo = 'https://github.com/Ivan-Beneda/portfolio';
export const contribution =
  'https://github.com/UCM-MS/Amogus67-Numerion/commit/b837448bc91d2d6e1741629cbfbd188fbbc2d052';
const archive = (t) => [
  {
    id: 'ember',
    title: 'Ember Run',
    type: 1,
    tech: ['TypeScript', 'Canvas 2D'],
    file: 'lib/campaigns.ts',
    ...browserFilm('ember'),
    role: t('Vývoj s podporou AI · 12/2026', 'AI-assisted development · 12/2026'),
    desc: t(
      'Vietor zhasil ohne pri trati. Na siedmich hliadkach skáč cez priepasti, podliezaj trámy a rozsvieť lampáše.',
      'The trackside fires have gone out. Jump gaps, slide under beams and light the lamps on seven patrols.',
    ),
    detail: t(
      'V Hliadke ťa čakajú dve rázcestia. Na každom úseku nájdi tri lampáše. Po páde sa môžeš vrátiť k vlajke, na tretiu hviezdu však musíš prebehnúť celý úsek naraz. Súťaž meria samostatný 55-sekundový beh. V tréningu uvidíš dráhu skoku a klávesom Z vrátiš čas o dve sekundy. Vlastnú postavu si môžeš nakresliť v Pixel Forge.',
      'Patrol branches twice on the way to the last bridge. Find three lamps per leg. You can resume at a flag after a fall, but a third star requires a clean run. Ranked is a separate 55-second sprint. Practice previews the jump arc and Z rewinds two seconds. Draw a custom runner in Pixel Forge.',
    ),
    note: t(
      'Prvá hliadka od štartu po cieľ. Klávesové vstupy sú načasované. Zvuky pochádzajú z hry.',
      'The first patrol from start to finish, with timed keyboard input and game audio.',
    ),
  },
  {
    id: 'numerion',
    title: 'Numerion',
    type: 1,
    tech: ['Unity', 'C#', 'Web'],
    year: '11/2026',
    source: contribution,
    ...browserFilm('numerion'),
    companion: {
      title: t('Hviezdny atlas', 'Star Atlas'),
      tech: 'SVG',
      poster: '/screens/numerion/atlas.webp',
    },
    live: 'https://lumen-kroniky-poznania.vezen.chatgpt.site',
    role: t('Matematická adventúra', 'Maths adventure'),
    desc: t(
      'Ostrovná adventúra pre 7. až 9. ročník. V samostatnej hre Hviezdny atlas rozsvietiš majáky pomocou 27 úloh.',
      'An island adventure for grades 7–9. Light the beacons in Star Atlas, an independent web game with 27 puzzles.',
    ),
    detail: t(
      'V Numerione žiaci objavujú ostrovy a získavajú odmeny. V terénnom denníku si môžeš overiť, prečo opakovaný test nepridá ďalšie body. Webová hra Hviezdny atlas má svoj vlastný príbeh a postup. Pracuješ s vodou, závažiami, sklom, povrazom a uhlami. Z troch posledných odpovedí získaš smer plavby.',
      'In Numerion, pupils discover islands and earn rewards. The separate journal demonstrates why repeating a test earns no extra points. Star Atlas has its own story and progress. Work with water, weights, glass, rope and angles. Three final readings give you a bearing for the voyage.',
    ),
  },
  {
    id: 'luna',
    title: 'Luna Drift',
    type: 1,
    tech: ['Canvas 2D', 'TypeScript', 'Blender'],
    file: 'lib/campaigns.ts',
    ...browserFilm('luna'),
    role: t('Vývoj s podporou AI · 12/2026', 'AI-assisted development · 12/2026'),
    desc: t(
      'Preleť so sondou Ornis cez meracie kruhy. Po poslednom signále potrebuješ ešte dosť paliva na mäkké pristátie.',
      'Guide Ornis through the survey rings. You still need enough fuel after the last signal to land softly.',
    ),
    detail: t(
      'Šesť prieskumných letov vedie ponad krátery a ľadové polia. Na každom zachyť signály v určenom poradí. Sleduj výšku, bočnú rýchlosť a klesanie. Pri nácviku si môžeš zapnúť predpoveď dráhy. Samostatná súťaž má päť základní s odlišnou gravitáciou. Modul aj krajiny vznikli v Blenderi, pohyb a dotyk s povrchom počíta hra.',
      'Six survey flights cross craters and ice fields. Pass the signals in order while watching altitude, lateral drift and descent. Practice can project your trajectory. The separate ranked mode has five bases with different gravity. The lander and backdrops were rendered in Blender. Motion and surface contact are calculated in game.',
    ),
    note: t(
      'Prieskumné lety Spojenie a Vysielač. Záznam používa načasované vstupy a zvuk hry.',
      'Uplink and Relay, two survey flights recorded with timed controls and game audio.',
    ),
  },
  {
    id: 'clockwork',
    title: 'CLOCKWORK',
    type: 1,
    year: '10–12/2026',
    tech: ['Unity 6', 'C#', 'Windows'],
    extra: 'ssd',
    role: t(
      'Herný prototyp · snímky z verzií 0.16 a 0.24',
      'Game prototype · screenshots from 0.16 and 0.24',
    ),
    ...browserFilm('clockwork'),
    companion: {
      id: 'switchboard',
      title: 'SWITCHBOARD 07',
      tech: 'Three.js',
      poster: '/screens/clockwork/switchboard.webp',
      source: repo + '/tree/main/projects/switchboard',
      guide: t(
        'Spusti počítač a sleduj kontrolky. Pred výmenou dielu vypni napájanie. Čísla 1 až 7 vyberajú diely, X rozloží zostavu a B otvorí BIOS.',
        'Power on and watch the lamps. Power off before fitting a part. Keys 1–7 select a part, X opens the assembly and B opens BIOS.',
      ),
    },
    note: t(
      'Stratený klon je tretia z ôsmich opráv v samostatnej webovej hre SWITCHBOARD 07. Priebeh sa ukladá iba v prehliadači.',
      'Missing clone is the third of eight repairs in the separate web game SWITCHBOARD 07. Progress stays in this browser.',
    ),
    desc: t(
      'Počítačová dielňa v Unity. V samostatnej webovej hre SWITCHBOARD 07 opravíš osem počítačov, od uvoľnenej pamäte po stratený disk.',
      'A PC workshop in Unity. In the separate web game SWITCHBOARD 07, take on eight repairs from loose RAM to a missing drive.',
    ),
    detail: t(
      'Pri skladaní počítača hra rozlišuje postup podľa typu disku. SATA potrebuje dátový aj napájací kábel, pri M.2 rieši hráč zasunutie a upevnenie priamo na doske. Režim Easy v zostave 0.24 vedie hráča prvým počítačom v 33 krokoch. Po štarte sa sprístupní virtuálna plocha a skúška stability.',
      'The assembly flow branches by drive type. A SATA drive needs data and power cables. An M.2 drive slides into the board and is fastened in place. In build 0.24, Easy mode guides the player through 33 steps. A successful boot unlocks a simulated desktop and a stability test.',
    ),
  },
  {
    id: 'frame',
    title: 'Frame Lab',
    type: 2,
    tech: ['Unreal Engine 5', 'CSV', 'React', 'Perfetto'],
    file: 'app/FrameLab.jsx',
    ...browserFilm('frame'),
    filmTech: 'UE CSV Profiler',
    role: t(
      'Nanite · október 2026. Herné merania a nástroj s podporou AI · december 2026',
      'Nanite · October 2026. Game trials and AI-assisted tool · December 2026',
    ),
    desc: t(
      'Kedy sa hra na okamih zadrhne? Porovnaj 120 meraní geometrie, preskúmaj dva spôsoby ukladania v Medzníku alebo otvor vlastné CSV.',
      'When does a game hitch? Explore 120 geometry trials, compare two ways to save progress in Medzník or open a CSV of your own.',
    ),
    detail: t(
      'V bakalárskom projekte porovnávam Nanite s klasickými LOD. Pri S1 v 1080p trvalo vykreslenie na GPU kratšie, no čas celej snímky vzrástol. V tabuľke nájdeš podčiarknutý medián priemerov jednotlivých behov. Meranie si môžeš vytlačiť aj s odkazom na rovnaký pohľad. V Protisvite sleduj tri výkyvy pri snímaní obrázkov. V Medzníku porovnaj krok uloženia s nasledujúcim krokom. Vlastné CSV zostane v prehliadači a vybraný úsek môžeš otvoriť v Perfette.',
      'My bachelor’s project compares Nanite with traditional LODs. In S1 at 1080p, GPU time fell while total frame time rose. The table underlines the median of the five run averages for each variant. Print the results with a link back to the same view. In Protisvit, inspect three spikes during screenshot capture. In Medzník, compare a save with the step that follows it. Your own CSV stays in the browser. Export a selection to Perfetto to examine it further.',
    ),
  },
  {
    id: 'cabin',
    title: t('Horská chalupa', 'Mountain Cottage'),
    type: 3,
    tech: ['WebGL', 'JavaScript'],
    year: '10/2026',
    live: 'https://horska-chalupa-zlaty-vecer.nimblerook.chatgpt.site',
    role: t('Interaktívna webová scéna', 'Interactive web scene'),
    ...browserFilm('cabin'),
    companion: {
      id: 'blue-hour',
      title: t('Modrá hodina', 'Blue Hour'),
      tech: 'Three.js',
      poster: '/screens/cabin/moon.webp',
      source: repo + '/tree/main/projects/blue-hour',
      guide: t(
        ...[
          'Posuň čas od slnka k mesiacu a spusti Prehliadku. Pri okne stlač pauzu. V ponuke Foto si nastav výrez a expozíciu. H skryje ovládanie, Esc ho vráti.',
          'Scrub from sun to moon and start the tour. Pause by the window. Choose a crop and exposure in Photo. H hides the controls and Esc brings them back.',
        ],
      ),
    },
    note: t(
      'Záznam zimnej scény Modrá hodina vznikol v prehliadači. Je bez zvuku. Model domu aj krajina sú vymyslené. Pôvodná Horská chalupa je samostatný starší projekt.',
      'This silent browser recording shows Blue Hour, a fictional winter cottage and landscape. Mountain Cottage is the earlier, separate scene.',
    ),
    desc: t(
      'Pozri si pôvodný západ slnka alebo v zimnej scéne Modrá hodina prejdi od chodníka k oknu a odfoť si vlastnú tapetu.',
      'Explore the original sunset scene or walk from the snowy path to the window in Blue Hour and frame your own wallpaper.',
    ),
    detail: t(
      'Pohyb kurzora mení pohľad na scénu. WebGL vykresľuje krajinu a druhé plátno pridáva atmosférické efekty. Tapetu možno pozastaviť alebo prepnúť na celú obrazovku.',
      'Moving the pointer changes the viewpoint. WebGL renders the landscape and a second canvas adds atmospheric effects. The wallpaper supports pause and full screen.',
    ),
  },
  {
    id: 'crates',
    title: 'Crate Trail',
    type: 1,
    tech: ['TypeScript', 'BFS', 'Blender'],
    file: 'lib/funicular.ts',
    related: 'editor',
    ...browserFilm('crates'),
    desc: t(
      'Zvoň na lanovky, prevážaj debny cez rieku a nechaj si voľnú cestu domov. Lesná dráha má 32 zastávok.',
      'Ring the bells to ferry cargo across the river and leave a path home. The timber line has 32 stops.',
    ),
    detail: t(
      'V šestnástich skladoch si môžeš upraviť pôdorys a porovnať počet krokov s ostatnými hráčmi. Na šestnástich tratiach pri rieke vezie každá lanovka jednu debnu alebo skladníka. Klávesmi 1 a 2 privoláš vozík, H poradí a Z vráti posledný krok. Pozície, záložky a osobné záznamy zostávajú v prehliadači.',
      'Edit floor plans and compare step counts across 16 depots. On the 16 river crossings each cable carries one crate or the porter. Ring 1 or 2 to move a car, press H for a hint and Z to undo a move. Saves, bookmarks and personal replays stay in this browser.',
    ),
    note: t(
      'Prvá hmla od štartu po poslednú pečiatku. Záznam z prehliadača používa načasované stlačenia klávesov a zvuky z hry.',
      'First fog from the opening move to the last stamp. Recorded in the browser with timed keyboard input and game audio.',
    ),
  },
  {
    id: 'editor',
    title: 'Level Kit',
    type: 2,
    tech: ['Godot 4', 'GDScript', 'React', 'BFS', 'XSB'],
    file: 'app/Boards.jsx',
    ...browserFilm('editor'),
    filmTech: 'Godot 4.7',
    related: 'crates',
    desc: t(
      'Sedemnásť krokov alebo len tri posuny debny? Navrhni vlastnú mapu a vyskúšaj ju aj v Godote.',
      'Seventeen moves or just three pushes? Design a level and play it in Godot.',
    ),
    detail: t(
      'Editor porovná riešenia podľa počtu krokov a posunov. Na pôdoryse uvidíš slepé polia aj to, ktoré debny si navzájom konkurujú o cieľ. Hotovú mapu môžeš zdieľať cez odkaz na Crate Trail, preniesť cez XSB a LURD alebo si stiahnuť celý zdrojový projekt pre Godot 4.7.',
      'Compare solutions by moves and pushes. The plan shows dead squares and crates competing for the same target. Share a playable Crate Trail link, exchange XSB maps and LURD recordings or download a full Godot 4.7 source project.',
    ),
    guide: t(
      'Vyber Skúsiť štyri trasy. Prepni zo 17 na 24 krokov a prehraj štvrtú trasu na makete. ZIP rozbaľ a otvor project.godot. V Godote spustíš hru cez F5.',
      'Choose Try four routes. Switch from 17 to 24 moves and replay the fourth route on the model. Extract the ZIP, import project.godot and press F5 in Godot.',
    ),
  },
  {
    id: 'tune',
    title: 'Loop Deck',
    type: 2,
    tech: ['Web Audio', 'MIDI', 'Unity', 'Unreal Engine', 'Godot 4'],
    file: 'lib/music.ts',
    ...browserFilm('tune'),
    filmTech: 'Web Audio',
    related: 'ember',
    desc: t(
      'Rozsvieť lampáš v Ember Run a k podkladu sa pridá bubon. Vyskúšaj si, ako štyri vrstvy reagujú na hru.',
      'Light a lantern in Ember Run and hear the kick join the loop. Try four layers that respond to play.',
    ),
    detail: t(
      'Na ôsmich stopách si poskladaj až štyri takty. Prepínaj vrstvy počas prehrávania a sleduj ich spoločnú zvukovú vlnu. ZIP obsahuje štyri samostatné stopy WAV, výsledný mix, MIDI a upraviteľnú slučku. Ten istý balík otvoríš aj cez prehrávače pre Unity, Unreal Engine a Godot.',
      'Build up to four bars on eight tracks. Switch layers during playback and watch their combined waveform. The ZIP includes four WAV stems, their mix, MIDI and an editable pattern. Load the same pack with the companion players for Unity, Unreal Engine and Godot.',
    ),
    guide: t(
      'Vyber Ostrovy, spusti prehrávanie a postupne pridávaj vrstvy. Ulož slučku. V Ember Run alebo Luna Drift zapni Vlastnú hudbu a vyber Vrstvy podľa hry.',
      'Choose Islands, press Play and bring the layers in one at a time. Save the loop. In Ember Run or Luna Drift, turn on Custom music and select Adaptive layers.',
    ),
    note: t(
      'Slučka zostáva v prehliadači. Video ukazuje ten istý rytmus v editore aj v dvoch hrách so skriptovaným ovládaním. Zvuk sa pre záznam vyrátal z rovnakých stôp a zmien hlasitosti.',
      'Your loop stays in the browser. The recording follows a pattern from the editor into two games using scripted input. Audio was rendered from the same stems and gain changes.',
    ),
  },
  {
    id: 'pixels',
    title: 'Pixel Forge',
    type: 2,
    tech: ['Canvas 2D', 'APNG', 'Godot 4'],
    file: 'app/Pixels.jsx',
    ...browserFilm('pixels'),
    desc: t(
      'Rozkresli let rybárika, predĺž záber krídel a vyskúšaj ho priamo v Ember Run.',
      'Animate a kingfisher, hold its wings open for longer and try it in Ember Run.',
    ),
    detail: t(
      'Vyber jednu zo štyroch animácií alebo otvor vlastný pás PNG. Pri kreslení si presvieť susedné snímky. Výber môžeš otočiť, posunúť alebo preniesť do ďalšej snímky. APNG aj súbor SpriteFrames pre Godot 4 zachovajú dĺžky snímok. Ember Run používa pevné tempo hry.',
      'Open one of four loops or bring a PNG strip. Trace neighbouring poses, then rotate, move or copy a selection between frames. APNG and a self-contained SpriteFrames resource for Godot 4 preserve each frame’s duration. Ember Run plays the drawing at game speed.',
    ),
  },
  {
    id: 'flux',
    title: 'Flux Four',
    type: 1,
    tech: ['Minimax', 'TypeScript', 'Web Audio'],
    file: 'lib/podium.ts',
    ...browserFilm('flux'),
    desc: t(
      'Získaj pohár v šiestich halách. Každý súper hrá inak a za výhru v limite dostaneš zlato.',
      'Win the cup at six venues. Each rival plays differently and each target you beat earns gold.',
    ),
    detail: t(
      'V tréningu je 12 taktických úloh a 12 kombinácií s výhrou na dva či tri ťahy. V zázname vyber ľubovoľný ťah a skús inú odpoveď bez zmeny partie. Zahraj si aj vo dvojici alebo proti počítaču s tromi obťažnosťami.',
      'Practise 12 tactical problems and 12 combinations with a forced win in two or three moves. Pick a point in the replay to test a different reply while keeping the original game intact. Share a board locally or play the computer at three levels.',
    ),
  },
  {
    id: 'loans',
    related: 'vydajna',
    title: 'PožičajMi',
    type: 2,
    tech: ['Flutter', 'Dart', 'SQLite'],
    year: '11–12/2026',
    extra: 'form',
    role: t('Školský projekt · mobilný prototyp', 'Course project · mobile prototype'),
    desc: t(
      'Od rezervácie po vrátenie. Vyskúšaj si odovzdanie požičanej veci pomocou ukážkového QR kódu.',
      'Follow an item from reservation to return. Try the handover using a sample QR code.',
    ),
    detail: t(
      'Rozhranie sleduje cestu predmetu od ponuky až po vrátenie. Prototyp pracuje s lokálnou databázou SQLite, QR odovzdaním a prehľadom termínov. Keď používateľ odíde z rozpracovanej ponuky, aplikácia ho upozorní na neuložené zmeny.',
      'The interface follows an item from listing to return. The prototype uses a local SQLite database, QR handover and a due-date view. Leaving an unfinished listing prompts the user about unsaved changes.',
    ),
  },
];
export function collectionMeta(view, t) {
  const views = {
    all: [t('Všetky projekty', 'All projects'), 'viaduct'],
    games: [
      t('Hry', 'Games'),
      'snowline-47',
      t(
        'Hraj priamo v prehliadači alebo si stiahni hry pre Windows. Pri každej ukážke nájdeš ovládanie a technológie.',
        'Play in the browser or download a Windows game. Each entry includes controls and implementation details.',
      ),
    ],
    apps: [
      t('Aplikácie', 'Apps'),
      'kota-terrain',
      t(
        'Nástroje pre vývoj hier, prácu s mapami, štúdium a prevádzku malej firmy.',
        'Tools for making games, working with maps, studying and running a small business.',
      ),
    ],
    web: [
      t('Webové projekty', 'Web projects'),
      'dvorna',
      t(
        'Rezervácie termínov, otvorené údaje a ukážky mestských služieb.',
        'Appointment bookings, open data and interactive civic service demos.',
      ),
    ],
    windows: [
      t('Pre Windows', 'Windows downloads'),
      'harbor-shift',
      t(
        'Hry a programy pre Windows. Pri projektoch nájdeš odkazy na vydania a zdrojové súbory na GitHube.',
        'Games and tools for Windows. Each project links to its releases and source files on GitHub.',
      ),
    ],
    trnava: [
      'Trnava',
      'minitrnava-lab',
      t(
        'Tri nezávislé ukážky pre Trnavu. Detské mesto, správa podnetov a porovnanie mestského rozpočtu.',
        'Three independent demos for Trnava covering a children’s city, local service requests and the city budget.',
      ),
    ],
    slovensko: [
      t('Slovensko', 'Slovakia'),
      'atlas-obci',
      t(
        'Porovnaj obce na mape, preskúmaj reliéf Tatier alebo si nájdi prestup v Bratislavskom kraji.',
        'Compare municipalities, inspect terrain in the Tatras or plan a transfer in the Bratislava region.',
      ),
    ],
    gamedev: [
      t('Vývoj hier', 'Game development'),
      'copperwake',
      t(
        'Numerion, merania výkonu, hrateľné prototypy a nástroje pre herných dizajnérov. Výber s videom, kódom a technickými poznámkami.',
        'Numerion, performance analysis, playable prototypes and game design tools. A selection with footage, source code and technical notes.',
      ),
    ],
    ucm: [
      'UCM',
      'kompas-ucm',
      t(
        'Plánovanie semestra na FPV a orientácia v budovách UCM. Dve neoficiálne ukážky bez prihlasovania.',
        'Plan a semester at FPV and find UCM buildings. Two independent demos with no sign-in.',
      ),
    ],
  };
  const entry = Object.hasOwn(views, view) ? views[view] : null;
  return {
    title: entry
      ? entry[0] + ' · Ivan Beneda'
      : 'Ivan Beneda · ' + t('Hry a aplikácie', 'Games and apps'),
    image: entry?.[1] || 'viaduct',
    description:
      entry?.[2] ||
      t(
        'Portfólio hier, webových aplikácií a nástrojov s hrateľnými ukážkami, videami a zdrojovým kódom.',
        'A portfolio of games, web applications and tools with playable demos, videos and source code.',
      ),
  };
}

const first = [
  'vetrisko',
  'medznik',
  'protisvit',
  'sachta',
  'snowline-47',
  'priehrada',
  'copperwake',
  'solstice-drift',
  'harbor-shift',
  'tideglass',
  'bellwood',
  'numerion',
  'skyweave',
  'amber-circuit',
  'atlas-obci',
  'kota-terrain',
  'prestup-bk',
  'kompas-ucm',
  'semester-fpv',
  'minitrnava-lab',
  'mestsky-servis',
  'rozpocet-trnavy',
  'montio-workflow',
  'vyjazd',
  'rezia',
  'vydajna',
  'kolobeh',
  'dielna',
  'kurzovna',
  'atlas-forge',
  'meshledger',
  'meadowline',
  'dvorna',
  'ink-trail',
  'echo-crossing',
  'island-lab',
  'pathsmith',
  'orbit-workshop',
  'economy-lab',
];
export const collection = (t) => {
  const projects = [...labs(t), ...archive(t)];
  const rank = (id) => (first.includes(id) ? first.indexOf(id) : first.length);
  return projects.sort((a, b) => rank(a.id) - rank(b.id));
};

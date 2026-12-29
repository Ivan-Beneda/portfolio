'use client';
import { useEffect, useRef, useState } from 'react';
import {
  AppWindow,
  Box,
  Clapperboard,
  Menu,
  FileText,
  X,
  Globe,
  Landmark,
  MapPinned,
  GraduationCap,
  Gamepad2,
  Play,
  LayoutGrid,
  ChevronDown,
  Volume2,
  VolumeX,
  CirclePlay,
  CodeXml,
  Images,
  MonitorDown,
  Search,
  FolderOpen,
} from 'lucide-react';
import { cityProjects, cityFile, townChapters, townNarrative } from '../lib/labs/city.js';
import { collection, collectionMeta, repo } from '../lib/projects.js';
import { translation, route, Share } from './ui.jsx';
import { decode } from '../lib/crates.ts';
import Arcade from './Arcade.jsx';
import { crossingSound } from '../lib/crossing.js';
import Study from './Study.jsx';
import { loanLink, loanSnapshot } from '../lib/examples.js';
import { fold as foldText, parsePicks, pickPath } from '../lib/picks.js';
import { PickButton, Folio } from './Picks.jsx';
import { Lab, WindowsRelease, Footage, CoverFilm } from './Lab.jsx';
import { FirstSteps } from './FirstSteps.jsx';
import FrameLab from './FrameLab.jsx';
import { studyFilm, studySuffix } from '../lib/frame-links.js';
import { Film } from './Film.jsx';
import { Screening } from './Screening.jsx';
import {
  artwork,
  cardPath,
  previewClip,
  preferredFilm,
  filmTechnology,
  filmPath,
  programme,
  timecode,
  duration,
} from '../lib/collection-media.js';
import { GalleryButton, Screens } from './Screens.jsx';
import { ModelDetail, ModelShelf } from './Models.jsx';
import { Crates, Editor, Flux } from './Boards.jsx';
import { Pixels, Tune } from './Studio.jsx';

const GH = () => <img alt="" className="github" src="/github.svg" width="21" height="21" />;
const available = {
  ember: Arcade,
  luna: Arcade,
  crates: Crates,
  editor: Editor,
  flux: Flux,
  pixels: Pixels,
  tune: Tune,
  frame: FrameLab,
};
const categories = [
  LayoutGrid,
  Gamepad2,
  AppWindow,
  Globe,
  MonitorDown,
  Landmark,
  MapPinned,
  GraduationCap,
  CodeXml,
];
const views = ['all', 'games', 'apps', 'web', 'windows', 'trnava', 'slovensko', 'ucm', 'gamedev'];
const studioSections = [
  {
    label: ['Hry a merania výkonu', 'Games and performance analysis'],
    list: ['numerion', 'frame', 'clockwork'],
  },
  {
    label: ['Hry na vyskúšanie', 'Playable games'],
    list: [
      'vetrisko',
      'medznik',
      'protisvit',
      'sachta',
      'copperwake',
      'snowline-47',
      'priehrada',
      'tideglass',
      'harbor-shift',
      'amber-circuit',
      'solstice-drift',
      'bellwood',
    ],
  },
  {
    label: ['Nástroje na tvorbu hier', 'Tools for making games'],
    list: [
      'meshledger',
      'kota-terrain',
      'ink-trail',
      'atlas-forge',
      'pathsmith',
      'editor',
      'island-lab',
    ],
  },
];
const universityProjects = ['kompas-ucm', 'semester-fpv'];
const slovakProjects = [
  ...cityProjects,
  'atlas-obci',
  'prestup-bk',
  'kota-terrain',
  ...universityProjects,
];
function cataloguePath(en, view) {
  const base = en ? '/?lang=en' : '/';
  return views.includes(view) ? base + (en ? '&' : '?') + 'view=' + view + '#projekty' : base;
}
const kinds = (t) => [
  t('Všetko', 'All'),
  t('Hry', 'Games'),
  t('Aplikácie', 'Apps'),
  t('Weby', 'Web'),
  'Windows',
  'Trnava',
  t('Slovensko', 'Slovakia'),
  'UCM',
  t('Vývoj hier', 'Game development'),
];
const typeName = (type, t) =>
  [null, t('Hra', 'Game'), t('Aplikácia', 'App'), t('Web', 'Web')][type];

function CitySheet({ id, en, t }) {
  const [title, path] = cityFile(id, en, t);
  return (
    <a className="secondary" target="_blank" rel="noreferrer" type="application/pdf" href={path}>
      <FileText />
      {title} · PDF
    </a>
  );
}

function Reel({ t, town = false, en = false }) {
  const [opened, activate] = useState(false);
  const film = town ? '/Trnky.mp4' : '/showreel.mp4',
    label = town ? 'town-heading' : 'reel-heading';
  const box = useRef(null),
    controller = useRef(null);
  function seek(time) {
    box.current.scrollTop = 0;
    controller.current.play(time);
  }
  function open() {
    window.dispatchEvent(new Event('play-reel'));
    activate(true);
    box.current.showModal();
    seek(0);
  }
  return (
    <>
      <button className="secondary" onClick={open}>
        <CirclePlay />
        {town ? t('Trnky · 60 s', 'Trnky · 60s') : t('Video · 60 s', 'Showreel · 60s')}
      </button>
      <dialog
        className="reel"
        ref={box}
        aria-labelledby={label}
        onClick={(e) => {
          if (e.target === box.current) box.current.close();
        }}
        onClose={() => controller.current?.close()}
      >
        <div>
          <div className="toolbar">
            <h3 id={label}>
              {town
                ? t('Trnky · Deň v detskom meste', 'Trnky · A day in the city')
                : t('Ivan Beneda · Hry a aplikácie', 'Ivan Beneda · Games and apps')}
            </h3>
            <button
              type="button"
              className="square right"
              aria-label={t('Zavrieť', 'Close')}
              onClick={() => box.current.close()}
            >
              <X />
            </button>
          </div>
          <Film
            controller={controller}
            t={t}
            src={film}
            poster={opened ? (town ? '/Trnky-poster.webp' : '/showreel.webp') : undefined}
            label={
              town
                ? t('Ukážka hry Trnky', 'Trnky walkthrough')
                : t('Ukážky hier a nástrojov', 'Games and tools showcase')
            }
          >
            {opened &&
              (town ? (
                <>
                  <track
                    kind="subtitles"
                    srcLang="en"
                    label="English"
                    src="/Trnky-en.vtt"
                    default={en}
                  />
                  <track kind="subtitles" srcLang="sk" label="Slovenčina" src="/Trnky-sk.vtt" />
                </>
              ) : (
                <>
                  <track kind="captions" srcLang="sk" label="Slovenčina" src="/showreel.sk.vtt" />
                  <track
                    kind="captions"
                    srcLang="en"
                    label="English"
                    src="/showreel.en.vtt"
                    default={en}
                  />
                </>
              ))}
          </Film>
          <details>
            <summary>{t('Kapitoly a obsah videa', 'Chapters and video description')}</summary>
            <p>
              {town
                ? townNarrative(t)
                : t(
                    'V jednej minúte uvidíš preteky, časovanie animácie, záchranu v bani aj prácu dispečera a réžie. Hviezdny atlas je samostatná hra. Trnky a Montio sú simulácie s vymyslenými údajmi. Projekty a zostrih vznikli s pomocou AI. Hudbu vytvoril nástroj Sound.',
                    'A race, a sprite editor, a mine rescue and two control desks in one minute. Star Atlas is a standalone game. Trnky and Montio are simulations with fictional data. The projects and editing were AI-assisted. Sound generated the instrumental score.',
                  )}
            </p>
            <div className="reelIndex">
              {(town
                ? townChapters(t)
                : [
                    [0, 'Amber Circuit', 'amber-circuit'],
                    [6, 'Atlas Forge', 'atlas-forge'],
                    [12, t('Hviezdny atlas', 'Star Atlas'), 'numerion'],
                    [18, 'Trnky', 'minitrnava-lab'],
                    [24, 'Šachta', 'sachta'],
                    [30, 'Montio', 'montio-workflow'],
                    [36, 'Výjazd', 'vyjazd'],
                    [42, 'Réžia', 'rezia'],
                    [48, 'Skyweave', 'skyweave'],
                    [52, 'Copperwake', 'copperwake'],
                  ]
              ).map(([time, title, id]) => (
                <div key={time} className="reelScene">
                  <button
                    type="button"
                    onClick={() => seek(time)}
                    aria-label={
                      t('Prehrať', 'Play') + ' ' + title + ' · 0:' + String(time).padStart(2, '0')
                    }
                  >
                    <time>{'0:' + String(time).padStart(2, '0')}</time>
                    {title}
                  </button>
                  {!town && id && (
                    <a
                      href={route(id, en)}
                      aria-label={t('Otvoriť projekt', 'Open project') + ' · ' + title}
                      title={t('Otvoriť projekt', 'Open project') + ' · ' + title}
                    >
                      <AppWindow aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </details>
        </div>
      </dialog>
    </>
  );
}

function Ambience({ t }) {
  const [on, set] = useState(false),
    [error, tell] = useState(false);
  const player = useRef();
  useEffect(() => {
    function stop() {
      player.current?.close();
      player.current = null;
      set(false);
    }
    const visibility = () => {
      if (document.hidden) stop();
    };
    window.addEventListener('play-reel', stop);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('play-reel', stop);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', stop);
    };
  }, []);
  useEffect(
    () => () => {
      player.current?.close();
    },
    [],
  );
  async function toggle() {
    if (on) {
      player.current?.close();
      player.current = null;
      set(false);
      return;
    }
    try {
      set(true);
      const ctx = new AudioContext();
      player.current = ctx;
      await ctx.resume();
      if (player.current !== ctx) return;
      const buf = crossingSound(ctx);
      const node = ctx.createBufferSource();
      node.buffer = buf;
      node.loop = true;
      node.connect(ctx.destination);
      node.start();
    } catch {
      player.current?.close();
      player.current = null;
      set(false);
      tell(true);
    }
  }
  const label = on
    ? t('Stlmiť električku', 'Mute tram')
    : t('Zapnúť zvuk električky', 'Play tram sounds');
  return (
    <button
      aria-pressed={on}
      aria-label={error ? t('Zvuk nedostupný', 'Audio unavailable') : label}
      title={error ? t('Zvuk nedostupný', 'Audio unavailable') : label}
      disabled={error}
      className="ambience"
      onClick={toggle}
    >
      {on ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
function Card({ p, t, en, eager, selected, order = [] }) {
  const internal = !!(available[p.id] || p.embed || p.companion);
  const title = internal
    ? p.type === 1
      ? t('Hrať', 'Play')
      : t('Otvoriť', 'Open')
    : p.video
      ? t('Video', 'Video')
      : p.live
        ? t('Projekt', 'Project')
        : t('Ukážka', 'Preview');
  const Icon = internal
    ? p.type === 1
      ? Play
      : AppWindow
    : p.video
      ? CirclePlay
      : p.live
        ? Globe
        : Images;
  const desc = selected && labels[p.id] ? t(...labels[p.id]) : p.desc;
  const src = cardPath(p, en);
  const large = artwork(p, en);
  const clip = previewClip(p, en);
  return (
    <a
      className="project"
      data-slug={p.id}
      href={route(p.id, en) + (order.length ? '&list=' + order.join(',') : '')}
    >
      <div className={'cover thumb-' + p.id}>
        <picture>
          {src !== large && (
            <source media="(min-width: 1080px) and (min-resolution: 1.5dppx)" srcSet={large} />
          )}
          <img
            src={src}
            alt=""
            width="780"
            height="436"
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={eager ? 'auto' : 'low'}
          />
        </picture>
        {clip && <CoverFilm key={clip} p={p} source={clip} />}
      </div>
      <div className="cardCopy">
        <div className="cardLabel">
          <h3 id={'title-' + p.id}>{p.title}</h3>
          <span id={'action-' + p.id} className="cardAction">
            <Icon fill={Icon === Play ? 'currentColor' : 'none'} aria-hidden="true" />
            {title}
          </span>
        </div>
        {p.companion && (
          <span className="cardCapture">
            {t('Na zábere', 'On screen')} · {p.companion.title}
          </span>
        )}
        <p id={'summary-' + p.id}>{desc}</p>
        <div className="tech">
          {p.download && (
            <span className="system">
              <MonitorDown aria-hidden="true" />
              Windows
            </span>
          )}
          {p.tech.map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>
      </div>
    </a>
  );
}

const showcase = {
  games: ['vetrisko', 'medznik', 'numerion', 'copperwake', 'priehrada'],
  tools: ['montio-workflow', 'minitrnava-lab', 'atlas-obci'],
};
const labels = {
  medznik: [
    'Jeden stĺpik, dve polohy v mape. Zameraj terč cez pleso a zisti, kde stál pôvodný medzník číslo 24.',
    'One survey post, two positions on the map. Sight a signal across the lake and locate the original site of post 24.',
  ],
  protisvit: [
    'Nájdi v galérii šesť negatívov. Jediným zábleskom môžeš zastaviť strelu aj otvoriť cestu cez zrkadlá.',
    'Find six negatives in a gallery after dark. A single flash can stop a shot or open a path through mirrors.',
  ],
  sachta: [
    'V bani zostali traja ľudia. Prečo sa vo vysielačke ozýva štvrtý hlas?',
    'Three people are trapped underground. Why is there a fourth voice on the radio?',
  ],
  vetrisko: [
    'Dve sestry, dve lampy a jediná šošovka. Komu Ada posvieti na cestu domov?',
    'Two sisters, two lamps and just one lens. Whose way home will Ada light?',
  ],
  priehrada: [
    'Jedným hákom strhni pancier zo žeriava a rozhodni, čo Ema odvezie na druhý breh.',
    'Use the grappling hook to strip the crane’s armour and decide what Ema takes across the lake.',
  ],
  copperwake: [
    'Pip nesie posledný lúč rána. Plachti medzi hvezdárňami a doruč obálku skôr, než sa údolie prebudí.',
    'Pip carries the last ray of dawn. Glide between observatories and deliver the letter before the valley wakes.',
  ],
  'snowline-47': [
    'Odvez poslednú električku na hvezdáreň. V každej stanici na teba čaká nový sľub.',
    'Drive the last tram to the observatory. A new promise awaits at each station.',
  ],
  'solstice-drift': [
    'Preraz cez svetelné roje v kaňone. Po lete si môžeš prehrať aj posledný manéver.',
    'Break through swarms of light in the canyon. Watch your final manoeuvre in a replay.',
  ],
  bellwood: [
    'Tri sľuby a jedno stratené ráno. Od tvojich rozhodnutí závisí, ako sa dedina prebudí.',
    'Three promises and a missing morning. Your choices shape the village that wakes up.',
  ],
  'harbor-shift': [
    'Pri západe slnka zaváži aj smer zdvihu. Hraj 36 zmien v Unreal Engine alebo v prehliadači.',
    'At sunset, even the direction of a lift matters. Play 36 shifts in Unreal Engine or in your browser.',
  ],
  tideglass: [
    'Rozveď vodu medzi ostrovmi. Každé otočenie kanála zmení tok aj v ďalších častiach siete.',
    'Bring water to the islands. Turn a single channel and watch the flow change across the whole network.',
  ],
  numerion: [
    'Numerion a nová webová hra Hviezdny atlas. Rozsvieť tri majáky a podľa meraní nájdi súhvezdie.',
    'Numerion and its browser companion, Star Atlas. Light three beacons and find a constellation.',
  ],
  'amber-circuit': [
    'Za súmraku štartuješ z tretieho miesta. Za dažďa rozhodne aj to, čo si objednáš v boxoch.',
    'Start third at dusk. When the rain comes, the right tyre choice can put you in front.',
  ],
  'echo-crossing': [
    'Tvoja predošlá cesta sa prehrá znova. Načasuj si skok, kým ozvena drží spínač.',
    'Your last run plays back beside you. Time your jump while the echo holds a switch.',
  ],
  'montio-workflow': [
    'Ukážka procesu z Montia od partnerskej žiadosti cez kontrolu až po prípravu výplaty.',
    'A separate demo of the Montio workflow, from a partner request through review to a payout batch.',
  ],
  'minitrnava-lab': [
    'Pracuj v záhrade, pekárni či redakcii a hlasuj o premene námestia. Neoficiálna hra s QR vstupom.',
    'Try the garden, bakery or newsroom, then vote on the town square. An independent game with QR check-in.',
  ],
  'atlas-obci': [
    'Ako sa zmenila tvoja obec od roku 2011? Porovnaj vek obyvateľov s okresom alebo celým Slovenskom.',
    'How has your town changed since 2011? Compare its age profile with its district or the whole country.',
  ],
};
const collect = (p, name) => {
  switch (name) {
    case 'games':
      return p.type === 1;
    case 'gamedev':
      return studioSections.some((s) => s.list.includes(p.id));
    case 'apps':
      return p.type === 2;
    case 'web':
      return (
        p.type === 3 || ['frame', 'editor', 'tune', 'pixels', 'montio-workflow'].includes(p.id)
      );
    case 'windows':
      return !!p.download;
    case 'trnava':
      return cityProjects.includes(p.id);
    case 'ucm':
      return universityProjects.includes(p.id);
    case 'slovensko':
      return slovakProjects.includes(p.id);
    default:
      return true;
  }
};
const topics = {
  medznik:
    '3D príbehová adventúra puzzle vyšetrovanie hory zima lanovka geodézia teodolit mapa kamzík DMR 5.0 adventure investigation mountains winter cableway surveying theodolite bearings chamois field journal',
  kolobeh:
    'výpožička rozpis skupina termín plánovanie kolízia kalkulačka kniha nabíjačka kalendár tlač iCalendar ICS handover sharing study scheduling optimisation availability rota calculator print',
  vydajna:
    'kamera médiá technika dielňa výpožička rezervácia servis tlač inventár odovzdanie QR kalendár inventory check-in lending service equipment camera checkout iCalendar Windows',
  protisvit:
    '3D FPS príbehová strieľačka puzzle galéria slnovrat projektor záblesk zrkadlo fotografie first person shooter mirrors photography gallery solstice',
  sachta:
    '3D príbehová adventúra baňa vozík Unreal Engine C++ puzzle exploration mine adventure first person fox líška štvrtý hlas fourth voice',
  'snowline-47': '3D vlak tram železnica adventúra rpg príbeh adventure railway story',
  copperwake: '3D lietanie plachtenie flight adventure adventúra',
  'solstice-drift': '3D strieľačka shooter lietadlo',
  'amber-circuit': '3D preteky autá kokpit boxy pneumatiky šampionát Nočná šestka Runa Quay A79 ERS endurance pit crew Night Six cockpit racing cars',
  bellwood: '2D rpg adventure príbeh dedina adventúra Dvanásť okien divadlo Twelve Windows',
  skyweave: '3D lietanie flight Horská pošta Mountain post padák',
  'harbor-shift': '3D logická hra puzzle prístav',
  tideglass: '3D voda puzzle logická hra',
  vetrisko:
    '3D RPG úlohy dobrodružstvo príbeh inventár crafting adventure combat role playing action quests Otcov signál Father’s Signal zvon bell Mapa návratu A map home krídlo let plachtenie glider flight Druhé svetlo A second light sklo mlok pec šošovka Ruža Zora glass prism newt lens kiln boss',
  clockwork:
    'switchboard 07 oprava počítača hardvér servis repair workshop 3D blender Three.js BIOS POST NVMe SATA RAM',
  numerion: '3D matematika vzdelávanie škola education hviezdny atlas star atlas',
  'atlas-obci': 'demografia mapy samospráva obyvateľstvo population map medián Nitra Terchová percentá peer group census percent',
  'kota-terrain': 'turistika mapy gpx 3D hory',
  'minitrnava-lab': 'mesto trnava deti žetóny jedlo points lunch',
  'mestsky-servis': 'samospráva mesto podnety trnava',
  'rozpocet-trnavy':
    'samospráva financie mesto výdavky trnava rozpočet municipal budget changes spending',
  'economy-lab':
    'herná ekonomika nákup bonus šetrenie vyvažovanie hry game balance deadlines upgrade budget simulations',
  editor: 'návrh úrovní plán debny trasy Godot export ZIP sokoban game level design puzzles LURD',
  'prestup-bk':
    'doprava autobus cestovanie Bratislava IDS BK meškanie spoj bus transit delay timetables',
  pathsmith: 'hľadanie trasy pohyb skupín most konvoj pathfinding agents convoy bridge closure',
  'orbit-workshop':
    'fyzika dráha obežná planéta prestup vesmír physics planet trajectory launch rendezvous Hohmann',
  'island-lab': 'mapy terén 3D',
  'atlas-forge': 'sprites textúry atlas',
  priehrada: '3D FPS first person shooter strieľačka akcia Spillway Brezová prievoz Posledná pošta navijak žeriav hák grapple hook mailboat crane Godot',
  meshledger: 'glb gltf asset geometry triangles 3D modely optimalizácia siete CSV CLI',
  'montio-workflow': 'partneri simulácia provízie výplata',
  'ink-trail':
    'dialógy príbeh vetvenie príbehu preklad lokalizácia jedenásť minút story localization translation eleven minutes po mo',
  rezia:
    'program podujatí replika skúška svetlá zvuk pokyny stage desk crew rehearsal rundown show Windows Go SQLite',
  vyjazd:
    'servis dispečing sklad plán výjazdy posádky dielňa plánovač zmeny trasy materiál Javorov rozpis jázd limit jazdy drive cap stock holds SQLite Windows stock service crew dispatch shift planner route driving',
  crates: 'lesná dráha lanovka cable freight puzzle puzzle game',
  dielna: 'cenová ponuka služby pdf zákazky varianty odovzdanie quote handover workshop',
  dvorna: 'reservation booking kalendár prenájom ics ateliér presun termínu photography studio',
  kurzovna:
    'bitcoin krypto crypto ceny kurz mapa volatilita trhy heatmap Kraken trade volume EUR USD UTC CSV',
  tune: 'hudba slučka zvuk music audio mix stopy vrstvy stems adaptívna adaptive ZIP WAV MIDI Unity Unreal Godot',
  cabin:
    'Modrá hodina Blue Hour horská chalupa Zlatý večer cottage cabin zima sneh wallpaper tapeta architektúra archviz architecture 3D Blender Three.js WebGL PNG',
  pixels: 'kreslenie animácia sprite art',
  frame:
    'profiling benchmark fps nanite gpu perfetto csv presentmon protisvit medzník medznik frame pacing čas snímky merania game thread ukladanie uloženie checkpoint save časovanie menu PSO shader exit shutdown',
};
function StudioEntry({ en, t, games }) {
  const links = [
    ['Portfolio', t('Prehľad hier', 'Game portfolio')],
    ['Game-Dev', t('Ako fungujú hry', 'Inside five games')],
  ];
  return (
    <div className="studioLinks">
      <div className="studioFeature">
        <a className="studioPlay" href={en ? '/studio/en/' : '/studio/'}>
          <img alt="" width="1200" height="675" src="/studio/poster.webp" fetchPriority="high" />
          <span>
            <Play fill="currentColor" aria-hidden="true" />
            <strong>Ivan Beneda</strong>
            <span>{t('8 hier · 48 s', '8 games · 48s')}</span>
            <span className="sr">{t('Otvoriť zostrih', 'Open game reel')}</span>
          </span>
        </a>
        <div className="studioNotes">
          {games.map((p) => {
            const field = p.id === 'medznik';
            const film = preferredFilm(p, en);
            return (
              <article key={p.id} aria-labelledby={'sample-' + p.id}>
                <header>
                  <h4 id={'sample-' + p.id}>
                    <a href={route(p.id, en)} data-sample={p.id}>
                      {p.title}
                    </a>
                  </h4>
                  <span>{p.tech.slice(0, 2).join(' · ')}</span>
                </header>
                <p>
                  {field
                    ? t(
                        'Z dvoch meraní urči na mape polohu strateného bodu.',
                        'Take two bearings and plot a missing survey marker.',
                      )
                    : t(
                        'Nasmeruj lúč v peci a rozhodni, ktorej sestre dáš šošovku.',
                        'Steer a beam in the kiln and choose which sister gets the lens.',
                      )}
                </p>
                <div className="sampleLinks">
                  <a
                    className="sampleBuild"
                    href={field ? p.download : route(p.id, en)}
                    data-sample={field ? undefined : p.id + '-play'}
                    target={field ? '_blank' : undefined}
                    rel={field ? 'noreferrer' : undefined}
                  >
                    {field ? <MonitorDown aria-hidden="true" /> : <Gamepad2 aria-hidden="true" />}
                    {field
                      ? t('Windows na GitHube', 'Windows on GitHub')
                      : t('Hrať na webe', 'Play in browser')}
                  </a>
                  <a
                    href={filmPath(film, en)}
                    aria-label={
                      p.title + ' · ' + t('Video', 'Video') + ' · ' + duration[film] + t(' s', 's')
                    }
                  >
                    <CirclePlay aria-hidden="true" />
                    {duration[film]}
                    {t(' s', 's')}
                  </a>
                  <a
                    href={p.source}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={p.title + ' · ' + t('Zdrojový kód', 'Source code')}
                  >
                    <CodeXml aria-hidden="true" />
                    {t('Kód', 'Code')}
                  </a>
                </div>
              </article>
            );
          })}
          <a
            data-sample="frame"
            href={route('frame', en) + '&study=medznik'}
            className="sampleStudy"
          >
            <strong>Frame Lab</strong>
            <span>{t('Medzník pri dvoch rozlíšeniach', 'Medzník at two resolutions')}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      <div className="studioAppendix">
        <p>
          {t(
            'Medzník, Vetrisko a zostrih vznikli s pomocou AI.',
            'Medzník, Vetrisko and the reel were made with AI assistance.',
          )}
        </p>
        <div className="sampleLinks">
          <a href="#modely">
            <Box aria-hidden="true" />
            {t('3D modely', '3D models')}
          </a>
          {links.map(([file, label]) => (
            <a
              key={file}
              target="_blank"
              rel="noopener noreferrer"
              type="application/pdf"
              href={'/Ivan-Beneda-' + file + (en ? '-en.pdf' : '-sk.pdf')}
            >
              <FileText aria-hidden="true" />
              {label} · PDF
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectsGallery({ projects, t, en, view, setView }) {
  const [query, search] = useState(''),
    [looking, look] = useState(false),
    [open, show] = useState(false);
  const searchBox = useRef(null),
    findButton = useRef(null),
    topicMenu = useRef(null),
    topicButton = useRef(null),
    head = useRef(null);
  const q = foldText(query);
  const featured = !view && !q;
  const fields = (p) => [
    p.title,
    p.desc,
    topics[p.id] || '',
    p.tech.join(' '),
    p.size ? 'windows' : '',
    ...(labels[p.id] || []),
    p.role || '',
    p.id,
    typeName(p.type, t),
    ...views.filter((n) => collect(p, n)),
  ];
  const matches = (p) =>
    !q || q.split(/\s+/).every((word) => foldText(fields(p).join(' ')).includes(word));
  const found = projects.filter(matches);
  const list = found.filter((p) => collect(p, view));
  const names = Object.fromEntries(views.map((v, i) => [v, kinds(t)[i]]));
  names[''] = t('Výber', 'Selected');
  const groups = views.slice(4);
  const select = (name, scroll = false) => {
    setView(name);
    show(false);
    history.replaceState(history.state, '', cataloguePath(en, name) + (name ? '' : '#projekty'));
    if (scroll) {
      head.current?.focus({ preventScroll: true });
      head.current?.scrollIntoView({ block: 'start' });
    }
  };
  const reset = () => {
    select('');
    search('');
    look(false);
  };
  function toggleFind() {
    if (looking) {
      search('');
      findButton.current?.focus({ preventScroll: true });
    }
    look(!looking);
  }
  useEffect(() => {
    if (looking) searchBox.current?.focus({ preventScroll: true });
  }, [looking]);
  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (!topicMenu.current?.contains(e.target)) show(false);
    }
    function close(e) {
      if (e.key === 'Escape') {
        show(false);
        topicButton.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  const restored = useRef(false);
  useEffect(() => {
    const back = history.state?.galleryReturn;
    if (restored.current || !back) return;
    restored.current = true;
    if (typeof back.term === 'string') {
      search(back.term.slice(0, 70));
      look(!!back.term);
    }
    const id = projects.find((p) => p.id === back.id)?.id;
    const sample = ['frame', 'medznik', 'vetrisko', 'vetrisko-play'].includes(back.sample)
      ? back.sample
      : '';
    const { galleryReturn, ...rest } = history.state;
    history.replaceState(rest, '');
    if (!id && !sample) return;
    const timer = setTimeout(() => {
      const card = head.current?.querySelector(
        sample ? '[data-sample="' + sample + '"]' : '[data-slug="' + id + '"]',
      );
      if (!card) return;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
    }, 100);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    function shortcut(e) {
      if (
        e.key !== '/' ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target.closest?.('input,textarea,select,dialog,[contenteditable]') ||
        document.querySelector('dialog[open]')
      )
        return;
      e.preventDefault();
      look(true);
      head.current?.scrollIntoView({ block: 'start' });
      searchBox.current?.focus({ preventScroll: true });
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  const cards = (items, priority = 0) =>
    items.map((p, i) => (
      <Card key={p.id} t={t} en={en} p={p} eager={i < priority} selected={featured} />
    ));
  const chosen = (ids) => ids.map((id) => projects.find((p) => p.id === id)).filter(Boolean);
  const countFor = (v) =>
    v
      ? projects.filter((p) => collect(p, v) && matches(p)).length
      : showcase.games.length + showcase.tools.length;
  const category = groups.includes(view);
  return (
    <section
      id="projekty"
      className="section wrap selection"
      aria-labelledby="galleryTitle"
      ref={head}
      onClickCapture={(e) => {
        const link = e.target.closest('a.project, a[data-sample]');
        if (!link || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
        history.replaceState(
          {
            ...history.state,
            galleryReturn: { term: query, id: link.dataset.slug, sample: link.dataset.sample },
          },
          '',
        );
      }}
      tabIndex={-1}
    >
      <div className="galleryHead">
        <h2 id="galleryTitle">{t('Projekty', 'Projects')}</h2>
        <div className="catalogueTools">
          <PickButton projects={projects} en={en} t={t} />
          <div
            className="topic"
            ref={topicMenu}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) show(false);
            }}
          >
            <button
              className="topicToggle"
              type="button"
              ref={topicButton}
              aria-expanded={open}
              aria-controls="topicList"
              data-filtered={category}
              onClick={() => show(!open)}
            >
              <FolderOpen aria-hidden="true" />
              <span>{category ? names[view] : t('Kolekcie', 'Collections')}</span>
              <ChevronDown aria-hidden="true" />
            </button>
            <div id="topicList" className="topicList" hidden={!open}>
              {groups.map((key) => {
                const Icon = categories[views.indexOf(key)];
                return (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={key === view}
                    onClick={() => {
                      select(key);
                      topicButton.current?.focus();
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {names[key]}
                    <span aria-hidden="true">{countFor(key)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <button
            className="findButton"
            type="button"
            ref={findButton}
            aria-keyshortcuts="/"
            aria-label={
              looking
                ? t('Zavrieť hľadanie', 'Close search')
                : t('Hľadať projekt', 'Search projects')
            }
            aria-expanded={looking}
            onClick={toggleFind}
          >
            {looking ? <X /> : <Search />}
            <span>{looking ? t('Zavrieť', 'Close') : t('Hľadať', 'Search')}</span>
            {!looking && <kbd aria-hidden="true">/</kbd>}
          </button>
        </div>
      </div>
      <div
        className="projectModes"
        role="group"
        aria-label={t('Kategórie projektov', 'Project categories')}
      >
        {['', 'games', 'apps', 'web', 'all'].map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={q && view === '' ? v === 'all' : view === v}
            onClick={() => {
              if (!v) reset();
              else select(v);
            }}
          >
            {names[v]}
            {v && <span aria-hidden="true">{countFor(v)}</span>}
          </button>
        ))}
      </div>
      {looking && (
        <div className="findRow">
          <Search aria-hidden="true" />
          <input
            ref={searchBox}
            maxLength={70}
            type="search"
            aria-label={t('Názov alebo technológia', 'Title or technology')}
            placeholder={t('Názov, technológia alebo téma', 'Title, technology or topic')}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && list.length === 1) {
                e.preventDefault();
                head.current?.querySelector('a.project')?.click();
              }
              if (e.key === 'Escape') {
                e.preventDefault();
                toggleFind();
              }
            }}
          />
          <span role="status">
            {list.length} / {projects.length}
          </span>
        </div>
      )}
      {looking && !q && (
        <div className="suggestions">
          {['Unity', 'Unreal', 'Godot', '3D', 'C++', 'Python', 'Trnava']
            .filter((v) => list.some((p) => foldText(fields(p).join(' ')).includes(foldText(v))))
            .map((v) => (
              <button
                type="button"
                key={v}
                onClick={() => {
                  search(v);
                  searchBox.current?.focus();
                }}
              >
                {v}
              </button>
            ))}
        </div>
      )}
      {category && !q && (
        <div className="collectionHeading">
          <h3>{names[view]}</h3>
          <button className="textAction" onClick={reset}>
            {t('Zrušiť filter', 'Clear filter')} <X />
          </button>
        </div>
      )}
      {list.length === 0 && (
        <div className="noResults">
          <p>
            {t('V tejto kategórii sa nenašiel žiadny projekt.', 'No matches in this category.')}
          </p>
          {found.length > 0 && (
            <button className="primary" onClick={() => select('all')}>
              {t('Hľadať vo všetkých', 'Search all projects')} ({found.length})
            </button>
          )}
          <button className="secondary" onClick={reset}>
            {t('Zrušiť filtre', 'Clear filters')}
          </button>
        </div>
      )}
      {(view === 'slovensko' || view === 'ucm') && !q && (
        <div className="townLinks">
          <p>
            {view === 'ucm'
              ? t(
                  'Z rozvrhu na FPV až do učebne. Dve neoficiálne pomôcky pre študentov UCM.',
                  'From a timetable at FPV to the right classroom. Two independent guides for UCM students.',
                )
              : t(
                  'Porovnaj Nitru s okresom, zmeraj svah v Tatrách alebo si naplánuj prestup.',
                  'Compare Nitra to its district, measure a slope in the Tatras or plan a transfer.',
                )}
          </p>
          <div className="row">
            <a
              className="secondary"
              target="_blank"
              rel="noopener noreferrer"
              type="application/pdf"
              href={
                '/Ivan-Beneda-Slovensko-' +
                (en ? 'en' : 'sk') +
                '.pdf' +
                (view === 'ucm' ? '#page=2' : '')
              }
            >
              <FileText />
              {view === 'ucm'
                ? t('Návod pre UCM', 'UCM guide')
                : t('Údaje a zdroje', 'Data and sources')}{' '}
              · PDF
            </a>
          </div>
        </div>
      )}
      {view === 'trnava' && !q && (
        <div className="townLinks">
          <p>{t('Tri nezávislé ukážky pre Trnavu', 'Three independent studies for Trnava')}</p>
          <div className="row">
            <Reel town t={t} en={en} />
            <CitySheet t={t} en={en} />
          </div>
        </div>
      )}
      {view === 'gamedev' && !q ? (
        <>
          <StudioEntry en={en} t={t} games={chosen(['medznik', 'vetrisko'])} />
          {studioSections.map((section, i) => (
            <div className="studioGroup" key={section.list[0]}>
              <div className="toolsHeading">
                <h3>{t(...section.label)}</h3>
              </div>
              <div className="gallery">{cards(chosen(section.list), i === 0 ? 3 : 0)}</div>
              {i === 0 && <ModelShelf en={en} t={t} />}
            </div>
          ))}
        </>
      ) : featured ? (
        <>
          <div className="gallery highlights">{cards(chosen(showcase.games), 2)}</div>
          <div className="toolsHeading">
            <h3>{t('Aplikácie a weby', 'Apps and websites')}</h3>
            <button className="textAction" onClick={() => select('apps', true)}>
              {t('Ďalšie aplikácie', 'More apps')}
              <AppWindow aria-hidden="true" />
            </button>
          </div>
          <div className="gallery">{cards(chosen(showcase.tools))}</div>
        </>
      ) : (
        <div className="gallery">{cards(list, 3)}</div>
      )}
      {featured && (
        <button className="secondary more" type="button" onClick={() => select('all', true)}>
          {t('Všetky projekty', 'All projects') + ' (' + projects.length + ')'}
          <LayoutGrid aria-hidden="true" />
        </button>
      )}
      {view === 'all' && !q && (
        <button className="secondary more" type="button" onClick={() => select('', true)}>
          {t('Späť na výber', 'Back to selected work')}
          <LayoutGrid aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

function About({ t, en }) {
  const journey = [
    [
      '2019 / 20',
      t('Hardvér PC', 'PC hardware'),
      t(
        'Ročníková práca na SOŠ elektrotechnickej v Trnave.',
        'School project at the Secondary Technical School of Electrical Engineering in Trnava.',
      ),
    ],
    [
      '01 / 2026',
      'GodotQuest',
      t(
        'Dve úrovne, zber mincí a herné udalosti cez signály v GDScripte.',
        'Two levels, coin pickups and gameplay events using GDScript signals.',
      ),
    ],
    [
      '10 / 2026',
      'Nanite',
      t(
        'Porovnanie časov snímok a GPU v Unreal Engine 5.7.4.',
        'Frame and GPU time comparisons in Unreal Engine 5.7.4.',
      ),
      'frame',
    ],
    [
      '11 / 2026',
      'Numerion',
      t(
        'Matematická adventúra v Unity s výpravami a terénnym denníkom.',
        'A Unity maths adventure with expeditions and a field journal.',
      ),
      'numerion',
    ],
    [
      '12 / 2026',
      'CLOCKWORK',
      t(
        'Zostava 0.24 rozlišuje postup montáže SATA a M.2 diskov.',
        'Build 0.24 distinguishes SATA and M.2 installation procedures.',
      ),
      'clockwork',
    ],
    [
      '12 / 2026',
      'Montio',
      t(
        'Samostatná simulácia odmien pre partnerov, kontroly žiadostí a prípravy výplat.',
        'A separate simulation of partner rewards, claim review and payout preparation.',
      ),
      'montio-workflow',
    ],
  ];
  return (
    <section className="about" id="o-mne">
      <div className="wrap">
        <article>
          <h2>{t('O mne', 'About me')}</h2>
          <p>
            {t(
              'Ako zistiť, či má úroveň riešenie? V Harbor Shift nájde nápoveda najkratší postup aj po nesprávnom ťahu. V nástroji Level Kit si môžeš poskladať mapu a hneď si overiť, či sa dá dokončiť.',
              'How can you tell if a level is solvable? In Harbor Shift, the hint system finds a shortest path even after a wrong move. In Level Kit, you can build a map and immediately test whether it can be completed.',
            )}
          </p>
          <p>
            {t(
              'V Numerione si hráč zaznamenáva výpravy do terénneho denníka. Medzi aplikáciami nájdeš aj samostatnú simuláciu postupu z Montia s vymyslenými údajmi a nástroje na prácu s otvorenými dátami. Nové prototypy vznikli s pomocou AI.',
              'In Numerion, players record expeditions in a field journal. The apps include an independent simulation of the Montio workflow with fictional data and tools for exploring open data. The new prototypes were built with AI assistance.',
            )}
          </p>
          <div className="row">
            <a
              className="secondary"
              href={en ? '/Ivan-Beneda-Portfolio-en.pdf' : '/Ivan-Beneda-Portfolio-sk.pdf'}
              target="_blank"
              rel="noreferrer"
              type="application/pdf"
            >
              <FileText />
              {t('Hry · PDF', 'Games · PDF')}
            </a>
            <a
              className="secondary"
              href={en ? '/Ivan-Beneda-Apps-en.pdf' : '/Ivan-Beneda-Apps-sk.pdf'}
              target="_blank"
              rel="noreferrer"
              type="application/pdf"
            >
              <FileText />
              {t('Aplikácie · PDF', 'Apps · PDF')}
            </a>
            <a
              className="secondary"
              type="application/pdf"
              target="_blank"
              rel="noreferrer"
              href={cityFile(null, en, t)[1]}
            >
              <FileText />
              Trnava · PDF
            </a>
            <a className="secondary" href="https://github.com/Ivan-Beneda">
              <GH />
              Ivan-Beneda
            </a>
          </div>
        </article>
        <div className="history">
          {journey.map(([year, name, desc, id]) => (
            <div key={year + name}>
              <time>{year}</time>
              <div>
                <b>{id ? <a href={route(id, en)}>{name}</a> : name}</b>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function ReturnLink({ order, t, en }) {
  const [back, allowBack] = useState(null);
  useEffect(() => {
    if (!document.referrer) return;
    const ref = new URL(document.referrer);
    if (ref.origin !== location.origin || ref.pathname !== '/' || ref.searchParams.get('p')) return;
    const previous = window.navigation?.entries?.()[window.navigation.currentEntry.index - 1]?.url;
    const source = previous && new URL(previous);
    if (ref.searchParams.has('watch')) return;
    allowBack({
      path: cataloguePath(en, ref.searchParams.get('view') || ''),
      same:
        source &&
        source.origin === ref.origin &&
        source.pathname === ref.pathname &&
        source.search === ref.search,
    });
  }, []);
  const url = order.length ? pickPath(order, en) : back?.path || cataloguePath(en, 'all');
  return (
    <a
      className="returnLink"
      href={url.includes('#') || order.length ? url : url + '#projekty'}
      onClick={(e) => {
        if (!order.length && back?.same && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          history.back();
        }
      }}
    >
      <LayoutGrid aria-hidden="true" />
      {order.length
        ? t('Späť na výber', 'Back to selection')
        : t('Späť na projekty', 'Back to projects')}
    </a>
  );
}

function Detail({ p, t, en, map, projects, order, demo, onStep, study, point, onStudy }) {
  const recording = (p.id === 'frame' && studyFilm(study)) || preferredFilm(p, en);
  const viewer = useRef(null);
  const Component = available[p.id],
    related = projects.find((x) => x.id === p.related);
  const link = p.source || (p.file ? repo + '/blob/main/' + p.file : null);
  return (
    <main id="detail-main" className="wrap detail" tabIndex={-1}>
      <div className="backStrip">
        <ReturnLink order={order} t={t} en={en} />
        {recording && (
          <a href={filmPath(recording, en)} className="watchThis">
            <Clapperboard aria-hidden="true" />
            {t('Pozrieť video', 'Watch video')}{' '}
            <time>{timecode(duration[recording])}</time>
          </a>
        )}
      </div>
      <div className="detailHeading">
        <div>
          <div className="micro">{[typeName(p.type, t), ...p.tech].join(' · ')}</div>
          <h1>{p.title}</h1>
        </div>
        <div className="row">
          <GalleryButton id={p.id} viewer={viewer} t={t} />
          {p.id === 'minitrnava-lab' && <Reel town en={en} t={t} />}
          <Share
            key={p.id === 'frame' ? studySuffix(study, point) : p.id}
            t={t}
            path={
              p.id === 'loans'
                ? loanLink(loanSnapshot(demo), en)
                : p.id === 'frame' && study
                  ? route(p.id, en) + studySuffix(study, point)
                  : order.length
                    ? route(p.id, en, decode(map) ? map : null)
                    : undefined
            }
          />
          {p.download && <WindowsRelease p={p} t={t} />}
          {link && (
            <a className="secondary" href={link} target="_blank" rel="noreferrer">
              <GH />
              {p.id === 'numerion'
                ? t('Kód a testy v C#', 'C# code and tests')
                : t('Zdrojový kód', 'Source code')}
            </a>
          )}
          {p.live && (
            <a className="primary" href={p.live} target="_blank" rel="noreferrer">
              <Play fill="currentColor" />
              {p.type === 1
                ? t('Hrať', 'Play')
                : p.id === 'cabin'
                  ? t('Pôvodný web', 'Original site')
                  : t('Otvoriť web', 'Open site')}
            </a>
          )}
        </div>
      </div>
      {!p.embed && p.type === 1 && <FirstSteps p={p} t={t} en={en} />}
      {p.embed ? (
        <Lab key={p.id + en} p={p} t={t} en={en} />
      ) : p.video && !Component && !p.companion ? (
        <Footage p={p} t={t} />
      ) : Component ? (
        <Component game={p.id} t={t} en={en} map={decode(map) ? map : null} onStudy={onStudy} />
      ) : (
        <Study viewer={viewer} p={p} t={t} en={en} seed={demo} order={order} onStep={onStep} />
      )}
      {p.video && (p.embed || Component || p.companion) && (
        <details className="nativeClip">
          <summary>
            <CirclePlay aria-hidden="true" />
            {p.id === 'cabin'
              ? t('Záznam zimnej prehliadky · ', 'Winter tour · ') + p.companion.title
              : p.companion
                ? t('Záznam webovej hry · ', 'Browser game recording · ') + p.companion.title
                : p.webFilm && p.type !== 1
                  ? t('Ukážka práce v aplikácii', 'Application walkthrough')
                  : p.webFilm
                    ? t('Záznam hry v prehliadači', 'Browser gameplay recording')
                    : t('Záznam z hry pre Windows', 'Windows gameplay recording')}{' '}
            <span>{filmTechnology(p, recording)}</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <Footage p={p} t={t} key={study} study={study} />
        </details>
      )}
      <ModelDetail slug={p.id} t={t} en={en} />
      <div className="detailText">
        <div>
          <h2>{t('O projekte', 'About the project')}</h2>
          <div className="micro">
            {p.year ? p.year + ' · ' : ''}
            {p.role ||
              t('Webový prototyp s podporou AI · 12/2026', 'AI-assisted web prototype · 12/2026')}
          </div>
          <Screens key={p.id} p={p} t={t} viewer={viewer} />
        </div>
        <div>
          <p>{p.detail}</p>
          {!p.embed && p.guide && <p>{p.guide}</p>}
          {p.id === 'snowline-47' && (
            <p className="disclosure">
              {t(
                'Web načíta približne 14 MB. Postup ostáva v tomto prehliadači. Po návrate sa cesta obnoví na poslednej stanici. Nastavenia ponúkajú menej pohybu, nižšie detaily aj automatické brzdenie.',
                'The web player loads about 14 MB. Progress stays in this browser and resumes at the last station. The settings include reduced motion, lower detail and automatic braking.',
              )}
            </p>
          )}
          {p.note && !p.video && <p className="disclosure">{p.note}</p>}
          {p.download && (
            <p className="disclosure">
              {t(
                'Verzia pre Windows x64 je nepodpísaná. Pred spustením rozbaľ celý ZIP. Na GitHube je dostupný aj kontrolný súčet SHA-256.',
                'The Windows x64 build is unsigned. Extract the entire ZIP before starting it. The release page includes its SHA-256 checksum.',
              )}
            </p>
          )}
          {p.type === 1 && Component && (
            <p className="disclosure">
              {t(
                'Server overí priebeh hry a uloží iba najvyššie skóre pre úroveň, bez mena alebo účtu. Osobný rekord ostáva v prehliadači.',
                'The server replays the run and stores only the best score per level without a name or account. Personal records stay in your browser.',
              )}
            </p>
          )}
          <div className="row">
            {cityProjects.includes(p.id) && <CitySheet id={p.id} t={t} en={en} />}
            {(p.id === 'protisvit' || p.id === 'medznik') && (
              <a className="secondary" href={'/?p=frame&study=' + p.id + (en ? '&lang=en' : '')}>
                <FileText aria-hidden="true" />
                {t('Porovnať výkon vo Frame Labe', 'Compare timings in Frame Lab')}
              </a>
            )}
            {p.id === 'frame' && (
              <a className="secondary" href={'/?p=medznik' + (en ? '&lang=en' : '')}>
                <Play aria-hidden="true" />
                {t('Hra Medzník', 'Medzník game')}
              </a>
            )}
            {p.id === 'frame' && (
              <a className="secondary" href={'/?p=protisvit' + (en ? '&lang=en' : '')}>
                <Play aria-hidden="true" />
                {t('Hra Protisvit', 'Protisvit game')}
              </a>
            )}
            {p.id === 'kota-terrain' && (
              <a
                className="secondary"
                target="_blank"
                rel="noreferrer"
                href={p.source + '/blob/main/docs/ENGINES.md'}
              >
                <FileText aria-hidden="true" />
                {t('Import do Unity a Unrealu', 'Unity and Unreal import')}
              </a>
            )}
            {p.id === 'island-lab' && (
              <a
                className="secondary"
                target="_blank"
                rel="noreferrer"
                href={p.source + '/tree/main/Unity'}
              >
                <FileText aria-hidden="true" />
                {t('Importér pre Unity', 'Unity importer')}
              </a>
            )}
            {p.id === 'meshledger' && (
              <a
                className="secondary"
                target="_blank"
                rel="noreferrer"
                href={p.source + '/blob/main/docs/windows.md' + (en ? '#english' : '#slovensky')}
              >
                <FileText aria-hidden="true" />
                {t('Príklady pre PowerShell', 'PowerShell examples')}
              </a>
            )}
            {p.id === 'atlas-forge' && (
              <a
                className="secondary"
                target="_blank"
                rel="noreferrer"
                href={p.source + '/blob/main/docs/godot.md' + (en ? '' : '#slovensky')}
              >
                <FileText aria-hidden="true" />
                {t('Návod pre Godot 4', 'Godot 4 guide')}
              </a>
            )}
            {related && (
              <a className="primary" href={route(related.id, en)}>
                {related.title}
              </a>
            )}
            <a className="secondary" href={cataloguePath(en, 'all')}>
              <LayoutGrid />
              {t('Všetky projekty', 'All projects')}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
export default function Portfolio({ id, en, map, view, picks, seed, watch }) {
  const [watchId, cue] = useState(watch);
  const [demo, recordDemo] = useState(seed);
  const [{mode:study,point}, setStudy] = useState({mode:'',point:''});
  const [section, setSection] = useState(views.includes(view) ? view : '');
  const [ready, setReady] = useState(false),
    [menu, toggle] = useState(false),
    [active, mark] = useState(id ? 'projekty' : 'uvod');
  const t = translation(en),
    projects = collection(t),
    order = parsePicks(picks, projects),
    p = projects.find((x) => x.id === id);
  const films = watchId && !p && !order.length ? programme(projects, t) : [];
  const playing = films.find((f) => f.id === watchId);
  const home = en ? '/?lang=en' : '/';
  useEffect(() => {
    if (playing) document.title = playing.titleLine + ' · Video · Ivan Beneda';
    else if (!p && !order.length) document.title = collectionMeta(section, translation(en)).title;
  }, [section, en, id, order.length, playing?.id]);
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'sk';
    setReady(true);
    if (p || playing) return;
    const listen = () => {
      let anchor = 'uvod';
      for (const token of ['projekty', 'o-mne'])
        if (
          document.getElementById(token)?.getBoundingClientRect().top <=
          window.innerHeight * 0.36
        )
          anchor = token;
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
        anchor = 'o-mne';
      mark(anchor);
    };
    listen();
    window.addEventListener('scroll', listen, { passive: true });
    return () => window.removeEventListener('scroll', listen);
  }, [en, id, !!playing]);
  useEffect(() => {
    if (!menu) return;
    const mobile = matchMedia('(max-width: 680px)');
    const collapse = () => {
      if (!mobile.matches) toggle(false);
    };
    mobile.addEventListener('change', collapse);
    return () => mobile.removeEventListener('change', collapse);
  }, [menu]);
  // One set of links. The expanded list belongs immediately after its button
  // in the keyboard order. Wide screens keep the links before the language switch.
  const navigation = (
    <nav
      id="site-nav"
      aria-label={t('Hlavná ponuka', 'Main menu')}
      className={menu ? 'open' : ''}
    >
      {[
        ['uvod', t('Úvod', 'Home')],
        ['projekty', t('Projekty', 'Projects')],
        ['screening', t('Videá', 'Videos')],
        ['gamedev', t('Pre štúdiá', 'For studios')],
        ['o-mne', t('O mne', 'About')],
      ].map(([key, title]) => (
        <a
          data-active={
            playing
              ? key === 'screening'
              : active === 'projekty' && section === 'gamedev' && !p
                ? key === 'gamedev'
                : active === key
          }
          key={key}
          href={
            key === 'screening'
              ? filmPath(playing?.id || (p && preferredFilm(p, en)) || 'vetrisko-light', en)
              : key === 'gamedev'
                ? cataloguePath(en, 'gamedev')
                : (p ||
                  playing ||
                  order.length ||
                  (key === 'projekty' && section === 'gamedev')
                    ? home
                    : '') +
                  '#' +
                  key
          }
          onClick={() => toggle(false)}
        >
          {title}
        </a>
      ))}
    </nav>
  );
  return (
    <div lang={en ? 'en' : 'sk'} data-ready={ready ? 'yes' : 'no'}>
      <a
        className="skipMain"
        href={playing ? '#screening' : p ? '#detail-main' : '#projekty'}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          const destination = document.getElementById(event.currentTarget.hash.slice(1));
          if (!destination) return;
          // The skip is a focus move within this document. It must not consume
          // Back, which restores the previously filtered catalogue and card.
          event.preventDefault();
          destination.focus({ preventScroll: true });
          destination.scrollIntoView({ block: 'start', behavior: 'instant' });
        }}
      >
        {playing
          ? t('Prejsť na video', 'Skip to video')
          : p
            ? t('Preskočiť na projekt', 'Skip to project')
            : t('Prejsť na projekty', 'Skip to projects')}
      </a>
      <header
        id="uvod"
        onKeyDown={(e) => {
          if (menu && e.key === 'Escape') {
            toggle(false);
            e.currentTarget.querySelector('.menu')?.focus();
          }
        }}
        onBlur={(e) => {
          if (menu && !e.currentTarget.contains(e.relatedTarget)) toggle(false);
        }}
      >
        <div className="wrap headerRow">
          <a className="logo" href={home}>
            <img width="38" height="32" src="/favicon.svg" alt="" />
            Ivan Beneda
          </a>
          {!menu && navigation}
          <div className="row topTools">
            <a
              className="lang"
              href={
                playing
                  ? filmPath(playing.id, !en)
                  : p
                    ? (p.id === 'loans'
                        ? loanLink(loanSnapshot(demo), !en)
                        : route(p.id, !en, decode(map) ? map : null)) +
                      (p.id === 'frame' ? studySuffix(study, point) : '') +
                      (order.length ? '&list=' + order.join(',') : '')
                    : order.length
                      ? pickPath(order, !en)
                      : cataloguePath(!en, section)
              }
              title={en ? 'Slovenčina' : 'English'}
            >
              <Globe />
              {en ? 'SK' : 'EN'}
            </a>
            <a
              className="secondary headGit"
              href="https://github.com/Ivan-Beneda"
              aria-label="GitHub"
            >
              <GH />
              <span>GitHub</span>
            </a>
            <button
              className="menu square"
              aria-expanded={menu}
              aria-label="Menu"
              aria-controls="site-nav"
              type="button"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                toggle(!menu);
              }}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
          {menu && navigation}
        </div>
      </header>
      {playing ? (
        <Screening programme={films} cut={playing} onChoose={cue} t={t} en={en} />
      ) : p ? (
        <Detail
          study={study}
          point={point}
          onStudy={setStudy}
          p={p}
          t={t}
          en={en}
          map={map}
          projects={projects}
          order={order}
          demo={demo}
          onStep={recordDemo}
        />
      ) : order.length ? (
        <Folio order={order} projects={projects} en={en} t={t}>
          {order.map((slug) => (
            <Card
              p={projects.find((p) => p.id === slug)}
              key={slug}
              t={t}
              en={en}
              eager
              order={order}
            />
          ))}
        </Folio>
      ) : (
        <main>
          <section className="hero">
            <img
              fetchPriority="high"
              src="/viaduct.webp"
              srcSet="/viaduct-small.webp 1344w, /viaduct.webp 2560w"
              sizes="(max-width: 680px) 174vw, 100vw"
              alt=""
              className="scenery"
              width="2560"
              height="1040"
            />
            <div className="heroShade" />
            <div className="flurry" aria-hidden="true">
              {Array.from({ length: 42 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    '--x': ((i * 37.31) % 100) + '%',
                    '--y': ((i * 67.32) % 86) + '%',
                    '--delay': (i % 10) * 0.123 + 's',
                  }}
                />
              ))}
            </div>
            <div className="wrap heroContent">
              <div className="intro">
                <div className="role">
                  {t('Vývoj hier a softvéru', 'Gameplay & software development')}
                </div>
                <h1>
                  Ivan Beneda<span>.</span>
                </h1>
                <p>
                  {t(
                    'Študujem aplikovanú informatiku na UCM v Trnave. Baví ma programovať hernú logiku v Unity a Unreale a tvoriť nástroje pre dizajnérov.',
                    'I study applied computer science at UCM in Trnava, Slovakia. I enjoy programming gameplay in Unity and Unreal and building tools for designers.',
                  )}
                </p>
                <div className="row">
                  <a className="primary" href="#projekty">
                    {t('Pozrieť projekty', 'View projects')}
                    <LayoutGrid aria-hidden="true" />
                  </a>
                  <Reel t={t} en={en} />
                </div>
              </div>
              <div className="crossingCredit">
                <a href={route('snowline-47', en)}>
                  <Gamepad2 aria-hidden="true" /> Snowline 47
                </a>
                <Ambience t={t} />
              </div>
            </div>
          </section>
          <ProjectsGallery projects={projects} en={en} t={t} view={section} setView={setSection} />
          <About t={t} en={en} />
        </main>
      )}
      <footer>
        <div className="wrap">
          <span>© 2026 Ivan Beneda</span>
          <a href={repo}>
            <GH />
            {t('Kód portfólia', 'Portfolio source')}
          </a>
        </div>
      </footer>
    </div>
  );
}

import { labs } from './labs.js';
export const repo = 'https://github.com/Ivan-Beneda/portfolio';
export const contribution =
  'https://github.com/UCM-MS/Amogus67-Numerion/commit/b837448bc91d2d6e1741629cbfbd188fbbc2d052';
const archive = (t) => [
  {
    id: 'ember',
    title: 'Ember Run',
    type: 1,
    tech: ['TypeScript', 'Canvas 2D'],
    file: 'lib/arcade.ts',
    desc: t(
      'Dvojskokom cez horské ruiny. Zbieraj kryštály a vydrž do západu slnka.',
      'Double-jump through mountain ruins and collect crystals before sunset.',
    ),
    detail: t(
      'Druhý skok vynuluje zvislú rýchlosť, takže hráč môže meniť dráhu aj pri páde. Hra beží v krokoch po 1/60 sekundy. Server zopakuje stlačenia na rovnakej trati a sám vypočíta skóre.',
      'The second jump resets vertical speed, so a player can recover on the way down. The game advances in 1/60 second ticks. The server replays the inputs on the same course and calculates the score.',
    ),
  },
  {
    id: 'numerion',
    title: 'Numerion',
    type: 1,
    tech: ['Unity', 'C#', 'Web'],
    year: '11/2026',
    source: contribution,
    live: 'https://lumen-kroniky-poznania.vezen.chatgpt.site',
    role: t('Tímový projekt · herná logika', 'Team project · gameplay programming'),
    desc: t(
      'Matematická adventúra pre školákov s výpravami a spoločníkmi.',
      'A maths adventure for students, with expeditions and companions.',
    ),
    detail: t(
      'V tímovom projekte som pracoval na krokoch sprievodcu a pravidlách terénneho denníka. Hra eviduje návštevu ostrova, otvorenie učebnice a zvládnutie testu pre konkrétny ročník. C# testy kontrolujú aj opakované udalosti. Odkaz na kód vedie na moju zmenu z 30. novembra. Webová verzia akadémie sa ďalej vyvíja.',
      'My contribution to the team project covers tutorial steps and field journal rules. The game tracks island visits, textbook access and test completion by school grade. C# tests also check repeated events. The source link points to my November 30 change. The web edition of the academy continues to evolve.',
    ),
  },
  {
    id: 'luna',
    title: 'Luna Drift',
    type: 1,
    tech: ['TypeScript', 'Canvas 2D'],
    file: 'lib/arcade.ts',
    desc: t(
      'Päť pristátí na ľadovom mesiaci. Stráž si rýchlosť aj zásobu paliva.',
      'Five landings on an icy moon. Manage your velocity and fuel.',
    ),
    detail: t(
      'Pristátie závisí od zvislej a bočnej rýchlosti aj od polohy oboch nôh modulu. Každá misia mení gravitáciu, palivo a šírku plochy. Automatický test riadi trysky podľa odchýlky od cieľa a overuje, že sa dá pristáť vo všetkých misiách.',
      'Touchdown depends on vertical and lateral speed as well as both landing feet. Each mission changes gravity, fuel and pad width. An automated controller responds to position error to check that each pad can be reached safely.',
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
    desc: t(
      'Simulátor PC dielne od výberu komponentov po prvé spustenie.',
      'A PC workshop simulator from component selection to first boot.',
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
    tech: ['Unreal Engine 5', 'CSV', 'React'],
    file: 'app/FrameLab.jsx',
    role: t(
      'Merania z októbra 2026 · nový webový nástroj s podporou AI',
      'October 2026 measurements · new AI-assisted web tool',
    ),
    desc: t(
      'Porovnanie Nanite a LOD na 120 meraniach z Unreal Engine.',
      'Compare Nanite and LODs across 120 Unreal Engine benchmark runs.',
    ),
    detail: t(
      'V bakalárskom projekte sa venujem tomu, ako porovnávať výkon Nanite. V tomto nástroji môžeš zmeniť scénu, rozlíšenie aj metriku. Napríklad v rovnakej scéne porovnaj celkový čas snímky s časom GPU. Vlastné CSV sa spracuje priamo v prehliadači.',
      'My bachelor’s project explores how to benchmark Nanite. Change the scene, resolution or metric to see how the comparison changes. Try comparing frame and GPU times for the same scene. Imported CSV files are processed entirely in the browser.',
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
    desc: t(
      'Horská krajina s priestorovou paralaxou a pohyblivou atmosférou.',
      'A mountain landscape with layered parallax and atmospheric effects.',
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
    tech: ['TypeScript', 'BFS'],
    file: 'lib/crates.ts',
    related: 'editor',
    desc: t(
      'Osem hlavolamov s debnami a nápovedou, ktorá počíta cestu z tvojej pozície.',
      'Eight crate puzzles with hints computed from your current position.',
    ),
    detail: t(
      'Nápoveda hľadá najkratšiu postupnosť krokov prehľadávaním do šírky. Identické debny sa pri porovnávaní stavov dajú zameniť. To znižuje počet stavov bez zmeny pravidiel. Vlastnú mapu môžeš vytvoriť v editore.',
      'Hints use breadth-first search to find a shortest sequence of moves. Treating identical crates as interchangeable eliminates duplicate states without changing the rules. Create your own map in the editor.',
    ),
  },
  {
    id: 'editor',
    title: 'Level Kit',
    type: 2,
    tech: ['React', 'Workers', 'BFS'],
    file: 'app/Boards.jsx',
    related: 'crates',
    desc: t(
      'Editor máp pre Crate Trail s kontrolou riešiteľnosti a zdieľaním.',
      'A Crate Trail map editor with a solvability check and link sharing.',
    ),
    detail: t(
      'Mapa sa zmestí do 49 znakov. Server skontroluje obvod, počet debien, hráča a ciele. Potom prehľadá dosiahnuteľné stavy. Overená mapa sa dá poslať priamo v URL bez registrácie.',
      'A level fits in 49 characters. The server validates its border, crates, player and targets, then explores reachable states. Share a verified level in a URL without creating an account.',
    ),
  },
  {
    id: 'tune',
    title: 'Loop Deck',
    type: 2,
    tech: ['Web Audio', 'PCM'],
    file: 'lib/music.ts',
    desc: t(
      'Krokový sekvencer na tvorbu krátkych herných slučiek vo formáte WAV.',
      'A step sequencer for short game loops with WAV export.',
    ),
    detail: t(
      'Šesť tónov a dve bicie stopy vytvárajú jeden takt. Syntéza generuje zvukové vzorky priamo v prehliadači. Prehrávanie aj export využívajú tie isté vzorky, takže sa dĺžka slučky pri exporte nezmení.',
      'Six notes and two percussion tracks fill one bar. Audio is synthesized directly in the browser. Playback and export use the same samples to preserve loop length.',
    ),
  },
  {
    id: 'pixels',
    title: 'Pixel Forge',
    type: 2,
    tech: ['Canvas 2D', 'PNG'],
    file: 'app/Studio.jsx',
    desc: t(
      'Nakresli pixelovú postavu, rozhýb ju a exportuj pás snímok.',
      'Draw a pixel character, animate it and export a sprite sheet.',
    ),
    detail: t(
      'Každú snímku tvorí 256 indexov do palety vrátane priehľadnej farby. Zrkadlenie kreslí na obe strany plátna naraz. Výsledný pás PNG sa dá rozrezať v hernom engine na štvorce 16 × 16 pixelov.',
      'A frame stores 256 palette indices including transparency. Mirroring draws both sides of the canvas together. Slice the exported PNG into 16 × 16 tiles in a game engine.',
    ),
  },
  {
    id: 'flux',
    title: 'Flux Four',
    type: 1,
    tech: ['Minimax', 'TypeScript'],
    file: 'lib/flux.ts',
    desc: t(
      'Spoj štyri žetóny proti počítaču alebo druhému hráčovi.',
      'Line up four tokens against the computer or a second player.',
    ),
    detail: t(
      'Počítač hodnotí vodorovné, zvislé a šikmé štvorice. Na strednej obťažnosti pri výbere ťahu zohľadní aj najlepšiu odpoveď hráča. Dvaja ľudia môžu hrať na jednom zariadení.',
      'The computer evaluates horizontal, vertical and diagonal lines. On medium it also accounts for the player’s best reply. Two people can play locally on one device.',
    ),
  },
  {
    id: 'loans',
    title: 'PožičajMi',
    type: 2,
    tech: ['Flutter', 'Dart', 'SQLite'],
    year: '11–12/2026',
    extra: 'form',
    role: t('Školský projekt · mobilný prototyp', 'Course project · mobile prototype'),
    desc: t(
      'Aplikácia pre študentov na požičiavanie predmetov a sledovanie termínov.',
      'A student lending app with a catalogue and due dates.',
    ),
    detail: t(
      'Rozhranie sleduje cestu predmetu od ponuky až po vrátenie. Prototyp pracuje s lokálnou databázou SQLite, QR odovzdaním a prehľadom termínov. Keď používateľ odíde z rozpracovanej ponuky, aplikácia ho upozorní na neuložené zmeny.',
      'The interface follows an item from listing to return. The prototype uses a local SQLite database, QR handover and a due-date view. Leaving an unfinished listing prompts the user about unsaved changes.',
    ),
  },
];
const first = [
  'solstice-drift',
  'harbor-shift',
  'tideglass',
  'bellwood',
  'numerion',
  'skyweave',
  'amber-circuit',
  'atlas-obci',
  'prestup-bk',
  'kompas-ucm',
  'semester-fpv',
  'minitrnava-lab',
  'mestsky-servis',
  'rozpocet-trnavy',
  'montio-workflow',
  'dielna',
  'kurzovna',
  'atlas-forge',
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

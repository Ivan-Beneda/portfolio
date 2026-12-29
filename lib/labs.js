// Playable builds and tools with direct links to their source.
import { browserFilm, masters } from './films.js';
const recorded = new Set([
  'priehrada',
  'harbor-shift',
  'snowline-47',
  'copperwake',
  'vetrisko',
  'tideglass',
  'amber-circuit',
  'sachta',
  'protisvit',
  'medznik',
]);
const webFilms = new Set(['tideglass', 'amber-circuit']);
const loopCuts = { vetrisko: 'vetrisko-light', 'amber-circuit': 'amber-endurance' };
const filmTech = {
  'atlas-forge': 'Canvas 2D',
  kurzovna: 'Canvas + SVG',
  'kota-terrain': 'glTF',
  'kompas-ucm': 'OpenStreetMap',
  'semester-fpv': 'iCalendar',
  'island-lab': 'Three.js',
  pathsmith: 'C++',
  'prestup-bk': 'GTFS',
  'rozpocet-trnavy': 'CSV',
  'orbit-workshop': 'RK4',
  'economy-lab': 'Python',
  dvorna: 'D1',
  dielna: 'SQLite',
  'ink-trail': 'Godot 4',
  'atlas-obci': 'GIS',
  'mestsky-servis': 'D1',
  'montio-workflow': 'HTTP API',
  vyjazd: 'D1',
  rezia: 'D1',
  kolobeh: 'iCalendar',
  vydajna: 'Dart',
};
const entries = [
  [
    'kolobeh',
    'Kolobeh',
    2,
    ['JavaScript', 'SVG', 'iCalendar'],
    1,
    '',
    'vydajna',
    [
      'Šesť ľudí, jedna kalkulačka a dve prosby o pondelok. Stačí si vymeniť deň alebo treba zohnať druhý kus?',
      'Six students share one calculator. Two need it on Monday. Can they swap dates or do they need a second one?',
    ],
    [
      'Kolobeh hľadá rozpis na sedem dní pre dvoch až ôsmich ľudí. Berie do úvahy pevné termíny, poradie aj obľúbené dni. Na jeden až tri dni po sebe pridelí každému ten istý kus. Pred zmenou dohody ukáže, komu sa výpožička posunie.',
      'Plan seven days for two to eight people. Kolobeh honours fixed dates, queue order and preferred days. Each borrower keeps the same copy for one to three consecutive days. Preview who would have to move before agreeing to a change.',
    ],
    [
      'V rozpise pri B vyber Porovnať. Presun zmení termín všetkým šiestim. Skús Iné dni a porovnaj oba stĺpce. Ak B vyhovuje nedeľa, použi návrh. Potom si stiahni kalendár alebo vytlač preberací hárok.',
      'Choose Compare beside B in the rota. Moving A changes all six rows. Try Availability and compare the two columns. If Sunday suits B, apply the proposal. Download the calendar or print the handover sheet.',
    ],
    [
      'Nový hárok začne dnešným dňom. Ľudí označujú písmená. Rozpis zostane iba na otvorenej stránke a po obnovení sa stratí. Súbor .ics obsahuje pridelené termíny bez pozvánok. Knižnici ani škole nič neposiela.',
      'New sheet starts today. Each person has a letter. The rota stays in the open page and resets on reload. The .ics file contains assigned dates without invitations. Nothing is sent to a school or library.',
    ],
  ],
  [
    'vydajna',
    'Výdajňa',
    2,
    ['Flutter', 'Dart', 'C++', 'HTML'],
    1,
    '12.1 MB',
    'loans',
    [
      'Kamera stráca signál. O dve hodiny má ísť do ateliéru. Prijmi ju do servisu a nájdi náhradu bez zmeny termínu.',
      'A camera keeps losing signal. A studio needs it in two hours. Check it in for service and find a substitute without changing the booking.',
    ],
    [
      'Výdajňa sleduje 24 kusov techniky. Porovná päť zostáv, skontroluje kolízie pri zmene termínu a vybaví aj vrátenie po častiach. Na webe aj vo Windows si môžeš uložiť preberací list, kalendár alebo inventár.',
      'Track 24 pieces of equipment. Compare five kits, catch scheduling conflicts and check in only the items that came back. Both the web and Windows apps export a handover record, calendar event and inventory.',
    ],
    [
      'Vo V-204 označ pri kamere výpadky signálu a pri statíve možnosť V poriadku. Potvrď príjem, otvor V-206 a vymeň kameru za KAM-02. V Servise vyskúšaj oba výsledky skúšky.',
      'On V-204, mark the camera for signal loss and the tripod in good condition. Confirm check-in, open V-206 and switch to KAM-02. In Service, try both test outcomes.',
    ],
    [
      'Samostatná výučbová ukážka s vymyslenými údajmi. Po obnovení stránky alebo zatvorení programu sa zmena začne odznova. QR otvorí nový príklad. Na spustenie nepodpísanej verzie pre Windows potrebuješ Visual C++ v14 x64.',
      'Independent training app with fictional equipment records. Reloading the page or restarting resets the shift. Each QR link starts a new exercise. The unsigned Windows build needs the Visual C++ v14 x64 runtime.',
    ],
  ],
  [
    'medznik',
    'Medzník',
    1,
    ['Unreal Engine 5.9', 'C++', 'Blender'],
    0,
    '457.9 MB',
    'kota-terrain',
    [
      'Október 1978. Dva plány ukazujú medzník číslo 24 na rôznych miestach. Kým dolinu zasype sneh, musíš rozhodnúť, kadiaľ povedie lanovka.',
      'October 1978. Two plans put survey post 24 in different places. Before the snow closes the valley, you must decide where the cableway can run.',
    ],
    [
      'Postav statív na brehu plesa. Zameraj oranžový terč z dvoch miest a prejdi k priesečníku v mape. Stopy pri chate, výpovede z poľného telefónu a usadeniny vo vzorkách vody menia, ktoré zo štyroch odporúčaní môžeš podpísať. Po návrate do doliny uvidíš následky. V zime ťa čaká nový cieľ a meranie z troch stanovíšť.',
      'Set up a tripod by the lake. Take bearings on the orange signal from two stations and walk to the intersection on your map. Boot prints, calls on the field phone and sediment in water samples determine which of four reports you can sign. Return to see the consequences. In winter, a new target requires a third bearing.',
    ],
    [
      'Rozbaľ celý ZIP, prečítaj si ENGINE.txt a spusti Medznik.exe. Do chaty s červenou strechou vojdi od plesa. Vezmi zelený kufrík. Na stanovisku A stlač E, kolieskom priblíž terč a so Shiftom dolaď smer. Cez E ho zapíš. M otvorí mapu, J denník a H pomôcku.',
      'Extract the ZIP, read ENGINE.txt and run Medznik.exe. Press F2 for English. Enter the red-roofed lodge from the lake side and take the green case. At station A press E, zoom with the wheel, hold Shift for fine adjustments and press E to log your bearing. M opens the map, J the journal and H a hint.',
    ],
    [
      'Postup sa ukladá do počítača. Nová výprava nahradí predošlú. Obe videá ukazujú zostrih z hry pre Windows s automatizovaným ovládaním a zvukom hry. Reliéf fiktívnej Sklenej doliny vznikol úpravou výrezu z modelu slovenských Tatier.',
      'Progress stays on this PC. A new expedition replaces the previous one. Both films are edited from the Windows game with scripted input and in-game sound. The fictional Sklená valley adapts part of an elevation model of the Slovak Tatras.',
    ],
  ],
  [
    'protisvit',
    'Protisvit',
    1,
    ['Unreal Engine 5.9', 'C++', 'Blender'],
    0,
    '244.3 MB',
    'sachta',
    [
      'Zajtra otvárajú výstavu. V prázdnej galérii sa však už rozsvietilo umelé slnko a Zora prestala dvíhať telefón.',
      'The exhibition opens tomorrow. Inside the empty gallery, a mechanical sun has come to life and Zora has stopped answering the phone.',
    ],
    [
      'V šiestich sálach galérie Slnovrat máš v rukách projektor V‑6. Zachyť strelu zábleskom, natoč zrkadlá a traf odrazom do prijímača. Ak chceš vyvolať negatív, musíš na chvíľu prestať strieľať. Všetkých šesť fotografií z jedného prechodu zmení koniec príbehu.',
      'Carry the V‑6 projector through six halls of the Solstice Gallery. Intercept incoming shots with a flash, turn the mirrors and bounce light into a receiver. Developing a negative means holding your fire. Collecting all six photographs in a single visit changes the ending.',
    ],
    [
      'Rozbaľ celý ZIP a spusti Protisvit.exe. V átriu sa postav do mosadzného kruhu. Podrž pravé tlačidlo myši, nájdi kríž a cez Q alebo E nastav zrkadlo. Ľavým tlačidlom vyšleš záblesk. Tab otvorí plán sály.',
      'Extract the ZIP and open Protisvit.exe. Press L to switch languages. Stand in the brass ring, hold the right mouse button to focus on the cross, and turn the mirror with Q or E. Left-click to fire a pulse. Tab opens the floor plan.',
    ],
    [
      'Hra a záznam obsahujú jasné záblesky. Kamera má nastaviteľný pohyb, hra ponúka popisy zvukov, tri náročnosti, dva konce a režim Inverzia. Obe jazykové verzie videa vznikli vo vydaní pre Windows s automatizovaným ovládaním a pôvodným zvukom hry.',
      'The game and footage contain bright flashes. Camera motion can be reduced and sound captions enabled. There are three difficulty levels, two endings and a replay mode called Inversion. Both recordings use the released Windows build, scripted input and in-game audio.',
    ],
  ],
  [
    'rezia',
    'Réžia',
    2,
    ['Go', 'SQLite', 'D1', 'JavaScript'],
    1,
    '5.9 MB',
    'vyjazd',
    [
      'Premiéra má pevný začiatok a program mešká. Uprav dĺžky vstupov a daj pokyn zvuku, svetlám, obrazu aj pódiu.',
      'The premiere has a hard start and the show is running late. Trim the rundown and cue sound, lights, video and stage.',
    ],
    [
      'V modelovej Noci v depe riadiš dvanásť vstupov. Pult ukáže, čo môžeš skrátiť a či sú oddelenia pripravené. Počas pauzy sa zastaví odpočet vstupu, čas programu však beží ďalej. V zázname porovnáš plánované a skutočné časy.',
      'Call twelve cues for a fictional event called Night at the Depot. The desk suggests cuts and tracks which departments are standing by. Holding freezes the cue countdown while the show clock keeps running. The report compares planned and actual times.',
    ],
    [
      'Na pulte potvrď skrátenie o 30 sekúnd. Vyber Pripraviť, potvrď všetky štyri oddelenia a stlač GO. Počas vstupu vyskúšaj pauzu a sleduj rozdiel medzi hodinami.',
      'Accept the 30-second cut. Call standby, acknowledge all four departments and press GO. Hold the cue and watch the two clocks diverge.',
    ],
    [
      'Webová skúška pracuje s vymysleným podujatím a dočasnou reláciou. V programe pre Windows môžeš pripraviť vlastný program, otvoriť tímový monitor a uložiť skúšku v miestnej databáze.',
      'The browser rehearsal uses a fictional show and a temporary session. In the Windows edition you can build your own rundown, open a crew monitor and save rehearsals locally.',
    ],
  ],
  [
    'vyjazd',
    'Výjazd',
    2,
    ['Python', 'SQLite', 'D1', 'SVG'],
    1,
    '11.2 MB',
    'dielna',
    [
      'Podjazd je pod vodou a na Družstevnej nesvietia lampy. Oplatí sa posádke zájsť po ceste ešte na sídlisko?',
      'The underpass is flooded and the lights are out on Union Street. Can the crew fit in a call at South Estate on the way?',
    ],
    [
      'Porovnaj skoršie termíny s plánom, ktorý obmedzí čas na cestách. Výjazd prepočíta trasy až pre šesť nových zásahov, zachová dohodnuté termíny a skontroluje aj prestávky posádok. Materiál vyhradí až po potvrdení celého plánu. Po návrate odpíše zo skladu skutočnú spotrebu.',
      'Compare early starts with a cap on extra driving. Plan up to six new jobs around booked appointments and crew breaks. Parts are held only when the whole plan is confirmed. Close each job with the amount actually used.',
    ],
    [
      'V Plánovači porovnaj plány A a B pri zásahu V–245. Zisti, prečo môže posádka začať o 135 minút skôr. Zvýš limit jazdy zo 60 na 76 minút a skontroluj, či sa do plánu zmestí aj V–242.',
      'In Planner, compare the two starts for V–245. What makes it possible to start 135 minutes earlier? Raise the extra driving cap from 60 to 76 minutes and see if V–242 now fits.',
    ],
    [
      'Javorov je vymyslený. Webová ukážka používa dočasnú reláciu. Vo verzii pre Windows môžeš viesť aj vlastnú knihu, zálohovať ju v SQLite, tlačiť rozpisy a vyvážať údaje do CSV. Pokyny sa posádkam neodosielajú.',
      'Javorov is fictional. The browser demo uses a temporary session. In the Windows app you can keep a local book, make SQLite backups, print rosters and export CSV. No instructions are sent to crews.',
    ],
  ],
  [
    'sachta',
    'Šachta',
    1,
    ['Unreal Engine 5.9', 'C++', 'Blender'],
    0,
    '374.5 MB',
    'priehrada',
    [
      'V bani zostali traja ľudia. Prečo sa vo vysielačke ozýva štvrtý hlas?',
      'Three people are trapped underground. Why is there a fourth voice on the radio?',
    ],
    [
      'Nastúp s dronom Líška do banského vozíka. O poradí záchranných jázd rozhoduješ na točni. V čerpacej stanici musíš uvoľniť uzáver, v zlievarni zoradiť značky a v Krištáľovej sieni zachytiť dve ozveny. Všetky tri medené pásky ti pri vysielači odomknú druhú možnosť.',
      'Ride the mine railway with Fox, a rescue drone. Choose the order of the rescues at the turntable. Release a valve in the pump station, sort plates in the foundry and pick up two echoes in the crystal chamber. Find all three copper tapes for another choice at the transmitter.',
    ],
    [
      'Vo Windows rozbaľ celý ZIP a spusti Sachta.exe. V menu vyber klávesom E novú zmenu. Tab otvorí denník a mapu. Keď sa priblíži Strážca, namier naňho prijímač a stlač Q.',
      'Extract the ZIP on Windows and run Sachta.exe. Press L to switch languages and E to start a new shift. Tab opens the journal and map. Point the receiver at the Warden and press Q to stun it.',
    ],
    [
      'Záznam z hry v Unreal Engine 5.9 s riadenými vstupmi a zvukom hry. Samostatná hra pre Windows ponúka dva závery, miestne ukladanie a pomalší režim Príbeh.',
      'Recorded in Unreal Engine 5.9 using scripted input and game audio. The standalone Windows game has two endings, local saves and a slower Story mode.',
    ],
  ],
  [
    'vetrisko',
    'Vetrisko',
    1,
    ['Unity 6', 'C#', 'UI Toolkit', 'Blender'],
    1,
    '51.7 MB',
    'tideglass',
    [
      'V Háji prestali mlieť mlyny a Adin otec je nezvestný. Len čo sa mlyn znova roztočí, ozvú sa aj dve sestry. Jedna chce osvetliť cestu pre vozy, druhá prievoz cez pleso.',
      'The mills in the Grove have fallen silent and Ada’s father is missing. Once the mill is turning again, two sisters need help. One wants to light the cart road, the other the ferry across the lake.',
    ],
    [
      'V údolí je 13 úloh. Zožeň tri pečate k mostu a poraz mosadzného jeleňa. Každý z troch koncov vo veži otvorí Otcov signál a neskôr let na plátennom krídle. V Sklenom dvore musíš presmerovať lúč cez sklá a zasiahnuť mloka skôr, než sa mu zatvorí rebro. O jedinej šošovke rozhodneš až pri odovzdaní.',
      'There are 13 quests in the valley. Find the three bridge seals and face the brass hart. All three tower endings lead to Father’s Signal and a flight on a canvas glider. In the glass court, bend a beam through the panes and strike the newt before its rib closes. You can change your mind about who gets the only lens until you hand it over.',
    ],
    [
      'WASD ovláda Adu, šípky kameru. Pri mlynárke Mile stlač F. Batoh otvoríš cez I, denník cez J. Pri peci raz stlač C a veď lúč cez A, S, D alebo dotykom. R vyšle poryv, medzerníkom uskočíš a cez Z zaútočíš. Prvé načítanie má približne 23 MB.',
      'Move with WASD, look with the arrows and press F to talk to Mila the miller. I opens the pack and J the journal. At the kiln, tap C once and steer the beam with A, S, D or touch. Use R for a gust, Space to dodge and Z to attack. The first load is about 23 MB.',
    ],
    [
      'Verzia 1.3 načíta aj pozície z 1.0 až 1.2. Tri miestne pozície majú zálohy. Web a Windows ukladajú postup oddelene. Druhé svetlo ukazuje aj dôsledok jednej voľby. Obe ukážky letu sú z verzie 1.2. Záznamy vznikli vo Windows so skriptovaným ovládaním. Hudba pochádza z OpenAI Sound.',
      'Version 1.3 reads saves from 1.0 to 1.2. Each of three local slots has a backup. Windows and browser saves are separate. A second light shows one choice and its outcome. Both flight videos are from 1.2. All three recordings use scripted input on Windows. Music was generated with OpenAI Sound.',
    ],
  ],
  [
    'priehrada',
    'Priehrada',
    1,
    ['Godot 4.7', 'GDScript', 'Blender'],
    1,
    '41.2 MB',
    'snowline-47',
    [
      'Poštárka Ema má na člne miesto na jediný náklad. Vytiahneš z komory listy zo zatopenej obce alebo hmlový zvon?',
      'Ema has room for one load on her mailboat. Will you lift the letters from the flooded village or bring up the fog bell?',
    ],
    [
      'V Poslednej pošte ťa hák vytiahne na lávku aj strhne pancier zo stroja. Debny s listami poslúžia ako kryt. Úder zvona zasa zastaví strely. Tvoja voľba zmení súboj so žeriavom aj záver cesty. Na dennej hliadke obnovíš prievoz a v Nočnej smene odprevadíš Lucernu cez zatopený viadukt.',
      'In The Last Mailboat, grapple up to the catwalks and tear armour from machines. Mail crates offer cover. The bell stops incoming fire when it rings. Your cargo changes both the crane fight and the ending. Restore the ferry on day patrol or escort the Lantern across the flooded viaduct on Night Watch.',
    ],
    [
      'Vyber Poslednú poštu. Klávesom F prestreľ zámok na modrých vrátach. Naľavo zamier na žltú kotvu a stlač E. Päť svetiel pod teplomerom ukazuje návrat lana. WASD slúži na pohyb, Q na odraz strely. Na mobile použi tlačidlo s hákom.',
      'Choose The Last Mailboat. Fire at the lock on the blue doors with F. Aim at the yellow anchor on the left and press E. Five lights below the heat dial track the cable. Move with WASD and reflect shots with Q. On a touchscreen, use the hook button.',
    ],
    [
      'Všetky tri výpravy môžeš začať samostatne. Každá má vlastné uloženie v zariadení. Videá ukazujú aj závery a používajú automatizované ovládanie. Posledná pošta je záznam z Godotu so zvukom hry. Záznam Nočnej smeny je bez zvuku.',
      'All three campaigns are available from the start, each with a separate local save. Recordings use scripted input and show the endings. The Last Mailboat was captured in Godot with in-game sound. The Night Watch recording is silent.',
    ],
  ],
  [
    'meshledger',
    'Meshledger',
    2,
    ['Go', 'WebAssembly', 'Three.js', 'glTF'],
    1,
    '2.8 MB',
    'atlas-forge',
    [
      'Na rádiu sa nezmenil ani jeden trojuholník. Prečo by jeho textúry mohli zabrať o tri štvrtiny menej pamäte?',
      'The radio still has the same triangle count. Why might its textures use three quarters less memory?',
    ],
    [
      'Dve verzie rádia Relay R18 zdieľajú geometriu. V druhom exporte sa zmenšili obrázky a štítky prestali používať zbytočnú kópiu. Na modeli vozidla Rook 06 zase rozdiel 45 760 trojuholníkov ukáže drôtená sieť kolies. Obe porovnania spracuje aj nástroj pre príkazový riadok v Go.',
      'The two versions of Relay R18 share their geometry. Smaller images and reusing a badge texture reduce the estimate. On the Rook 06 vehicle, inspect the wireframe wheels to see where 45,760 triangles went. The Go command-line tool can check both models.',
    ],
    [
      'Vyber Relay R18. Pri textúre displeja porovnaj oba exporty a priblíž si číslice. Zámena A a B ukáže, čo by neprešlo kontrolou pred vydaním.',
      'Choose Relay R18. Open the display texture and zoom in on the digits. Swap A and B to see which changes would fail the build checks.',
    ],
    [
      'Súbory GLB do 16 MiB zostávajú v zariadení. Odhad pre RGBA8 s mipmapami sa môže líšiť od skutočnej spotreby pamäte na grafickej karte. Balík Windows obsahuje nástroj pre príkazový riadok.',
      'Self-contained GLB files up to 16 MiB stay on your device. The RGBA8 estimate with mipmaps can differ from actual GPU memory use. The Windows download contains the command-line tool.',
    ],
  ],
  [
    'harbor-shift',
    'Harbor Shift',
    1,
    ['Unreal Engine 5.9', 'C++', 'WebAssembly', 'Blender'],
    1,
    '235.5 MB',
    'tideglass',
    [
      'Kam presunieš posledný kontajner, aby sa protiváha žeriava zastavila na správnej výške?',
      'Where should the last container go to bring the crane’s counterweight to the right height?',
    ],
    [
      'V prístave je 36 hlavolamov. Cez deň triediš kontajnery podľa pruhov. V noci platí rozpis uzávierok. Pri západe slnka každý zdvih doprava posunie protiváhu nahor o počet pruhov na náklade, presun doľava ju spustí. Loď môže odplávať, až keď náklad aj závažie skončia na správnom mieste.',
      'Across 36 puzzles, each shift changes the crane rules. Sort containers by stripe count during the day and work around a closure schedule at night. At sunset a lift to the right raises the counterweight by the number of stripes. A left lift lowers it. Both cargo and weight have to finish in the right place.',
    ],
    [
      'Vyber dve móla myšou, dotykom alebo číslami 1 až 5. B otvorí Protiváhu, N nočnú zmenu. F ukáže rozbor možných zdvihov. Z vráti posledný ťah aj polohu závažia.',
      'Select two bays by clicking, tapping or pressing 1–5. B opens Counterweight, N the night watch. Use F to compare lifts and Z to undo a move, including the weight change.',
    ],
    [
      'Záznam je zo zostavenia pre Windows v Unreal Engine 5.9 so zvukmi žeriava. Web používa Three.js a rovnaké pravidlá v C++ cez WebAssembly. Rozohraná zmena aj nastavenia zostanú na tomto zariadení.',
      'The film shows the Windows build in Unreal Engine 5.9 with in-game crane sounds. The web edition uses Three.js and the same C++ rules through WebAssembly. Unfinished routes and settings stay on this device.',
    ],
  ],
  [
    'tideglass',
    'Tideglass',
    1,
    ['Unity 6', 'C#', 'URP'],
    1,
    '43.5 MB',
    'harbor-shift',
    [
      'Otáčaním kanálov priveď vodu k majákom. V záhradách sa kvet otáča doprava a kanály okolo neho doľava.',
      'Route water to the lighthouses. In the gardens, each flower turns clockwise while the surrounding canals turn the other way.',
    ],
    [
      'Na štyroch plavbách ťa čaká 48 ostrovov. Na prvých sa naučíš viesť vodu. V Prílive otočíš dva kanály naraz a v Strážcoch musíš oddeliť dva pramene. V Záhradách odkrývaš kresby rastlín. Podarí sa ti vypestovať všetkých dvanásť aj bez nápovede?',
      'Explore 48 islands across four voyages. Learn to direct the flow, turn linked canals in High tide and keep the two springs apart in Keepers. In Gardens each island unlocks a botanical drawing. Can you collect all twelve without a hint?',
    ],
    [
      'Vyskúšaj Prvý lupeň v Záhradách. Dvakrát stlač H na náhľad otočenia červeného kvetu. Sleduj bočné kanály. Enter ho potvrdí, Esc zruší. Z vráti posledný ťah.',
      'Try First petal in Gardens. Press H twice to preview a turn of the red flower. Watch the side channels. Enter accepts it and Escape cancels. Z undoes your last turn.',
    ],
    [
      'Záznam z hry v prehliadači. Rozhrané ostrovy a najkratšie riešenia do 1 024 ťahov sa ukladajú v zariadení. Web a Windows majú samostatný postup.',
      'Recorded in the browser. The game saves unfinished islands and shortest solutions up to 1,024 moves on your device. Browser and Windows progress are separate.',
    ],
  ],
  [
    'skyweave',
    'Skyweave',
    1,
    ['Three.js', 'WebGL', 'TypeScript'],
    1,
    '',
    'echo-crossing',
    [
      'Po búrke stíchol telegraf. Prevez listy ponad hory a traf padákom sieť na pohyblivom vozíku.',
      'A storm has silenced the telegraph. Fly the mail over the mountains and land a parachute on a moving trolley.',
    ],
    [
      'Horská pošta má šesť letov a 27 zásielok. Meraj načasovanie podľa vetra a polohy vozíka pri dopade. V leteckej škole čaká 38 brán na troch tratiach. Rozbor ukáže, o koľko si minul stred. Nálet sa dá zopakovať s pôvodnou rýchlosťou aj náklonom.',
      'Mountain post has six flights and 27 parcels. Time each drop for the wind and the trolley’s position at touchdown. Flight school offers 38 gates across three courses. Review your crossing and retry with the same speed and bank.',
    ],
    [
      'V Horskej pošte vedie vetroň inštruktor. Pri výzve Zhoď stlač medzerník, E alebo obálku. C prepína riadenie. Šípkami alebo WASD ovládaš náklon a výšku. G prepína odhad dopadu alebo preletu.',
      'The instructor flies the glider in Mountain post. At Release now, press Space, E or the envelope button. C swaps control. Use arrows or WASD to bank and climb. G toggles the drop or crossing projection.',
    ],
    [
      'V zázname uvidíš zhod balíka z vetroňa so zvukom hry. Album a nastavenia ostávajú v prehliadači. Server overuje iba samostatný let cez brány.',
      'The recording shows a parcel drop with game audio. The album and settings stay in your browser. The server verifies solo gate flights only.',
    ],
  ],
  [
    'montio-workflow',
    'Montio',
    2,
    ['JavaScript', 'TypeScript', 'HTTP API'],
    1,
    '',
    'dielna',
    [
      'V kópii výpisu chýba žiadosť, hoci súčet sedí. Skontroluj doklady a zisti, ktorý riadok sa opakuje.',
      'A claim is missing from the statement copy even though the total is right. Check the receipts and find the repeated line.',
    ],
    [
      'Pôvodné Montio spája FastAPI a SQLite s klientmi pre Android a Windows. V tejto samostatnej simulácii porovnáš šesť vzorových dokladov s prepisom. Po obnovení spojenia server skontroluje každý krok aj sumy. V kópii výpisu môžeš hľadať rozdiely bez zásahu do denníka.',
      'The original Montio combines FastAPI and SQLite with Android and Windows clients. This separate simulation lets you check six sample receipts against their drafts. The server verifies each step and amount when you reconnect. Compare a statement copy without changing the journal.',
    ],
    [
      'V Dokladoch oprav D-2611 a D-2612. Obe žiadosti podaj a schváľ. Pri výplate 255 € otvor Porovnať výpis a vyskúšaj chybnú kópiu.',
      'In Receipts, correct D-2611 and D-2612. File and approve both claims. On the €255 payout, select Reconcile statement and try a faulty copy.',
    ],
    [
      'Všetky doklady a sumy sú vymyslené. Žiadne peniaze sa neposielajú.',
      'All receipts and amounts are fictional. No money changes hands.',
    ],
  ],
  [
    'dielna',
    'Dielňa',
    2,
    ['Python', 'SQLite', 'PDF'],
    1,
    '22.2 MB',
    'montio-workflow',
    [
      'Čo sa zmení v ponuke, ak namiesto duba použiješ dyhu? Porovnaj položky, zľavu aj výslednú sumu a priprav zákazku na odovzdanie.',
      'What happens to a quote when you replace oak with veneer? Compare line items, discounts and totals, then get ready for handover.',
    ],
    [
      'V ukážkovej dielni je knižnica s dyhou po zľave o 58,19 € lacnejšia. Nový návrh dostane vlastné číslo a históriu. Schválená ponuka si zachová cenu. Pri viacerých zákazkách si spočítaj spoločný materiál a pred odovzdaním vytlač kontrolný list.',
      'The sample bookcase costs €58.19 less after discounts when you use veneer. Each alternative gets a separate number and history, preserving the approved price. Combine materials across jobs and print a checklist before handover.',
    ],
    [
      'Pri Vstavanej knižnici otvor Verzie. V novom variante nastav rezanie na 5,25 h a zľavu na 7 %. Skontroluj výsledok 550,56 €. Potom vyskúšaj Odovzdanie pri renovácii dverí.',
      'Open Versions on the built-in bookcase. In a new variant, set cutting to 5.25 hours and the discount to 7%. Check the €550.56 total. Then try Handover on the door renovation.',
    ],
    [
      'Web používa vzorové dáta v tejto karte. Program pre Windows pracuje lokálne so SQLite a vytvára ponuky v PDF.',
      'The web sample uses fictional jobs in this tab. The Windows application stores jobs locally in SQLite and exports PDF quotes.',
    ],
  ],
  [
    'echo-crossing',
    'Echo Crossing',
    1,
    ['Canvas 2D', 'TypeScript'],
    1,
    '',
    'ember',
    [
      'Skoč na spínač a nechaj svoju ozvenu držať most. V prístave zmeníš druhým skokom aj to, na ktorých lávkach smieš pristáť.',
      'Jump onto a switch and leave your echo to hold the bridge. At the harbour, a second jump changes which ledges you can land on.',
    ],
    [
      'Zaznamenaj svoje skoky a nechaj ozveny držať mosty cez vodu. V 21 miestnostiach pátraš s Hanou po stratenej rybárke. Druhým skokom meníš Slnko na Mesiac a deväť hviezd odhalí druhý koniec príbehu.',
      'Record your jumps and leave echoes to hold the bridges. Join Hana’s search for a missing fisher across 21 rooms. A second jump switches Sun and Moon ledges. Nine hidden stars reveal a second ending.',
    ],
    [
      'Na spínači stlač E. Ak minieš lávku, cez Q vráť čas až do polovice skoku. Kláves M otvorí mapu. V 13. miestnosti skús vyskočiť dvakrát.',
      'Press E on a switch. Miss a ledge? Press Q to rewind to the middle of a jump. M opens the chart. Try jumping twice in room 13.',
    ],
    [
      'Najlepšie časy a cesty k hviezdam ostanú v prehliadači. Server prepočíta kroky bez trvalého uloženia.',
      'Best times and star routes stay in your browser. The server replays each step without storing your recording.',
    ],
  ],
  [
    'amber-circuit',
    'Amber Circuit',
    1,
    ['Three.js', 'WebGL', 'TypeScript', 'Blender'],
    1,
    '',
    'skyweave',
    [
      'Trať mokne a odbočka do boxov je už na dohľad. Riskneš ešte jedno kolo na suchých pneumatikách?',
      'The track is getting wetter and the pit entry is in sight. Do you risk one more lap on slicks?',
    ],
    [
      'Šesť kôl v prístave Runa Quay, dvaja súperi a povinná zastávka. Z kokpitu A79 sleduješ, ako sa mení trať, a mechanikom hlásiš výber pneumatík aj množstvo paliva. V garáži nájdeš aj šesť pretekov o pohár, tréning 18 úsekov a časovku s porovnaním dvoch kôl.',
      'Six laps at Runa Quay, two rivals and one mandatory stop. Read the changing surface from the A79 cockpit, pick a tyre compound and tell the crew how much fuel to add. The garage also offers a six-race cup, eighteen practice sectors and a two-lap time trial with a speed comparison.',
    ],
    [
      'Vyber Nočná šestka a Na štart. Drž W alebo ↑, na rovinke pridaj Shift. V treťom kole stlač P, porovnaj odhad paliva v cieli a medzerníkom objednaj servis. Pokračuj cez P. S asistenciou ťa tím navedie k bráne 79. Na mobile použi Plyn a BOX.',
      'Choose Night Six and To the grid. Hold W or ↑ and add Shift on the straight. On lap three press P, check fuel at the flag and call the crew with Space. Press P to resume. Assisted entry guides you to gate 79. On a phone, use Gas and BOX.',
    ],
    [
      'V Nočnej šestke a pohári zostávajú výsledky v prehliadači. Autá môžu prechádzať cez seba. Server overuje len samostatnú časovku. Oba záznamy používajú načasované ovládanie a zvuk hry.',
      'Night Six and cup results stay in your browser. Cars can pass through each other. The server verifies only the time trial. Both recordings use timed inputs and game audio.',
    ],
  ],
  [
    'atlas-forge',
    'Atlas Forge',
    2,
    ['C#', '.NET 11', 'WinForms', 'Canvas 2D'],
    1,
    '49.2 MB',
    'pixels',
    [
      'Postav robota na nohy. Z 24 obrázkov mu zostav chôdzu, zváranie aj vzlet a prenes pohyb do Godotu alebo Unity.',
      'Make a robot walk, weld and lift off. Time each action on a shared sheet of 24 sprites and take the clips into Godot or Unity.',
    ],
    [
      'V klipe zvárania podrž iskru o dva takty dlhšie. Na časovej osi uvidíš zmenu aj pri pohybe späť. Windows aj web otvoria tú istú rozpracovanú animáciu, aj keď má každý výrez inú veľkosť.',
      'Hold a welding spark for two more ticks. Watch its duration change on the return pass as well. Open the same work in progress in the Windows or browser editor, even when the sprites have different dimensions.',
    ],
    [
      'Otvor Klipy a vyber weld. Prejdi na snímku 16 a nastav trvanie na tri takty. Stlač Prehrať.',
      'Open Clips and pick weld. Set frame 16 to three ticks, then press Play.',
    ],
    [
      'Rozbaľ archív a v Godote otvor motion.tres. Pre Unity 6 je v repozitári importér. Obrázky ostanú v zariadení. Klipy vo Windows sú aj po slovensky, staršie editory iba po anglicky.',
      'Extract the archive and open motion.tres in Godot. A Unity 6 importer is available in the repository. Images stay on your device. The Windows clip desk supports both languages. Its older editors are in English.',
    ],
  ],
  [
    'dvorna',
    'Dvorná',
    3,
    ['Java 21', 'SQLite', 'D1', 'JavaScript'],
    1,
    '',
    'dielna',
    [
      'Koľko času zostane na fotenie po príprave svetiel a uprataní? Pozri si rozvrh ateliéru a vyber si voľný termín.',
      'How much time is left to shoot once you set up the lights and pack down? Check the studio calendar and find a time.',
    ],
    [
      'Pri štvorhodinovom prenájme s prípravou 45 minút a uprataním 30 minút ostane na fotenie 165 minút. V rozvrhu vidíš aj servis a voľné hodiny. Pri zmene času pôvodná rezervácia platí až do potvrdenia nového termínu. Ak ho niekto obsadí skôr, pôvodný ostane tebe.',
      'A four-hour rental with 45 minutes for setup and 30 to pack down leaves 165 minutes to shoot. The day sheet shows maintenance and free hours. When you change a booking the original stays yours until the new interval is confirmed, even if somebody else gets there first.',
    ],
    [
      'Vyber štyri hodiny, skontroluj pôdorys a skús zmeniť rezerváciu na osem hodín. Porovnaj cenu, ulož si pripomienku do kalendára a po skúške termín uvoľni.',
      'Pick four hours, inspect the floor plan and try changing your booking to eight hours. Check the price, save a calendar reminder and release the time when done.',
    ],
    [
      'Fiktívny ateliér s desaťminútovou rezerváciou. Web používa D1. Samostatný server je napísaný v Jave a používa SQLite.',
      'Fictional studio with ten-minute holds. The hosted demo uses D1. The standalone server uses Java and SQLite.',
    ],
  ],
  [
    'island-lab',
    'Island Lab',
    2,
    ['Three.js', 'WebGL', 'TypeScript', 'C#'],
    1,
    '',
    'tideglass',
    [
      'Kadiaľ môže z hôr tiecť potok? Vyber prameň, pozri si spád a porovnaj trasu s povrchom 3D ostrova.',
      'Where could a mountain stream run? Choose a spring, inspect its gradient and follow the route across your 3D island.',
    ],
    [
      'V Dlhej doline je najdlhšia trasa prvého povodia dlhá 1 073 m. Rez ukáže, kde by koryto potrebovalo úpravu. Z rovnakého terénu môžeš vyexportovať model OBJ, masku siete, profil CSV a krivku SVG. Terén v Unity sa po uložení a otvorení pri skúške od pôvodných výšok v RAW líšil najviac o 6,5 mm.',
      'In Long Valley, the longest route in the first basin measures 1,073 m. The profile shows where the bed needs reshaping. Export the mesh as OBJ, a stream mask, a CSV profile or an SVG line. In a Unity save and reopen test, no height differed from the original RAW data by more than 6.5 mm.',
    ],
    [
      'V časti Povodia vyber Dlhú dolinu. Klikni na pevninu a sleduj trasu k moru. Na profile nájdi miesto s najväčšou výplňou a porovnaj ho s modelom v 3D.',
      'Open Basins and choose Long Valley. Pick a point on dry land and trace a stream to the sea. Locate the deepest fill on the chart and compare it with the 3D terrain.',
    ],
    [
      'Recept sa uloží ako JSON, sieť ako OBJ. Pre Unity je k dispozícii 16-bitové RAW a pre Unreal Landscape 16-bitové PNG. Import do Unreal Editora nebol overený.',
      'Save the recipe as JSON and the mesh as OBJ. Export a 16-bit RAW file for Unity or a 16-bit PNG for Unreal Landscape. An Unreal Editor import has not been tested.',
    ],
  ],
  [
    'meadowline',
    'Meadowline',
    1,
    ['Canvas 2D', 'TypeScript', 'HTTP API'],
    1,
    '',
    'pathsmith',
    [
      'Prevez cestujúcich cez údolie. Po zotmení preberieš výhybky a poštové vaky plné listov.',
      'Carry passengers across the valley. After dark, take over the switches and mailbags full of letters.',
    ],
    [
      'Cez deň porovnáš dva cestovné poriadky s rovnakými cestujúcimi. V deviatich zmenách Nočnej pošty musíš načasovať odchody a prestupy zásielok. Listy so známkami odkrývajú príbeh starej staničnej pekárne.',
      'By day you can compare two timetables with the same passengers. At night, time departures and mailbag transfers across nine shifts. Stamped letters tell the story of the old station bakery.',
    ],
    [
      'Vyber Nočnú poštu. Sleduj smer vlaku a pred odchodom nastav páky. Ak vak zmešká prestup, vráť čas a skús iné poradie.',
      'Choose Night Mail. Check each train’s direction and set the levers before departure. If a bag misses its connection, wind back time and change the order.',
    ],
    [
      'Tri denné mapy majú samostatné ciele. Denný výsledok vie overiť server. Známky a postup v Nočnej pošte ostávajú v prehliadači.',
      'Three daytime maps have separate objectives. A server can verify daytime results. Night Mail stamps and progress stay in the browser.',
    ],
  ],
  [
    'pathsmith',
    'Pathsmith',
    2,
    ['C++17', 'WebAssembly', 'A*', 'Dijkstra', 'BFS'],
    1,
    '',
    'meadowline',
    [
      'Pomôže skoršie otvorenie mosta? Sleduj, koľko stojí pochod a kedy na druhý breh dorazí posledná jednotka.',
      'Does reopening a bridge earlier help? Track the cost of the march and when the last unit reaches the far bank.',
    ],
    [
      'Na jednej mape môžeš porovnať najkratšiu trasu BFS s lacnejšou obchádzkou A* a Dijkstrovho algoritmu. Keď cez most pošleš celú skupinu, rozhodujú aj rady pred úzkym miestom. Rovnaký výpočet v C++ spustíš v prehliadači aj v termináli.',
      'Compare the shortest BFS path with a cheaper detour found by A* and Dijkstra. Send a convoy across the bridge and queues begin to matter. The same C++ code runs in the browser and in a terminal.',
    ],
    [
      'V režime Skupina zvoľ Skúsiť Mlynský brod. Skráť uzáveru zo 16 na 8 taktov. Cena klesne zo 430 na 388, čakanie narastie zo 44 na 86 taktov. Kedy príde posledná jednotka?',
      'Open Convoy and try Mill crossing. Shorten the closure from 16 to 8 ticks. Terrain cost falls from 430 to 388 and total waits rise from 44 to 86 ticks. When does the last unit arrive?',
    ],
    [
      'Mapu môžeš uložiť ako JSON a stav výpočtu ako obrázok PNG. Trasy skupiny využívajú miestne rezervácie. Výsledok nemusí byť najlepší pre celú skupinu.',
      'Save the editable map to JSON or a single frame of the search to PNG. Local reservations guide the convoy. They do not guarantee an optimum for the group.',
    ],
  ],
  [
    'ink-trail',
    'Ink Trail',
    2,
    ['Godot 4', 'GDScript', 'TypeScript', 'HTML', 'gettext'],
    1,
    '38 MB',
    'echo-crossing',
    [
      'Na horskej stanici zhasli lampy. Prejdi príbeh Jedenásť minút v dvoch jazykoch alebo napíš vlastný a zahraj si ho v Godote.',
      'The lights at a mountain station have gone out. Read Eleven Minutes in two languages, or write your own story and play it in Godot.',
    ],
    [
      'Nový príbeh má sedemnásť scén a päť koncov. Mapa kontroluje, či hráč príde k ďalšej voľbe aj so správnymi predmetmi. V prekladovom editore má každá veta svoj kontext. Slovenské a anglické vydanie sa dajú čítať súčasne, aj keď medzi nimi prepneš uprostred rozhodnutia.',
      'The new story has seventeen scenes and five endings. The map checks whether the player can reach a choice with the required items. Each sentence has context in the translation desk. Read Slovak and English together, and switch between them at any point in the story.',
    ],
    [
      'Otvor Jedenásť minút. Voľbami 2 a 1 rozsvieť nástupište. T vymení poradie jazykov, B vytvorí záložku a J otvorí denník. Klávesom L obnovíš aj svoje predmety.',
      'Open Eleven Minutes. Choose 2 and 1 to light the platform. T swaps languages, B sets a bookmark and J opens your journal. Press L to restore your progress and inventory.',
    ],
    [
      'Prehrávač pre Windows je napísaný v GDScripte. Otvorí JSON z editora. Export HTML funguje samostatne aj offline.',
      'The GDScript player for Windows opens JSON files from this editor. An exported HTML story can be read offline on its own.',
    ],
  ],
  [
    'orbit-workshop',
    'Orbit Workshop',
    2,
    ['TypeScript', 'Canvas 2D', 'Leapfrog', 'RK4'],
    1,
    '',
    'island-lab',
    [
      'Ako sa stretnúť s planétou, ktorá je pri štarte ďaleko pred tebou? Naplánuj odlet a skús vyrovnať aj rýchlosť.',
      'How do you catch a planet that starts far ahead? Find a launch window and match its velocity.',
    ],
    [
      'Na troch dráhach si porovnáš čas letu a zmenu rýchlosti. Pri prelete sa loď s cieľom na okamih stretne. Druhý impulz jej dovolí letieť ďalej spolu s ním. Výpočet si overíš po krokoch alebo sa vrátiš k pokusom s viacerými telesami.',
      'Compare flight time and velocity changes along three paths. A flyby brings the craft to its target for an instant. A second burn lets the two travel together. Check the calculation step by step or try your own manoeuvre in a many-body system.',
    ],
    [
      'V Prestupe stlač Zosúladiť a prehraj let. Vypni vyrovnanie rýchlosti a posuň čas za prílet. Sleduj, ako sa mení vzdialenosť.',
      'In Transfer, align the launch and play the flight. Turn off velocity matching and scrub past arrival. Watch the separation grow.',
    ],
    [
      'Model používa vlastné jednotky. Súradnice a rýchlosti z predpovede si môžeš stiahnuť ako CSV. V režime Prestup sa počíta s dvoma kruhovými dráhami v jednej rovine.',
      'The model uses its own units. Export the predicted positions and velocities as CSV. Transfer mode assumes two circular orbits in one plane.',
    ],
  ],
  [
    'economy-lab',
    'Economy Lab',
    2,
    ['Python', 'TypeScript', 'SVG', 'CSV'],
    1,
    '',
    'frame',
    [
      'Koľko vylepšení povoliť, aby hráči stihli cieľ do 60. kola? Skús, či stačí jediné kolo navyše.',
      'How many upgrades will players need to finish by round 60? See what changes with just one extra round.',
    ],
    [
      'V každej dvojici jeden hráč šetrí a druhý nakupuje. Obaja dostanú rovnaké bonusy. Porovnaj šesť limitov nákupu, zopakuj pokus s inou sériou hodov a pozri si, v ktorom kole sa investícia vrátila.',
      'One player saves while the other buys upgrades. Both face the same bonus rolls. Compare six purchase limits, repeat with a second series of rolls and inspect the turn when an upgrade paid off.',
    ],
    [
      'V časti Termín vyber Tesnú voľbu a strop 2. V prvej sérii stihne cieľ 959 hráčov z 1 200. Posuň termín na 61. kolo a porovnaj cenu oboch možností.',
      'In Deadline choose Close call and cap 2. The first run gets 959 of 1,200 players over the line. Move to round 61 and compare the cost of the two options.',
    ],
    [
      'Simulácia nepoužíva dáta od hráčov. Rovnaké nastavenia v JSON vieš spustiť aj v samostatnom programe v Pythone.',
      'The simulation uses no real player data. Run the same JSON settings in the standalone Python program.',
    ],
  ],
  [
    'minitrnava-lab',
    'Trnky · miniTrnava',
    1,
    ['Node.js', 'SQLite', 'QR', 'SVG'],
    1,
    '',
    'meadowline',
    [
      'Vybav Líške vstup na štadión. Pomôž jej zarobiť si na obed a hlasovať za novú fontánu. Domov si odnesie pohľadnicu.',
      'Fox wants to send a postcard home. Earn it by working a shift, collecting pay, having lunch or watching a film, and voting.',
    ],
    [
      'V piatich prevádzkach čaká desať úloh. Zasaď semená, vyrovnaj lavičku alebo over správu do novín. Zmenu, šek a výdaj jedla sleduješ z telefónu aj z pracoviska. Organizátor vidí, komu vyprší šek a kto čaká na pomoc.',
      'Five stations offer ten tasks. Plant seeds, level a bench or check a newspaper story. Follow the shift, voucher and pickup from a phone or the desk. The organiser sees who needs help and which vouchers are about to expire.',
    ],
    [
      'Začni na mape alebo otvor kartu Rodič. Vyber Líšku, prilož pripravený vzor a vytvor QR vstup. Otvor ho v druhom okne. Za 30 minút práce dostane Líška po zdanení 30 trniek.',
      'Start on the map or open Parent. Pick Fox, attach the sample and create a QR pass. Open it in a second window. Half an hour of work earns Fox 30 tokens after tax.',
    ],
    [
      'Neoficiálna hra s vymyslenými postavami. QR vstup, kontrola vzoru a jedáleň sú herné návrhy. Prihláška neplatí na skutočnom podujatí. Hra neprijíma osobné údaje ani súbory.',
      'An independent game with fictional characters. QR entry, the sample check and meals are proposed features. Registration is only for the game. It accepts no personal details or uploads.',
    ],
  ],
  [
    'mestsky-servis',
    'Mestský servis',
    3,
    ['Node.js', 'SQLite', 'OpenStreetMap', 'JavaScript', 'D1'],
    1,
    '',
    'rozpocet-trnavy',
    [
      'Kde je voľnejšia nádoba na papier? Porovnaj zberné miesta v Trnave alebo v ukážkovej službe naplánuj zásah a odovzdaj zmenu.',
      'Where is there more room for paper? Compare collection points in Trnava or schedule a fictional visit and hand over a shift.',
    ],
    [
      'Mapa používa otvorené údaje mesta. V samostatnej simulácii skontroluješ duplicity, pridelíš posádku a overíš výsledok. Denný register zachová stav pri odovzdaní aj vtedy, keď ďalšia zmena podnet uzavrie.',
      'The map uses municipal open data. A separate simulation checks duplicates, assigns crews and records reviews. Each handover preserves what was known at the time, even if the next shift closes a case.',
    ],
    [
      'V karte Zmena otvor MS-0004. Pridelenie, začiatok aj dokončenie vždy potvrď. Vráť podnet raz na opravu, prideľ nový termín a posuň čas. Po potvrdení výsledku porovnaj oba dni v Odovzdaní.',
      'Open MS-0004 under Shift. Confirm the assignment, start and finish. Request rework, schedule the next visit and advance the clock. Verify the result, then compare both days in Handover.',
    ],
    [
      'Neoficiálna ukážka. Mestu sa nič neposiela. Stanovištia a merania pochádzajú z údajov Mesta Trnava, CC BY 4.0. Mapa © OpenStreetMap contributors, ODbL 1.0. Všetky podnety sú fiktívne.',
      'Independent example. Nothing is submitted to the city. Stations and readings from Mesto Trnava, CC BY 4.0. Map © OpenStreetMap contributors, ODbL 1.0. All reports are fictional.',
    ],
  ],
  [
    'rozpocet-trnavy',
    'Rozpočet Trnavy',
    2,
    ['Python', 'Open Data', 'CSV', 'JavaScript', 'SVG'],
    1,
    '',
    'mestsky-servis',
    [
      'O koľko sa zmenil rozpočet na dopravu a kde vznikol rozdiel? Prejdi od ročného súčtu až ku konkrétnej skupine výdavkov.',
      'How much did the transport budget change? Trace the difference from a yearly total to the groups that make it up.',
    ],
    [
      'Prehľad rokov 2009 až 2028 rozlišuje schválené, upravené a skutočné sumy. V roku 2025 sa dá porovnať desať programov s hodnotiacou správou, stiahnuť výber v CSV alebo ho vytlačiť.',
      'The 2009–2028 view separates approved, revised and recorded amounts. Compare ten 2025 programmes with the city assessment, download a CSV or print a selection.',
    ],
    [
      'V Rozklade zmien pre dopravu prepni na Schválené → Skutočnosť. Potom otvor Programy v správe 2025 a vyber Odpadové hospodárstvo. Porovnaj údaj s PDF na strane 132.',
      'In Budget changes for transport, choose Approved → Actual. Open the 2025 programme report, select Waste management and compare its amount with page 132.',
    ],
    [
      'Nezávislé spracovanie exportu mesta Trnava z 12. 12. 2026 pod CC BY 4.0. Export zahŕňa jednu organizáciu. Rozsah správy môže byť širší. Rok 2026 je priebežný, roky 2027 a 2028 sú plánované.',
      'Independent view of the City of Trnava export dated 12 December 2026, adapted under CC BY 4.0. The export covers one organisation. The report may be broader. Data for 2026 are partial, 2027 and 2028 are plans.',
    ],
  ],
  [
    'kurzovna',
    'Kurzovňa',
    2,
    ['Go', 'JavaScript', 'Canvas', 'SVG', 'Kraken REST'],
    1,
    '3.3 MB',
    'rozpocet-trnavy',
    [
      'Denná mapa porovnáva osem kryptomien po hodinách. Vyber čas a pozri si ho naraz na dvoch grafoch.',
      'Compare eight crypto markets hour by hour. Pick a time to inspect it on two charts.',
    ],
    [
      'Porovnaj zmenu ceny, rozpätie alebo počet obchodov v EUR a USD. Mapa rozlišuje nulu a chýbajúcu sviečku. Export z webu aj z príkazového riadka vo Windows má 192 riadkov. Údaje poskytuje Kraken. Aplikácia nevykonáva obchody.',
      'Compare price changes, ranges or trade counts in EUR and USD. The map distinguishes missing candles from zero. The web and Windows CLI both export 192 rows. Kraken supplies the public data. The app cannot place orders.',
    ],
    [
      'Otvor Dennú mapu, vyber hodinu a porovnaj dva trhy. Šípkami prejdi medzi hodinami, v ponuke zmeň eurá na doláre alebo vyber starší deň v UTC.',
      'Open Day map and pick an hour to compare two markets. Use the arrow keys to step between hours. Switch from EUR to USD or choose an earlier UTC day.',
    ],
    [
      'Verejné údaje Kraken môžu meškať. Upozornenia a modelové záznamy platia iba v otvorenej karte. Záznam z prehliadača je bez zvuku. Ceny na snímkach sú z času záznamu.',
      'Public Kraken data may be delayed. Alerts and model entries last only in this tab. The browser recording is silent. The prices shown were captured at the time of recording.',
    ],
  ],
  [
    'atlas-obci',
    'Atlas obcí',
    2,
    ['Python', 'GIS', 'Node.js', 'Open Data', 'JavaScript', 'Canvas', 'SVG'],
    1,
    '',
    'rozpocet-trnavy',
    [
      'Ako sa vyvíja tvoja obec v porovnaní s podobne veľkými sídlami? Vyber obec a porovnaj počet obyvateľov aj vekové zloženie.',
      'How does your municipality compare with places of a similar size? Follow changes in population and age structure.',
    ],
    [
      'Mapa Slovenska pokrýva 2 927 území a roky 2011 až 2025. Atlas vyberá skupinu podľa počtu obyvateľov na začiatku obdobia. Ročné hodnoty s mediánom a kvartilmi si môžeš stiahnuť ako CSV alebo vytlačiť prehľad na A4.',
      'The map covers 2,927 local units from 2011 to 2025. Peers are chosen by population at the start of the period. Download annual values with medians and quartiles in CSV or print an A4 summary.',
    ],
    [
      'Otvor Podobné obce a posuň rok na 2020. Obmedz skupinu na rovnaký okres. V zozname označ Varín a zvoľ Porovnať označenú dvojicu.',
      'Open Similar municipalities and move the slider to 2020. Choose the same district, select Varín and compare the highlighted pair.',
    ],
    [
      'Nezávislé spracovanie dát za roky 2011 až 2025. ŠÚ SR a GKÚ Bratislava, ZBGIS, CC BY 4.0. Zjednodušené hranice sú pre všetky roky rovnaké.',
      'Independent view of 2011–2025 data from ŠÚ SR and GKÚ Bratislava, ZBGIS, CC BY 4.0. The simplified boundaries are fixed across all years.',
    ],
  ],
  [
    'semester-fpv',
    'Semester FPV',
    2,
    ['JavaScript', 'Python', 'iCalendar', 'Node.js', 'OpenStreetMap'],
    1,
    '',
    'kompas-ucm',
    [
      'Dve hodiny sa nemusia prekrývať, aby bol rozvrh tesný. Skontroluj si aj čas na cestu medzi učebňami.',
      'Classes need not overlap to make a timetable tight. Check the walk between classrooms too.',
    ],
    [
      'Plánovač spracúva 212 riadkov zo štyroch študijných plánov. Pri ručne zadaných hodinách porovná prestávku s pešou trasou pre párny a nepárny týždeň zvlášť. Cvičný deň má vlastné hodiny, ktoré sa do rozvrhu neuložia.',
      'The planner uses 212 entries from four curricula. For manually entered classes it checks breaks against walking times in odd and even weeks separately. Example classes remain separate from your timetable.',
    ],
    [
      'V Presunoch uprav v ukážkovom dni začiatok prednášky na 10:02. Porovnaj párny týždeň a otvor mapku. Do Kompasu sa prenesú iba verejné budovy a jazyk.',
      'In Transfers, edit the example lecture to start at 10:02. Compare an even week and open the map. Only public buildings and language go to Kompas.',
    ],
    [
      'Neoficiálna pomôcka pre akademický rok 2026/27. Výber zostáva v prehliadači. Zápis a aktuálny rozvrh si over v AIS2.',
      'Independent aid for 2026/27. Personal choices remain in this browser. Check enrollment and current times in AIS2.',
    ],
  ],
  [
    'kompas-ucm',
    'Kompas UCM',
    2,
    ['JavaScript', 'Python', 'OpenStreetMap', 'A*', 'SVG'],
    1,
    '',
    'semester-fpv',
    [
      'Stihneš za 15 minút prejsť z Nám. J. Herdu na V Jame? Posuň čas na mape a zisti, koľko metrov ostáva.',
      'Can you get from Nám. J. Herdu to V Jame in 15 minutes? Move the time slider to see how far is left.',
    ],
    [
      'Kompas rozlišuje 21 doložených kódov učební. Nad pešou sieťou Trnavy vypočíta trasu medzi bodmi pri budovách, porovná dostupné ciele a pripočíta rezervu na cestu k učebni. Vytlačiť sa dá aj plán s viacerými zastávkami.',
      'Kompas recognises 21 documented room codes. It routes between outdoor points on the Trnava walking network, compares destinations and adds a buffer for finding the classroom. Multi-stop itineraries are printable.',
    ],
    [
      'Otvor Stíham presun? a posuň čas na šiestu minútu. Vráť sa k hranici rezervy a zmeň prestávku z 15 na 17 minút. Potom vyhľadaj SMŠ21.',
      'Open Time between classes and move the ruler to minute six. Return to the buffer limit, change the break from 15 to 17 minutes, then look up SMŠ21.',
    ],
    [
      'Neoficiálny sprievodca. Pešie trasy vychádzajú z OpenStreetMap a neboli overené v teréne. Vynechanie schodov nezaručuje bezbariérový prístup.',
      'Independent guide. Walks use OpenStreetMap and have not been checked in person. Avoiding known steps does not guarantee wheelchair access.',
    ],
  ],
  [
    'solstice-drift',
    'Solstice Drift',
    1,
    ['WebGL', 'Three.js', 'TypeScript', 'Blender'],
    1,
    '',
    'skyweave',
    [
      'Meridian vezie posledné debny semien do prístavu. Lietaj pomedzi vodopády a odrážaj strely, kým sa nedostane do bezpečia.',
      'Meridian carries the last seed crates to port. Weave between waterfalls and reflect incoming lances until the ferry reaches safety.',
    ],
    [
      'Šesť hliadok Morskej stráže vedie od úžiny po jadro zatmenia. Vyber modul, zachytávaj zásoby a otvor Nočnú službu. Každý zo 40 cieľov si môžeš nacvičiť aj v polovičnej rýchlosti. V troch sólových sektoroch sa dá pretekať s vlastným záznamom.',
      'Six Tidewatch patrols lead from the narrows to the eclipse core. Choose a module, catch supply pods and unlock Night watch. Rehearse all 40 contacts at half or full speed. Race your own recording in three solo sectors.',
    ],
    [
      'C otvorí mapu. Šípky alebo WASD riadia klzák, medzerník vysiela pulzy. Keď okraj kruhu zbelie, stlač F. Na displeji ťahaj jedným prstom a druhým ťukni na Odraz. Shift spustí výkrut.',
      'C opens the chart. Steer with arrows or WASD and hold Space to pulse. Press F when the rim turns white. On touch, drag with one finger and tap Reflect with another. Shift rolls.',
    ],
    [
      'Postup, rekordy a nastavenia ostávajú v prehliadači. Server na požiadanie overí sólový let alebo tvoj let z duelu bez uloženia záznamu. Kampaň a nácvik fungujú lokálne.',
      'Progress, records and preferences stay in your browser. The server can verify a solo flight or your own duel run without keeping the recording. The campaign and practice run locally.',
    ],
  ],
  [
    'bellwood',
    'Bellwood',
    1,
    ['TypeScript', 'Canvas 2D', 'Web Audio'],
    1,
    '',
    'echo-crossing',
    [
      'V Tichom Brode sa neohlásilo ráno. Nájdi tri hlasy pre zvonicu a rozhodni, čo sľúbiš ich strážcom.',
      'Morning has gone missing in Stillford. Find three voices for the belfry and decide what to promise their keepers.',
    ],
    [
      'Sľuby vodníkovi, víle a bačovi rozhodnú o jednom zo štyroch koncov. Zo šiestich výšiviek v denníku môžeš poskladať stuhu na košík. V samostatnom divadle Dvanásť okien nosí Mila hviezdy do chalúp. Ľad sa za ňou láme, zvon prepína stuhy a tri rozhodnutia spoja dvanásť scén do jedného z ôsmich záverov.',
      'Promises to a water sprite, a fairy and a shepherd shape four endings. Six embroidered patches in the journal fit together as a basket ribbon. In the separate paper theatre Twelve Windows, Mila brings stars to the cottages. Ice cracks behind her and bells switch the ribbons. Three choices lead through twelve scenes to one of eight endings.',
    ],
    [
      'Pri zvonici oslov Žofu alebo si v hlavnej ponuke otvor Dvanásť okien. Na javisku ťukni na susedný ostrov alebo použi šípky.',
      'Talk to Žofa by the belfry or open Twelve Windows from the main menu. On stage, tap a neighbouring island or use the arrow keys.',
    ],
    [
      'Záznam ukazuje stretnutie so Žofou a zimné divadlo. Zvuky pochádzajú z hry. Postup sa ukladá v tomto prehliadači.',
      'The recording shows Žofa and the winter theatre with in-game audio. Progress stays in this browser.',
    ],
  ],
  [
    'prestup-bk',
    'Prestup BK',
    2,
    ['JavaScript', 'GTFS', 'Web Workers', 'Python', 'SVG'],
    1,
    '',
    'kompas-ucm',
    [
      'Kedy už nestihneš nadväzujúci spoj? Vyskúšaj meškanie po sekundách a pozri si, čo sa zmení v cieli.',
      'How late can your bus be before you miss a connection? Test each second and see how it changes your arrival.',
    ],
    [
      'Po výbere prestupu sa zobrazí čas na presun, rezerva aj náhradné spoje z toho istého nástupišťa. Nastav limit príchodu a stiahni intervaly v CSV alebo vytlač trasu na A4.',
      'Select a change to see the walk, buffer and alternatives from the same boarding point. Set an arrival deadline and download the intervals as CSV or print an A4 itinerary.',
    ],
    [
      'V ukážke zvoľ Ešte stíham a pridaj sekundu. Nastav príchod na 07:58 a vyskúšaj hranicu. Skutočné poriadky IDS BK načítaš samostatným tlačidlom.',
      'In the demo choose Last second and add one second. Set the deadline to 07:58 and test the limit. Use the separate button to load the IDS BK schedules.',
    ],
    [
      'Nezávislý model z cestovného poriadku bez živých údajov a garancie čakania. Zábery z kraja sú pre 4. 1. 2027. IDS BK, MHD Bratislava od DPB, a. s., spracované pod CC BY 4.0. Pešie presuny sú odhady. Bez vlakov a cien.',
      'Independent schedule model without live updates or a waiting guarantee. Regional examples use 4 January 2027. IDS BK schedules. Adapted Bratislava transit data from DPB, a. s., CC BY 4.0. Walking times are estimates. Trains and fares are excluded.',
    ],
  ],
  [
    'kota-terrain',
    'Kóta',
    2,
    ['JavaScript', 'Python', 'NumPy', 'PROJ', 'glTF'],
    1,
    '',
    'island-lab',
    [
      'Ako dostať kus Tatier do hernej scény? Vyber výrez, pozri si sklony a over, či jeho okraj nadviaže na ďalší diel.',
      'Take a section of the High Tatras into a game scene. Check its slopes and see whether the next tile will meet it along the edge.',
    ],
    [
      'Kóta ukáže profil rezu aj trojrozmerný výrez Tatier. Porovnaj svahy dvoch miest, odčítaj súradnice v scéne a stiahni terén do Unity, Unreal Engine alebo GIS. Vlastný GPX ostáva v prehliadači.',
      'Explore a section or a 3D tile in the High Tatras. Compare slopes, inspect scene coordinates and export terrain for Unity, Unreal Engine or GIS. GPX tracks stay in the browser.',
    ],
    [
      'Pri Popradskom plese nechaj 253 × 253 vrcholov. Pridaj výrez na porovnanie a prejdi šípkou na východ. Zapni Sklon a pohľad Zhora. Kde sa dá ľahšie postaviť námestie?',
      'Keep the 253 × 253 grid at Popradské pleso. Pin the tile for comparison and move one tile east. Select Slope, then Top. Which tile has more level ground for a town square?',
    ],
    [
      'Výrez z DMR 5.0 © ÚGKK SR, názvy © GKÚ Bratislava, CC BY 4.0. Krok vzorkovania je približne 8 m. Priamky medzi bodmi môžu viesť cez nepriechodný terén. Rezy neslúžia na navigáciu ani geodetické meranie.',
      'DMR 5.0 subset © ÚGKK SR, names © GKÚ Bratislava, CC BY 4.0. Samples are about 8 m apart. Straight sections can cross impassable terrain. Unsuitable for navigation or surveying.',
    ],
  ],
  [
    'snowline-47',
    'Snowline 47',
    1,
    ['Godot 4.7', 'GDScript', 'Blender', 'Python'],
    1,
    '41.6 MB',
    'bellwood',
    [
      'Vezieš poštu, svetlo aj náklad. Na červenej výhybke odboč k skladu. Píla potrebuje teplo, mlyn čaká na spojenie.',
      'Carry mail, light and freight. Take the red switch to the depot. The sawmill needs heat and the mill is waiting for a phone line.',
    ],
    [
      'Na ceste k hvezdárni plníš sľuby cestujúcim. Pri návrate šetríš prúd pre zasnežené stanice. V tretej jazde vezieš batérie a káble. Ak na píle obnovíš kúrenie, pri značke zazvoň. Ak zapojíš telefón, prejdi aspoň 80 % mosta bez ťahu.',
      'Keep promises on the climb to the observatory. Save power for the snowbound stations on the way back. On the third run you haul batteries and cable. Restore heating and ring the bell at the signal, or connect the phone and coast over at least 80% of the bridge.',
    ],
    [
      'Enter spustí prvú cestu. Oslov Jara klávesom 1 a cez 3 nastúp. V kabíne potvrď odchod a zapni ťah klávesom T. Červenú výhybku spustíš v ponuke cez N. Pred zapnutím ťahu prehoď výhybku medzerníkom. Kláves I ukáže náklad.',
      'Press Enter to begin. Talk to Jaro with 1 and board with 3. Confirm departure and press T for power. Press N on the menu for Red Switch. Throw the switch with Space before applying power. Press I to inspect the cargo.',
    ],
    [
      'Každá jazda má vlastný lístok. Hraj v jednej karte s povoleným ukladaním. F2 na webe zapne textové ovládanie a C zmení pohľad. Záznamy z Windows ukazujú aj závery. Červená výhybka je bez zvuku.',
      'Each journey has its own ticket. Use one tab with storage enabled. Press F2 in the browser for text controls and C to change the view. The Windows footage includes endings. The Red Switch film is silent.',
    ],
  ],
  [
    'copperwake',
    'Copperwake',
    1,
    ['Unreal Engine 5.9', 'C++', 'Blender'],
    0,
    '235.3 MB',
    'snowline-47',
    [
      'Poštový kuriér Pip sleduje veľrybu Velu cez štyri súostrovia. Pri každom z dvanástich majákov musí jedným ťahom spojiť hviezdy.',
      'Pip follows Vela the brass whale across four archipelagos. Trace a constellation in a single stroke at each of twelve lighthouses.',
    ],
    [
      'V Ceste veľryby sa rozhoduješ medzi priamym letom a odbočkami k lampášom. Zachyť stúpavý prúd, vysuň krídla a ušetri si zdvih na dlhý skok k mólu. Vo hviezdnej mape prejdi každú čiaru iba raz. V hre ostali aj denná a nočná pošta a štyri preteky s papierovým lietadlom.',
      'The Whale Trail offers a choice between a straight flight and detours to hidden lanterns. Catch an updraft, spread your wings and save a lift for the long jump to the pier. Trace every line on the star chart exactly once. Day and night deliveries and four races against a paper plane are still here.',
    ],
    [
      'WASD riadi pohyb. Z červeného hrotu kompasu vyčítaš smer k cieľu. Plachtíš podržaním medzerníka, E dá vo vzduchu jeden zdvih. C otočí pohľad na trasu. Tab otvorí mapu. Pri súhvezdí ti H napovie a R vráti poslednú čiaru.',
      'Move with WASD and follow the red compass needle. Hold Space to glide. E gives you one lift in mid-air. C faces the route and Tab opens the map. On a constellation, H gives a hint and R undoes a line.',
    ],
    [
      'Záznamy z Windows používajú automatizované ovládanie a zvuk hry. Cesta veľryby ukazuje prvý maják a tri lampáše na Obilnom móle. Záver príbehu uvidíš až v zázname Finále. Denné lety ukazujú aj doručenie zásielky.',
      'These Windows recordings use scripted input with game audio. The Whale Trail shows the first lighthouse and all three lanterns at Wheat Quay. The final film includes the story ending. Both day runs show the delivery.',
    ],
  ],
];
export function labs(t) {
  return entries.map(
    ([id, title, type, tech, embed, size, related, summary, detail, guide, note]) => {
      const source =
        'https://github.com/Ivan-Beneda/' +
        (id === 'kolobeh' ? 'portfolio/tree/main/public/play/kolobeh' : id);
      return {
        id,
        title,
        type,
        tech,
        embed: !!embed,
        related,
        year: '12/2026',
        source,
        size: t(size.replace('.', ','), size),
        download: size ? source + '/releases/latest' : '',
        role:
          id === 'montio-workflow'
            ? t('Samostatná simulácia s podporou AI', 'Separate AI-assisted simulation')
            : t('Vývoj s podporou AI', 'AI-assisted development'),
        video: recorded.has(id) ? '/' + id + '.mp4' : '',
        clip: recorded.has(id)
          ? '/' + (loopCuts[id] || id) +
            (id === 'medznik' && t(false, true) ? '-en' : '') + '-loop.mp4'
          : '',
        captions: recorded.has(id),
        webFilm: webFilms.has(id),
        filmTech: filmTech[id] || '',
        ...(Object.hasOwn(masters, id) ? browserFilm(id) : {}),
        desc: t(...summary),
        detail: t(...detail),
        guide: t(...guide),
        note: t(...note),
      };
    },
  );
}

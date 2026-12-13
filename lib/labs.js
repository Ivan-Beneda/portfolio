// First-party builds with independent source repositories.
const entries = [
  [
    'harbor-shift',
    'Harbor Shift',
    1,
    ['Unreal Engine 5.8', 'C++', 'WebAssembly', 'Blender'],
    1,
    '226.7 MB',
    'tideglass',
    [
      'Presúvaj kontajnery na správne móla. Posledné miesto musí ostať prázdne.',
      'Move containers to matching bays and leave the last bay empty.',
    ],
    [
      'Každý presun sa dá obrátiť. Prehľadávanie od cieľa preto nájde najkratšiu cestu z každého rozloženia. Windows aj web používajú rovnaké pravidlá v C++. Vo Windows nájdeš denník 12 zmien, pohyblivý žeriav a remorkér Brízka z Blendera.',
      'Every lift is reversible. Searching backwards from the goal gives the shortest solution for each layout. Both versions use the same C++ rules. On Windows, explore a twelve-shift logbook, a moving crane and the Blender tugboat Brízka.',
    ],
    [
      'Vyber dva stohy myšou, dotykom alebo číslami 1 až 5. H navrhne ťah, Enter ho vykoná.',
      'Choose two stacks by touch, mouse or keys 1–5. H suggests an optimal lift and Enter confirms it.',
    ],
    [
      'Windows verzia vznikla v Unreal Engine 5.8.4. Všetkých 12 zmien prešlo kontrolou aj v 5.9.0. Zvukové efekty z hry v C++ sú vo videu zosúladené s obrazom. Web vykresľuje scénu cez Three.js.',
      'The Windows build uses Unreal Engine 5.8.4. All twelve shifts were also tested in 5.9.0. The video pairs the gameplay with sound effects from the C++ synthesiser. The web version uses Three.js.',
    ],
  ],
  [
    'tideglass',
    'Tideglass',
    1,
    ['Unity 6', 'C#', 'URP'],
    1,
    '40.3 MB',
    'harbor-shift',
    [
      'Otáčaj kanály a priveď vodu ku každému ostrovu. Prvý z dvanástich ostrovov zvládneš na dva ťahy.',
      'Turn the canals to carry water to every island. The first of twelve puzzles takes two moves.',
    ],
    [
      'Voda pretečie cez okraj iba vtedy, keď naň nadväzuje kanál susedného ostrova. Po každom otočení hra prejde mapu od prameňa a vyfarbí prepojené kanály. Rovnaký kód beží v prehliadači aj vo Windows.',
      'Water can cross an edge only when the adjacent island has a matching channel. After each turn the game traces a path out from the spring and colours every connected canal. The browser and Windows versions share the same logic.',
    ],
    [
      'Ťuknutím otočíš ostrov. H zvýrazní ďalší ťah, Z ho vráti. Kliknutím na názov alebo klávesom L otvoríš mapu všetkých úrovní.',
      'Tap to rotate a tile. H highlights a move, Z undoes one. Click the island name or press L to open the full chart.',
    ],
    [
      'Rozrobené úlohy ostanú v pamäti do zatvorenia hry. Rekordy ostanú v zariadení. Webová hra má približne 10 MB.',
      'Unfinished boards remain in memory until you close the game. Best scores stay on your device. The web player loads about 10 MB.',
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
      'Vetroň, bočný vietor a tri trate nad horským zálivom. Traf stred brány a udrž sériu.',
      'Fly a glider through a mountain pass. Aim for the centre and chain gates across three courses.',
    ],
    [
      'Pri rýchlom lete môže vetroň za jednu snímku prekročiť rovinu brány. Hra preto vypočíta priesečník z dvoch po sebe idúcich polôh. Záznam letu obsahuje vstupy hráča. Server z nich samostatne vypočíta výsledok.',
      'The glider can cross a gate between frames. The game interpolates between consecutive positions to find the crossing point. A flight recording contains player inputs, which the server replays to calculate the result.',
    ],
    [
      'Šípkami alebo WASD ovládaš vetroň. V ukážke stlač C a prevezmi riadenie. V leteckej škole si vyber ktorúkoľvek z 38 brán.',
      'Steer with arrows or WASD. Press C during a demo to take control. Flight school lets you practise from any of the 38 gates.',
    ],
    [
      'Tréning nemení rekordy. Server overí samostatný let bez uloženia záznamu.',
      'Practice leaves personal bests untouched. The server verifies solo flights without saving recordings.',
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
      'Vystav žiadosť o odmenu, skontroluj ju ako správca a priprav spoločnú výplatu.',
      'Submit a reward claim, switch to review and prepare a batch payout.',
    ],
    [
      'Pôvodné Montio spája FastAPI a SQLite s klientmi pre Android a Windows. Pre portfólio vznikla samostatná simulácia. Keď sa spojenie obnoví, server prehrá kroky od začiatku a skontroluje sumy aj duplicity. Výplata prejde iba vtedy, keď vyhovuje každá položka.',
      'The original Montio combines FastAPI and SQLite with Android and Windows clients. This separate simulation replays the operation history after a connection returns. It checks amounts and duplicates, and accepts a payout only if every claim qualifies.',
    ],
    [
      'Klikni na Online, pridaj žiadosť bez pripojenia a znova sa pripoj.',
      'Click Online, submit a claim while disconnected, then reconnect.',
    ],
    [
      'Ukážka používa vymyslené produkty a sumy. Žiadne peniaze sa neposielajú.',
      'Products and amounts are fictional. No funds are transferred.',
    ],
  ],
  [
    'dielna',
    'Dielňa',
    2,
    ['Python', 'SQLite', 'PDF'],
    1,
    '21.6 MB',
    'montio-workflow',
    [
      'Zákazky pre malú dielňu od rozpisu materiálu po odovzdanie a úhradu.',
      'A small workshop’s job book, from materials and labour through delivery and payment.',
    ],
    [
      'Ako oceniť tri a pol hodiny práce a zľavu tak, aby sedel každý cent? Program najprv zaokrúhli riadky, až potom z celku vypočíta zľavu. Zmeny kontroluje podľa verzie zákazky, takže druhé okno nemôže potichu prepísať novšiu ponuku.',
      'How should a quote handle three and a half hours of work and a discount? Each line is rounded to the cent before the overall discount. The database checks the revision before saving, so a second window cannot silently replace a newer quote.',
    ],
    [
      'Skús upraviť cenu v stave Ponuka alebo posuň zákazku do výroby.',
      'Edit the price on a draft quote or start work on an approved job.',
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
      'Nahraj svoj skok. Keď sa vrátiš na začiatok, tvoja ozvena podrží spínač.',
      'Record a jump. Your echo repeats it and holds the switch on your next run.',
    ],
    [
      'V ôsmich miestnostiach spolupracuješ s vlastnými predošlými pokusmi. Ozveny vznikajú zo stlačení klávesov. Spínač preto zopne až vo chvíli, keď naň postava skutočne doskočí. Automatické testy prehrajú riešenie každej miestnosti.',
      'Across eight rooms you cooperate with your earlier attempts. Echoes replay key presses, so a switch activates only when the character actually lands on it. Tests replay a complete solution for every room.',
    ],
    [
      'Dostaň sa na žiariaci spínač a klávesom E vytvor ozvenu. Tá zopakuje tvoj pohyb a udrží most. V ukážke si môžeš pozrieť každý skok zvlášť.',
      'Reach the glowing switch and press E. Your echo repeats the run and holds the bridge. Scrub through the demo to study a jump.',
    ],
    [
      'Najlepší záznam zostáva v prehliadači. Server prepočíta kroky bez trvalého uloženia.',
      'The best recording stays in your browser. The server recomputes each step without retaining the replay.',
    ],
  ],
  [
    'amber-circuit',
    'Amber Circuit',
    1,
    ['Three.js', 'WebGL', 'TypeScript'],
    1,
    '',
    'skyweave',
    [
      'Dve kolá, tri okruhy a preteky proti vlastnej najlepšej jazde.',
      'Two laps, three circuits and a ghost of your fastest run.',
    ],
    [
      'Na výjazde zo zákruty rozhoduje rýchlosť aj smer auta. Hra šesťdesiatkrát za sekundu počíta bočný posun a uhol voči trati. Na zopakovanie jazdy preto stačí poznať trať a poradie stlačených klávesov. Dve autá pred tebou si vyberajú rýchlosť podľa najbližších zákrut.',
      'Exit speed and heading both matter. The simulation computes lateral offset and heading error 60 times a second. A circuit number and a stream of inputs are enough to replay a drive. The two pace cars set their speed from the bends ahead.',
    ],
    [
      'Čas beží od prvého pridania plynu. W alebo ↑ zrýchľuje, A a D zatáčajú, S brzdí. V nastaveniach si môžeš zmeniť klávesy a zapnúť stabilnú kameru.',
      'The clock starts on throttle. Use W or ↑ to accelerate, A and D to steer and S to brake. You can remap the keys and enable a steady camera.',
    ],
    [
      'Server prepočíta čas aj medzičasy. Najlepšia jazda ostane v tomto prehliadači.',
      'The server recomputes your time and sector splits. Your fastest drive stays in this browser.',
    ],
  ],
  [
    'atlas-forge',
    'Atlas Forge',
    2,
    ['C#', '.NET 11', 'WinForms', 'Canvas 2D'],
    1,
    '48.9 MB',
    'pixels',
    [
      'Zbaľ obrázky do jednej textúry a pretiahni jednotlivé výrezy priamo do scény v Godote 4.',
      'Pack a sprite sheet and drop its individual textures into a Godot 4 scene.',
    ],
    [
      'Pri zmenšovaní textúry môže do výrezu presiaknuť farba susedného obrázka. Atlas Forge vyplní medzeru krajnými pixelmi. Každý výrez pre Godot odkazuje na ten istý obrázok. Keď zmeníš okraj, názvy súborov zostanú rovnaké.',
      'When a texture shrinks, neighbouring colours can bleed into a sprite. Atlas Forge fills the gap with a copy of the edge pixels. Each Godot texture references the same image. Changing the padding keeps resource filenames intact.',
    ],
    [
      'Vyber srdce, nastav okraj na 3 pixely a zapni Predĺžiť okraj. Tlačidlo Godot 4 · ZIP uloží celú sadu.',
      'Select the heart, set padding to 3 pixels and turn on Extrude edges. Choose Godot 4 · ZIP to save the set.',
    ],
    [
      'Rozbaľ ZIP do nového priečinka projektu v Godote 4. Po importe presuň súbor .tres do poľa Texture na uzle Sprite2D. Obrázky sa spracúvajú lokálne.',
      'Extract the ZIP into a new folder in a Godot 4 project. After import, drag a .tres file into the Texture field of a Sprite2D. Images are processed locally.',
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
      'Rezervácia fotoateliéru so spoločným kalendárom a exportom termínu.',
      'Book a photography studio from a shared calendar and export a time slot.',
    ],
    [
      'Ak si návštevníci vyberú 8.00 až 12.00 a 10.00 až 14.00, začínajú v inom čase a predsa sa stretnú. Databáza preto kontroluje celý interval priamo pri zápise. Pri skúške 24 súbežných požiadaviek na prekrývajúce sa termíny uspela jedna.',
      'An 08:00–12:00 session overlaps a 10:00–14:00 session even though their starts differ. The database checks the entire interval during the write. A test with 24 competing requests for overlapping sessions accepted one.',
    ],
    [
      'Vyber dátum, skús štvorhodinovú rezerváciu a potom termín uvoľni.',
      'Pick a date, try a four-hour session, then release the booking.',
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
    ['Three.js', 'WebGL', 'TypeScript', 'OBJ'],
    1,
    '',
    'tideglass',
    [
      'Vymodeluj ostrov, zmeň hladinu mora a ulož terén ako 3D sieť alebo výškovú mapu.',
      'Shape an island, adjust the sea level and export a 3D mesh or a heightmap.',
    ],
    [
      'Pri erózii sa materiál z prudkých svahov presúva do nižšie položených políčok. Všetky presuny sa najprv zapíšu bokom, aby tvar kopca nezávisel od smeru výpočtu. Test kontroluje aj množstvo materiálu pred eróziou a po nej.',
      'Erosion moves material from steep slopes to lower neighbours. The simulation records every transfer in a separate buffer before applying it, so the shape of the hill is independent of traversal order. A test compares total material before and after erosion.',
    ],
    [
      'Premeň masív na atol. Potom skús drôtený model a stiahni terén vo formáte OBJ.',
      'Change the massif to an atoll, switch to wireframe and export the terrain as an OBJ.',
    ],
    [
      'Nastavenia môžeš preniesť cez JSON. Výškové mapy sú dostupné ako 8-bitové PNG a 16-bitové RAW.',
      'Share generation settings as JSON. Heightmaps are available as 8-bit PNG and 16-bit RAW.',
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
      'Postav železnicu, naplánuj prestupy a dovez ľudí do cieľa skôr, než sa zaplnia nástupištia.',
      'Build a railway and manage transfers before the platforms fill up.',
    ],
    [
      'Po pridaní trate si každá stanica prepočíta, ktorým smerom poslať ľudí do ostatných dedín. Keď dva vlaky prídu v rovnakom čase, najskôr vystúpia všetci cestujúci. Vďaka tomu nikomu neujde prípoj len pre poradie vlakov v zozname.',
      'Adding a track updates the next stop to every village. When two trains arrive together, both unload before either one takes new passengers. A connection can never be missed just because one train comes first in the list.',
    ],
    [
      'Pred spustením času spoj tri dvojice staníc. Na rušnej trati môžeš zvýšiť kapacitu vlaku.',
      'Connect three pairs of stations before starting the clock. Upgrade the train on your busiest line.',
    ],
    [
      'V troch údoliach sa menia trate aj ciele. Server overí výhru podľa času a všetkých nákupov.',
      'Three valleys have distinct layouts and objectives. The server verifies each win by replaying the timed purchases.',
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
      'Nakresli prekážky a porovnaj, kadiaľ pôjdu tri algoritmy na hľadanie cesty.',
      'Draw obstacles and compare three pathfinding algorithms on the same terrain.',
    ],
    [
      'Na úvodnej mape stačí na najkratšiu trasu 36 krokov, ale prechod náročným terénom stojí 66 bodov. A* a Dijkstrov algoritmus nájdu obchádzku za 42 bodov. Výsledok aj poradie preskúmaných polí dodá jadro napísané v C++ a zostavené do WebAssembly.',
      'On the opening map, the shortest route takes 36 steps but costs 66 because it crosses expensive terrain. A* and Dijkstra find a detour that costs 42. A C++ core compiled to WebAssembly supplies the path and the order in which cells were explored.',
    ],
    [
      'Porovnaj BFS a A*. Povoľ pohyb po uhlopriečke a posúvaj sa výpočtom po krokoch.',
      'Compare BFS with A*. Allow diagonal moves and step through the search.',
    ],
    [
      'Mapu môžeš uložiť ako JSON a stav výpočtu ako obrázok PNG.',
      'Save the editable map to JSON or a single frame of the search to PNG.',
    ],
  ],
  [
    'ink-trail',
    'Ink Trail',
    2,
    ['Godot 4', 'GDScript', 'TypeScript', 'HTML'],
    1,
    '38.5 MB',
    'echo-crossing',
    [
      'Napíš príbeh s voľbami a otvor ho v Godote. Na posledný prívoz vedú tri cesty.',
      'Write an interactive story and play it in Godot. The Last Ferry has three endings.',
    ],
    [
      'Cesta k záveru môže na mape existovať, no hráč potrebuje žetón, ktorý už nemá ako získať. Editor preto prechádza dvojice scény a inventára. Od dostupných záverov postupuje spätne a označí stavy, z ktorých sa už nedá príbeh dohrať.',
      'A visible path to an ending might require a token the player can no longer collect. The editor explores scenes together with inventory states. It walks back from reachable endings to identify states where the story can no longer be completed.',
    ],
    [
      'Vyskúšaj príbeh, pri stánku vezmi žetón a potom uprav jednu voľbu v editore.',
      'Read the story, collect a token at the kiosk, then change a choice in the editor.',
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
    ['TypeScript', 'Canvas 2D', 'Leapfrog'],
    1,
    '',
    'island-lab',
    [
      'Vypusť teleso medzi dve hviezdy a sleduj predpoveď jeho dráhy aj zmenu energie.',
      'Launch a body between two stars and follow its predicted path and energy drift.',
    ],
    [
      'Predpoveď vzniká na kópii sústavy. Používa rovnaké malé časové kroky ako samotná simulácia. Keď čas obrátiš, môžeš si overiť, ako blízko k východiskovej polohe sa telesá vrátia.',
      'The prediction runs on a copy of the system, with the same small steps as the live simulation. Reverse the clock to see how closely each body returns to its starting point.',
    ],
    [
      'Potiahni v prázdnom priestore. Skús zmeniť hmotnosť nového telesa a potom obráť čas.',
      'Drag in empty space. Adjust the new body’s mass and then reverse time.',
    ],
    [
      'Model používa vlastné jednotky. Súradnice a rýchlosti z predpovede si môžeš stiahnuť ako CSV.',
      'The model uses its own units. Export the predicted positions and velocities as CSV.',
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
      'Kedy sa v hre oplatí kúpiť vylepšenie? Porovnaj dve stratégie na rovnakých náhodných hodoch.',
      'When is an upgrade worth buying? Compare two strategies with identical random draws.',
    ],
    [
      'V úvodnom príklade šetrí jeden hráč na cieľ 1 200 mincí a druhý hneď nakúpi dostupné vylepšenia. Z 1 200 dvojíc vychádza medián 71 kôl pri šetrení a 49 pri nákupoch. Ak do limitu nedorazí polovica hráčov, medián ostane prázdny.',
      'The first player saves towards a goal of 1,200 coins. The second buys upgrades as soon as possible. In the opening 1,200 pairs, the median finishing rounds are 71 for savers and 49 for buyers. If fewer than half finish in time, the median stays blank.',
    ],
    [
      'Vyber scenár Tesná voľba a zníž počet kôl. Vyskúšaj súhrnný graf alebo export CSV.',
      'Choose Close call and lower the round limit. Try the cumulative chart or export the CSV.',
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
      'Rodič vystaví vstupný QR kód. Dieťa si v meste nájde prácu a za prvú výplatu si kúpi obed.',
      'A parent issues a QR pass. A child finds a job in town and spends the first pay cheque on lunch.',
    ],
    [
      'Vyskúšaj si deň na štadióne z pohľadu rodiny aj organizátora. Na telefóne má dieťa len svoju kartu. Na druhom zariadení môžeš potvrdiť nástup, vydať jedlo a premietnuť voľné miesta. Server pri súbežných pokusoch uzná len jeden vstup, výplatu či výdaj.',
      'Run a day at the stadium from both sides of the desk. A phone shows just one child’s card. The organiser can confirm a shift, hand out a meal and project live vacancies. The server checks concurrent claims so each pass, pay voucher and meal ticket works once.',
    ],
    [
      'V časti Rodič prilož vzor VšZP a vytvor QR kód. Naskenuj ho mobilom alebo otvor kartu priamo v prehliadači.',
      'Under Parent, attach the sample card and create a QR pass. Scan it with your phone or open the pass in this browser.',
    ],
    [
      'Samostatná ukážka inšpirovaná miniTrnavou. QR vstup a jedáleň sú vlastné návrhy. Používa iba vymyslené postavy a vzorový preukaz. Prihláška sa nikam neposiela.',
      'Independent study inspired by miniTrnava. QR admission and meals are proposed features. Only fictional profiles and a sample card are available. No registration is sent to the event.',
    ],
  ],
  [
    'mestsky-servis',
    'Mestský servis',
    3,
    ['Node.js', 'SQLite', 'OpenStreetMap'],
    1,
    '',
    'rozpocet-trnavy',
    [
      'Vyhľadaj zberné miesto v Trnave a vyskúšaj si, ako dispečer pridelí modelový podnet posádke.',
      'Find a collection point in Trnava and dispatch a crew to a fictional case.',
    ],
    [
      'Na mape je 123 zberných miest a 490 nádob. Server pri obnovení načíta verejné údaje mesta. Neodosiela výber používateľa. V samostatnej simulácii kontroluje, či už rovnaký podnet existuje a či posádka nemá v danom čase inú prácu.',
      'Map 123 public points and 490 bins. The server retrieves the municipal feed without sending the selected address. An independent simulation checks for duplicates and prevents conflicting crew assignments.',
    ],
    [
      'Vyhľadaj ulicu, prefiltruj druh odpadu alebo otvor podnet. Dispečing umožní naplánovať výjazd a skontrolovať výsledok.',
      'Search by street, filter by waste type or create a case. Use Dispatch to schedule a visit and verify the outcome.',
    ],
    [
      'Neoficiálna ukážka. Mapa a nádoby pochádzajú z verejných dát. Podnety sú fiktívne a mestu sa neposielajú.',
      'Independent demonstration. Real public map and bin data, fictional reports. No submissions reach the city.',
    ],
  ],
  [
    'rozpocet-trnavy',
    'Rozpočet Trnavy',
    2,
    ['Python', 'Open Data', 'CSV'],
    1,
    '',
    'mestsky-servis',
    [
      'Porovnaj príjmy a výdavky Trnavy od roku 2009, rozbaľ jednotlivé oblasti a stiahni výsledok.',
      'Compare Trnava’s revenue and spending since 2009, drill into a category and export the results.',
    ],
    [
      'Python spracuje 84 152 položiek v celých centoch. Web z nich vytvorí porovnanie rokov a graf vybraného programu. Údaje o bežných výdavkoch za rok 2025 sa v dvoch mestských zdrojoch líšia. Aplikácia ukazuje obe sumy, ich zdroje aj neistotu.',
      'Python aggregates 84,152 entries using integer cents. The browser compares years and charts a single programme. A check of the 2025 figures found a discrepancy in operating expenditure. The explorer shows both totals and their sources.',
    ],
    [
      'Vyber dva roky, prepni schválené sumy a skutočnosť. Stlačením názvu kategórie zobrazíš podrobnosti a jej vývoj.',
      'Choose two years and compare approved and actual figures. Select a category for a breakdown and its trend.',
    ],
    [
      'Nezávislé spracovanie otvorených údajov mesta z 12. 12. 2026. Rok 2026 je priebežný, roky 2027 a 2028 sú plány.',
      'Independent analysis of municipal open data retrieved 12 December 2026. The 2026 figures are partial and 2027–28 are plans.',
    ],
  ],
  [
    'kurzovna',
    'Kurzovňa',
    2,
    ['Go', 'Canvas', 'REST API'],
    1,
    '3.3 MB',
    'rozpocet-trnavy',
    [
      'Osem kryptomien v eurách a dolároch. Prezri si sviečkový graf, nastav cenovú hranicu alebo exportuj údaje do CSV.',
      'Eight crypto markets in euros and dollars. Explore a candlestick chart, set a threshold or export a price series to CSV.',
    ],
    [
      'Program v Go otvorí prehľad v prehliadači alebo uloží údaje z príkazového riadka. Rovnaké požiadavky na ceny zlúči do jednej. Modelové nákupy a predaje rátajú poplatky a priemernú cenu osobitne pre každú menu.',
      'A Go program opens the dashboard locally or writes data from the command line. It merges concurrent requests for the same market. The model ledger accounts for fees and weighted cost in each currency separately.',
    ],
    [
      'Vyber trh a obdobie. V grafe sa pohybuješ šípkami. Skús zobraziť priemer SMA 20 alebo pridaj skúšobný nákup v modelových pozíciách.',
      'Choose a market and period. Use the arrow keys to inspect the chart. Toggle SMA 20 or record a sample purchase under Model positions.',
    ],
    [
      'Verejné údaje Kraken môžu meškať. Upozornenia a modelové operácie platia iba v otvorenej karte. Aplikácia nevykonáva obchody.',
      'Public Kraken data may be delayed. Alerts and model entries last only in the current tab. The app cannot place orders.',
    ],
  ],
  [
    'atlas-obci',
    'Atlas obcí',
    2,
    ['Python', 'GIS', 'Node.js', 'Open Data'],
    1,
    '',
    'rozpocet-trnavy',
    [
      'Ako sa zmenila tvoja obec? Porovnaj obyvateľstvo a vekové zloženie na mape Slovenska.',
      'Explore population trends and compare age groups across Slovakia.',
    ],
    [
      'Atlas spája údaje Štatistického úradu SR s hranicami 2 927 miestnych jednotiek podľa územných kódov. Python kontroluje súčty za každý rok. V prehliadači si môžeš vybrať štyri územia, vytlačiť porovnanie alebo si vziať výsledky v CSV.',
      "The atlas joins official statistics to 2,927 boundary polygons using area codes. Python reconciles each year's totals. Compare up to four areas, print a one-page brief or export the selection as CSV.",
    ],
    [
      'Vyhľadaj obec alebo ju vyber na mape. V zozname nad mapou zmeníš ukazovateľ.',
      'Search for a place or select it on the map. Change the measure above the map.',
    ],
    [
      'Nezávislá vizualizácia za roky 2011 – 2025. ŠÚ SR a GKÚ Bratislava, CC BY 4.0. Jedna sada zjednodušených hraníc pre celé obdobie.',
      'An independent 2011–2025 visualization. ŠÚ SR and GKÚ Bratislava, CC BY 4.0. A single set of simplified boundaries is used for all years.',
    ],
  ],
  [
    'semester-fpv',
    'Semester FPV',
    2,
    ['JavaScript', 'Python', 'iCalendar', 'Node.js'],
    1,
    '',
    'kompas-ucm',
    [
      'Vyber si predmety aplikovanej informatiky na FPV UCM, skontroluj kredity a prenes rozvrh do kalendára.',
      'Plan an Applied Computer Science degree at FPV UCM, check credits and export class times to your calendar.',
    ],
    [
      'Plánovač pracuje s 212 záznamami zo štyroch verejných študijných plánov. Algoritmus dopĺňa povinne voliteľné predmety podľa záujmu a podmienok semestra. Ručne zadané hodiny preverí aj pri výučbe v párnych a nepárnych týždňoch.',
      'The planner uses 212 course entries from four public curricula. The solver assigns electives by interest and semester requirements. The timetable detects clashes even for classes held on alternating weeks.',
    ],
    [
      'Vyber svoj program a stlač Navrhnúť plán. Vyskúšaj zameranie na hry a grafiku.',
      'Choose a programme, select Draft a plan and try Games and graphics.',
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
      'Zadaj kód učebne a nájdi cestu zo stanice. Na ďalšiu hodinu si môžeš pridať zastávku v inej budove.',
      'Enter a classroom code and find your way from the station. Add a stop at another building for your next class.',
    ],
    [
      'Mapa spája 21 doložených kódov s adresami UCM. Trasovanie A* hľadá pešiu cestu po uliciach Trnavy. Vie obísť označené schody a odlíšiť pešiu trasu od presunu do Špačiniec alebo Piešťan.',
      'The guide matches 21 documented room codes to UCM locations. An A* search finds paths through Trnava, can skip marked stairs and separates city walks from trips to Špačince or Piešťany.',
    ],
    [
      'Vyhľadaj SMS35 a potom SMŠ21. Prvé miesto je v Trnave, na druhé sa cestuje za mesto.',
      'Try SMS35 and then SMŠ21. The first is in Trnava. The second requires a trip outside town.',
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
      'Preleť koralovým kaňonom, rozlož roje dronov a v poslednom úseku odkry jadro zatmenia.',
      'Cross a coral canyon, scatter drone swarms and expose the heart of the eclipse in a final showdown.',
    ],
    [
      'Model lietadla a rotačné brány vznikli v Blenderi. Simulácia počíta každý pohyb v krokoch po 1/60 sekundy. Server zo záznamu vstupov zopakuje let a overí priebeh aj výsledok.',
      'The aircraft and revolving arches were built in Blender. The simulation runs at 60 ticks per second. A server replays the input history and independently checks the outcome.',
    ],
    [
      'Otvor Koralovú úžinu. Rozlož aspoň 17 dronov a preleť až do cieľa. Najprv si môžeš pozrieť ukážkový let.',
      'Try the first sector. Clear 17 drones and reach the finish. You can watch a demonstration first.',
    ],
    [
      'Arkádová hra pre WebGL 2. Záznam preukazuje výsledok podľa pravidiel, neoveruje totožnosť hráča.',
      'Arcade game for WebGL 2. Verification checks the outcome under the game rules. It cannot identify the player.',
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
      'Šesť ilustrovaných miest spája jeden príbeh. Rozhovory, tri skúšky strážcov a splnené sľuby menia návrat do dediny. Štyri konce vychádzajú z rozhodnutí počas hry.',
      'Six illustrated locations share one story. Conversations, three guardian trials and promises shape the village you return to. Choices made along the way lead to four endings.',
    ],
    [
      'Porozprávaj sa so Žofou. Pri mlyne čaká vodník Šimon, no cestu si môžeš vybrať aj inak.',
      'Talk to Grandmother Žofa. Šimon the water sprite waits at the mill, but the order of your visits is up to you.',
    ],
    [
      'Priebeh sa ukladá v tomto prehliadači. Hra funguje bez účtu.',
      'Progress is stored in this browser. You can play without signing in.',
    ],
  ],
  [
    'prestup-bk',
    'Prestup BK',
    2,
    ['JavaScript', 'GTFS', 'Web Workers', 'Python'],
    1,
    '',
    'kompas-ucm',
    [
      'Porovnaj regionálne autobusy a bratislavskú MHD. Pozri si nástupištia, rezervu na prestup aj trasu posledného spoja.',
      'Compare regional buses and Bratislava public transport. Check platforms, transfer margins and late-night services.',
    ],
    [
      'Plánovač spracuje dva cestovné poriadky IDS BK v prehliadači. Spojí nástupištia, zohľadní sviatky a spoje po polnoci a vypočíta, koľko času zostane na prestup. Trasu s odchodmi a schémou si môžeš vytlačiť.',
      'The planner reads two official GTFS feeds locally. It groups platforms, handles holiday schedules and services after midnight, and calculates transfer margins. Print the itinerary with departure times and a stop diagram.',
    ],
    [
      'Vyskúšaj trasu na ukážkovej sieti alebo stlač Načítať poriadky IDS BK. Na skutočnej sieti skús Stupavu, Centrum a Most SNP.',
      'Try the practice network or load the IDS BK feeds. On the real network, try Stupava, Centrum to Most SNP.',
    ],
    [
      'Neoficiálna ukážka. Skutočné cestovné poriadky sa sťahujú až na požiadanie. Bez vlakov, cien a živých meškaní. Pešie presuny sú odhady.',
      'Independent project. Real timetables are downloaded on request. Trains, fares and live delays are excluded. Walking times are estimates.',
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
      'Prerezaj Tatry od Kriváňa po Gerlachovský štít. Prepoj mapu s výškovým profilom a odnes si terén ako 3D model.',
      'Cut through the Tatras from Kriváň to Gerlachovský štít. Trace the height profile on the map and export the terrain as a 3D model.',
    ],
    [
      'Kóta prepočíta dĺžku rezu v pôdoryse aj po povrchu. Presuň bod v grafe a pozri si na mape príslušný svah. Vlastný GPX súbor sa spracuje priamo v prehliadači. Profil môžeš vytlačiť na A4, uložiť do CSV alebo použiť reliéf vo formáte GLB v Blenderi.',
      'Kóta measures horizontal and surface distance. Move along the profile to locate each slope on the relief map. GPX files are processed in the browser. Print an A4 sheet, save the samples as CSV or open the GLB terrain in Blender.',
    ],
    [
      'Na reze medzi štítmi porovnaj 12,90 km v pôdoryse s dĺžkou po povrchu. Potom zvoľ Nový rez, vyznač dva body a potvrď výber.',
      'Compare the 12.90 km horizontal span between peaks with the surface distance. Start a new section, mark two points and confirm it.',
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
    '41.3 MB',
    'bellwood',
    [
      'Na hvezdárni zhasol maják. Odvez poslednú električku cez štyri viadukty a dodrž sľuby, ktoré si dal cestujúcim.',
      'The beacon has gone dark. Drive the last tram across four viaducts and keep the promises you made to the passengers.',
    ],
    [
      'Čo vezmeš do hôr, lepšie brzdy alebo druhý motor? V každej stanici sa musíš rozhodnúť. V kabíne sleduj rýchlosť, doruč listy zazvonením a zastav pri značke. Pečiatky na lístku a splnené sľuby odomykajú ďalšie dva zo štyroch koncov.',
      'Better brakes or a second motor? Make a choice at each station. In the cab, watch your speed, deliver letters with a ring of the bell and stop at the mark. Collecting stamps and keeping promises unlocks two more of the four endings.',
    ],
    [
      'Stlač Enter, klávesom 1 oslov Jara a vyber odpoveď. Cez 3 nastúp, potvrď odchod a zapni ťah klávesom T. F2 otvorí textové ovládanie.',
      'Press Enter, then 1 to talk to Jaro and choose a reply. Press 3 to board, Enter to depart and T for power. F2 opens text controls.',
    ],
    [
      'Záznam z Godotu na Windows. Zostrih ukazuje vybrané úseky trate aj jeden zo štyroch záverov.',
      'Captured in Godot on Windows. The edited route includes selected stretches of track and one of the four endings.',
    ],
  ],
  [
    'copperwake',
    'Copperwake',
    1,
    ['Unreal Engine 5.9', 'C++', 'Blender'],
    0,
    '236.1 MB',
    'snowline-47',
    [
      'Pip nesie v obálke posledný lúč rána. Preleť ponad oblaky, rozozvuč záhradu a oprav orloj.',
      'Pip carries the last ray of dawn in a letter. Glide over the clouds, play the garden chimes and repair the clock.',
    ],
    [
      'Krátkym skokom preskočíš medzeru medzi plošinami. Pri dlhom lete rozlož krídla a sleduj tyrkysovú značku pod Pipom. Zvončeky v záhrade majú vlastné tóny aj čísla. Na orloji každý pohyb otočí dva susedné prstence. Po doručení zásielky ťa čaká Nočná pošta s rýchlejšími plošinami a časom 90 sekúnd.',
      'Hop across the first platforms. For a longer flight, unfold the wings and watch for the turquoise marker below Pip. Each garden chime has a sound and a number. On the clock, every move turns two neighbouring rings. Deliver the letter to unlock Moon Post, where the platforms move faster and the clock starts at 90 seconds.',
    ],
    [
      'WASD riadi pohyb. Podrž medzerník na plachtenie, nad cieľom ho pusti. E aktivuje zariadenie, C otočí kameru v smere trasy, P otvorí fotorežim. V nastaveniach môžeš zapnúť pomoc pri pristávaní.',
      'Move with WASD. Hold Space to glide and release it over the landing. E interacts, C faces the route and P opens photo mode. Turn on landing assistance in the settings if you want a little more room for error.',
    ],
    [
      'Priama trasa je súvislý záznam. Druhý zostrih zachytáva odbočky ku všetkým svetlám. Obe ukážky používajú automatizované ovládanie vo Windows a prezrádzajú riešenia aj koniec denného letu.',
      'The direct route is a continuous take. The second edit follows the detours to collect every light. Both runs use scripted input on Windows and reveal the puzzles and the daytime ending.',
    ],
  ],
];
export function labs(t) {
  return entries.map(
    ([id, title, type, tech, embed, size, related, summary, detail, guide, note]) => {
      const source = 'https://github.com/Ivan-Beneda/' + id;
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
        video: ['harbor-shift', 'snowline-47', 'copperwake'].includes(id) ? '/' + id + '.mp4' : '',
        clip: ['harbor-shift', 'snowline-47', 'copperwake'].includes(id)
          ? '/' + id + '-loop.mp4'
          : '',
        captions: ['harbor-shift', 'snowline-47', 'copperwake'].includes(id),
        desc: t(...summary),
        detail: t(...detail),
        guide: t(...guide),
        note: t(...note),
      };
    },
  );
}

// First-party builds with independent source repositories.
const recorded = new Set(['priehrada', 'harbor-shift', 'snowline-47', 'copperwake']);
const entries = [
  [
    'priehrada',
    'Priehrada',
    1,
    ['Godot 4.7', 'GDScript', 'Blender'],
    1,
    '40.5 MB',
    'snowline-47',
    [
      'Búrka odstavila prievoz v Brezovej. Oprav osem rozvádzačov a vráť strážnym strojom ich vlastné strely.',
      'A storm has stranded the Brezová ferry. Restore power to eight switchboards and send the patrol machines’ shots back at them.',
    ],
    [
      'Na žeriavovom dvore sa dá schovať za čerpadlá. Na lávkach nad kanálom už veľa krytu nenájdeš. Keď sa k tebe blíži oranžová strela, otoč sa k nej a na chvíľu zapni pole. Presný odraz schladí pušku a pri zásahu dynama zastaví hliadku. Posledné čerpadlo v prístave stráži Karusel.',
      'The pumps offer cover in the crane yard. Up on the narrow walkways there’s nowhere to hide. Face an incoming orange shot and switch on the field just before impact. A successful return cools your rifle and can stun a whole patrol if it hits a dynamo. The Carousel guards the final pump in the harbour.',
    ],
    [
      'Pohyb ovládaš cez WASD, mier myšou alebo šípkami. Ľavé tlačidlo alebo F strieľa, pravé alebo Q zapína pole. Pri rozvádzači stlač E. Na mobile sa pohybuj vľavo a mier vpravo. F1 otvorí návod.',
      'Move with WASD and aim with the mouse or arrow keys. Left click or F fires. Right click or Q activates the field. Press E at a switchboard. On touchscreens move on the left and aim on the right. Press F1 for help.',
    ],
    [
      'Zostrih z Windows používa automatizované ovládanie a prezrádza aj koniec. Web potrebuje WebGL 2. Ak prehliadač neuzamkne kurzor, mier ťahaním myšou.',
      'The Windows footage uses scripted input and shows the ending. The web version needs WebGL 2. If the browser can’t lock the pointer, drag to aim.',
    ],
  ],
  [
    'meshledger',
    'Meshledger',
    2,
    ['Go', 'WebAssembly', 'Three.js', 'glTF'],
    1,
    '2.6 MB',
    'atlas-forge',
    [
      'Ktorý diel pridáva modelu najviac trojuholníkov? Porovnaj dva exporty GLB a pozri si rozdiel priamo na modeli.',
      'Which part adds the most triangles? Compare two GLB exports and inspect the difference on the model.',
    ],
    [
      'Na podvozku Rook 06 stačilo zmeniť geometriu štyroch kolies a z modelu ubudlo 45 760 trojuholníkov. V tabuľke môžeš vybrať diel, pozrieť si obe siete z rovnakého uhla a zistiť, či sa druhá verzia zmestí do limitu. Web a príkazový riadok používajú rovnaký výpočet v Go.',
      'Changing the geometry of the four wheels on Rook 06 removed 45,760 triangles. Select a part in the table to inspect both meshes from the same angle and check whether the second export stays within budget. The browser and the command line share the same Go implementation.',
    ],
    [
      'Vyber koleso v tabuľke dielov a zapni drôtený model. Na mobile prepínaj pohľady A a B. Výsledky si môžeš uložiť ako CSV.',
      'Select a wheel in the parts table and turn on wireframe. Switch between A and B on mobile. Save the measurements as a CSV.',
    ],
    [
      'Vlastné statické súbory GLB do 16 MiB sa spracujú v tomto zariadení. Na meranie snímkovej frekvencie potrebuješ spustenú hru. Balík pre Windows obsahuje nástroj pre príkazový riadok.',
      'Your self-contained static GLB files of up to 16 MiB are processed on this device. Measuring frame rate requires a running game. The Windows download contains the command-line tool.',
    ],
  ],
  [
    'harbor-shift',
    'Harbor Shift',
    1,
    ['Unreal Engine 5.8', 'C++', 'WebAssembly', 'Blender'],
    1,
    '226.5 MB',
    'tideglass',
    [
      'V noci sa pri každom zdvihu jedno mólo uzavrie. Dokážeš roztriediť náklad presne na určený počet ťahov?',
      'One bay closes on each night lift. Can you sort the cargo in exactly the number of moves shown?',
    ],
    [
      'V prístave čaká dvanásť denných a dvanásť nočných zmien. Cez deň sa dá plánovať od cieľa naspäť. V noci záleží aj na poradí uzávierok. Nápoveda overí, či sa po odporúčanom ťahu dá dokončiť celá zmena. Pravidlá v C++ sú spoločné pre web aj Windows.',
      'Twelve day shifts and twelve night watches share the same C++ rules on Windows and the web. Day shifts can be solved backwards from the goal. The night watch adds a timetable of closures. A hint checks that the proposed lift leaves a route through the remaining closures.',
    ],
    [
      'Zvoľ dva stohy myšou alebo číslami 1 až 5. N prepne na nočnú zmenu. H poradí a Z vráti aj uzávierku.',
      'Choose two stacks with the mouse or keys 1–5. N opens the night watch. H suggests a lift and Z restores both stacks and the closure.',
    ],
    [
      'Záznam zachytáva dennú zmenu v Unreal Engine 5.8.4 so zvukmi z herného syntetizátora. Web používa Three.js a WebAssembly. Zdrojový projekt prešiel skúškou aj v Unreal Engine 5.9.0.',
      'This recording shows a day shift in Unreal Engine 5.8.4 with sounds from the game synthesiser. The browser uses Three.js and WebAssembly. The source project was also tested in Unreal Engine 5.9.0.',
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
      'Jedným otočením priveď vodu k dvom ostrovom. V druhej plavbe sa kanály s rovnakým písmenom otáčajú spolu.',
      'Bring water to two islands with a single turn. On the second voyage, canals with matching letters move together.',
    ],
    [
      'Prvá plavba učí viesť vodu od prameňa, Príliv pridá páry ostrovov. Na oboch mapách je po 12 zálivov. Voda postupuje po prepojených kanáloch podľa vzdialenosti od prameňa. Rozrobené zálivy si počas hry pamätajú aj poradie ťahov.',
      'The first voyage introduces the spring and its canals. High tide adds linked islands. Each chart has twelve bays. Water spreads along connected channels in order of distance from the spring. Each bay remembers its own undo history for the session.',
    ],
    [
      'Ťukni na kanál. H poradí, Z vráti ťah. Klávesom T alebo cez názov ostrova otvor mapu Prílivu a vyber Dvojičky.',
      'Tap a canal. H gives a hint and Z undoes a move. Press T or tap the island name, choose High tide and open Twins.',
    ],
    [
      'Unity 6000.6.6f1, web a Windows. Rekordy oboch plavieb sa ukladajú oddelene na zariadení. Webová hra má približne 10 MB.',
      'Unity 6000.6.6f1 for the web and Windows. Each voyage keeps separate local records. The web player loads about 10 MB.',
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
      'Vietor stáča vetroň ešte pred bránou. Podľa rukáva odhadni jeho smer a skús preletieť stredom.',
      'A gust can push your glider off line before the gate. Read the windsock and aim for the centre.',
    ],
    [
      'Malá značka ukazuje, kde vetroň pri terajšom smere pretne bránu. Ak sa netrafíš, vráť sa k tej istej bráne v leteckej škole a porovnaj ďalší pokus. Prelet sa počíta aj medzi snímkami. Server ho zopakuje zo záznamu tvojich vstupov.',
      'A small marker predicts the gate crossing. Miss the centre and you can return to that gate in flight school. The simulation also detects crossings between frames. The server recomputes the flight from recorded input.',
    ],
    [
      'Šípky alebo WASD riadia vetroň, G prepína predpoveď. V leteckej škole si vyber ktorúkoľvek z 38 brán.',
      'Steer with the arrows or WASD. G toggles the projection. Flight school lets you practise any of the 38 gates.',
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
      'Od žiadosti o odmenu po spoločnú výplatu. Pozri sa, ako karta zariadenia zachytí druhý predaj toho istého kusu.',
      'Follow a reward claim through to a batch payout. See how the device record catches a second sale of the same unit.',
    ],
    [
      'Pôvodné Montio spája FastAPI a SQLite s klientmi pre Android a Windows. Pre portfólio vznikla samostatná simulácia. Keď sa spojenie obnoví, server prehrá kroky od začiatku a skontroluje sumy aj duplicity. Výplata prejde iba vtedy, keď vyhovuje každá položka.',
      'The original Montio combines FastAPI and SQLite with Android and Windows clients. This separate simulation replays the operation history after a connection returns. It checks amounts and duplicates, and accepts a payout only if every claim qualifies.',
    ],
    [
      'Odpoj ukážku tlačidlom Online. Pri MX-1005 zaeviduj predaj aj spustenie. Po pripojení skontroluj žiadosti a výplatu.',
      'Switch the demo offline. Enter a sale and commissioning for MX-1005. Reconnect and review the claims and payout.',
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
      'Spoj materiál z viacerých zákaziek do jedného zoznamu. V dielni si odškrtni, čo už máš pripravené.',
      'Combine materials from several jobs into one packing list and tick off what is ready in the workshop.',
    ],
    [
      'Cenová ponuka počíta zľavu až po zaokrúhlení riadkov na centy. Pri príprave práce sa dajú sčítať rovnaké položky s rovnakou jednotkou. Hodiny a kilometre zostanú zvlášť. Ak zákazku niekto zmení v druhom okne, staršia ponuka novšiu neprepíše.',
      'A quote applies its discount after rounding each line to cents. The prep sheet adds up matching materials with the same unit, keeping hours and kilometres separate. A stale copy of a job cannot overwrite newer changes from another window.',
    ],
    [
      'V Príprave práce vyber dve zákazky, odškrtni pripravené položky a skús vytlačiť súpis alebo ho stiahnuť ako CSV.',
      'Choose two jobs on the prep sheet, mark items as ready and print the list or download a CSV.',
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
      'Nahraj skok a nechaj svoju ozvenu podržať most. V dvanástich miestnostiach spolupracuješ s vlastnými predošlými pokusmi.',
      'Record a jump and let your echo hold up a bridge. Work with your earlier attempts across twelve rooms.',
    ],
    [
      'Keď skočíš priskoro, posuň čas späť na okraj plošiny a skús to znova. Staršie ozveny v tej chvíli pokračujú podľa svojho pôvodného záznamu. Posledné štyri miestnosti vyžadujú presné striedanie spínačov v niekoľkých výškach.',
      'Jump too early and you can wind back to the ledge. Older echoes resume their original inputs at that precise moment. The last four rooms ask you to time a sequence of switches at different heights.',
    ],
    [
      'Doskoč na spínač a klávesom E vytvor ozvenu. Ak minieš plošinu, Q vráti čas na zvolené miesto.',
      'Land on a switch and press E to make an echo. If you miss a platform, press Q to rewind to a moment of your choice.',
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
      'Najprv zvládni jednu zákrutu. Potom spoj šesť úsekov do kola a skús prekonať vlastný čas.',
      'Practise one corner, join six sectors into a lap and chase your best time.',
    ],
    [
      'Na troch okruhoch je 18 tréningových úsekov. Uprostred kola začínaš pri rovnakej rýchlosti aj natočení kolies ako vodič v ukážkovej jazde. Podľa jeho stopy zistíš, či strácaš čas pri brzdení alebo až na výjazde. V pretekoch rozhodnú dve kolá.',
      'There are eighteen practice sectors across three circuits. Mid-lap entries restore the coach’s speed, steering and track position. Follow the ghost to see whether you lose time on the brakes or at the exit. A timed run lasts two laps.',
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
      'Rozlož pohyb nočného motýľa na osem snímok. Zmeň tempo a prenes hotovú animáciu do Godotu.',
      'Take apart an eight-frame moth animation. Set the timing and bring the finished clip into Godot.',
    ],
    [
      'Pri prehrávaní tam a späť sa krajné snímky neopakujú. Na celý pohyb ôsmich obrázkov stačí štrnásť krokov. V režime atlasu zase predĺžené okraje zabránia presakovaniu farby zo susedného obrázka. Web a program pre Windows vytvárajú rovnaké zdroje pre Godot 4.',
      'Ping-pong playback visits each end frame once. An eight-frame strip takes fourteen steps to loop. Atlas mode extends edge pixels to limit colour bleed between sprites. The browser and Windows app produce matching Godot 4 resources.',
    ],
    [
      'Otvor Animáciu, zmeň rýchlosť a vyskúšaj prehrávanie tam a späť. Môžeš sem vložiť aj pás PNG z Pixel Forge.',
      'Open Animation, adjust the speed and try ping-pong. You can also drop in a PNG strip from Pixel Forge.',
    ],
    [
      'Rozbaľ archív v projekte Godot 4. Súbor motion.tres priraď ako SpriteFrames uzlu AnimatedSprite2D. Obrázky sa spracúvajú lokálne.',
      'Extract the archive inside a Godot 4 project and assign motion.tres to the SpriteFrames property of AnimatedSprite2D. Images stay on your device.',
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
      'Nájdi voľnú nedeľu v bratislavskom fotoateliéri. Naplánuj fotenie podľa pôdorysu a odlož si termín do kalendára.',
      'Find a free Sunday at a Bratislava photo studio. Check the floor plan and add the session to your calendar.',
    ],
    [
      'Ak si návštevníci vyberú 8.00 až 12.00 a 10.00 až 14.00, začínajú v inom čase a predsa sa stretnú. Databáza preto kontroluje celý interval priamo pri zápise. Pri skúške 24 súbežných požiadaviek na prekrývajúce sa termíny uspela jedna.',
      'An 08:00–12:00 session overlaps a 10:00–14:00 session even though their starts differ. The database checks the entire interval during the write. A test with 24 competing requests for overlapping sessions accepted one.',
    ],
    [
      'Vyber štyri hodiny, otvor šesťtýždňový kalendár a zobraz len víkendy. Po skúške termín uvoľni.',
      'Choose four hours, open the six-week calendar and show weekends only. Release the slot when you finish.',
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
      'Nakresli rez vlastným ostrovom. Zdvihni hladinu a sleduj, čo zostane nad vodou.',
      'Cut a section through your island. Raise the water and see how much land remains.',
    ],
    [
      'Profil pretína rovnaké trojuholníky ako vyexportovaný model. Z nich sa počíta dĺžka pobrežia aj plocha nad hladinou. K výškovej mape RAW je pripravený importér pre Unity. Pri spätnom načítaní troch skúšobných ostrovov sa žiadna výška nezmenila o viac než 6,5 mm.',
      'The profile intersects the same triangles as the exported mesh. They also determine shoreline length and land area above water. The RAW export includes a Unity importer in the repository. Across three test islands every height sample survived a round trip within 6.5 mm.',
    ],
    [
      'Vyber atol. Veď rez cez lagúnu a zapni 3D náhľad. Skús zmeniť hladinu bez toho, aby si zmenil polohu rezu.',
      'Choose the atoll. Run a section through the lagoon and open the 3D view. Adjust sea level while keeping the section in place.',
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
      'Predĺžiť trať alebo pridať vozeň? Porovnaj, čo sa stane na nástupištiach, kým minieš prvú mincu.',
      'Extend the line or add capacity? Compare the platforms before spending a single coin.',
    ],
    [
      'Dispečer prepočíta návrh na kópii cestovného poriadku. V oboch scenároch prídu tí istí cestujúci. Keď dva vlaky zastavia naraz, všetci najprv vystúpia. Nikomu tak neujde prípoj len pre poradie vlakov v zozname.',
      'The dispatch desk runs the proposal on a copy of the timetable. The same passengers arrive in both scenarios. When two trains meet, everyone gets off before anyone boards. The order of the trains in a list cannot cost a passenger a transfer.',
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
      'Prečo je obchádzka lacnejšia? Polož dve trasy na tú istú mapu a prejdi ich po krokoch.',
      'Why is the detour cheaper? Lay two routes on the same map and step through them together.',
    ],
    [
      'Na úvodnej mape stačí na najkratšiu trasu 36 krokov, ale prechod náročným terénom stojí 66 bodov. A* a Dijkstrov algoritmus nájdu obchádzku za 42 bodov. Výsledok aj poradie preskúmaných polí dodá jadro napísané v C++ a zostavené do WebAssembly.',
      'On the opening map, the shortest route takes 36 steps but costs 66 because it crosses expensive terrain. A* and Dijkstra find a detour that costs 42. A C++ core compiled to WebAssembly supplies the path and the order in which cells were explored.',
    ],
    [
      'Vyber BFS a posúvaj sa v grafe ceny šípkami. Sleduj, kedy kratšia cesta začne stáť viac ako obchádzka A*.',
      'Select BFS and use the arrows on the cost plot. Watch when the shorter route starts to cost more than the A* detour.',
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
    '39.3 MB',
    'echo-crossing',
    [
      'Napíš príbeh s voľbami a otvor ho v Godote. V denníku sa vráť k rozhodnutiu, ktoré ti zatvorilo cestu na posledný prívoz.',
      'Write a branching story and open it in Godot. Revisit the choice in your journal that kept you off the last ferry.',
    ],
    [
      'Cesta k záveru môže na mape existovať, no hráč potrebuje žetón, ktorý už nemá ako získať. Editor preto prechádza dvojice scény a inventára. Od dostupných záverov postupuje spätne a označí stavy, z ktorých sa už nedá príbeh dohrať.',
      'A visible path to an ending might require a token the player can no longer collect. The editor explores scenes together with inventory states. It walks back from reachable endings to identify states where the story can no longer be completed.',
    ],
    [
      'Na mape vyber záver, prejdi zvýraznenú cestu a ulož si záložku. J otvorí denník a L ťa vráti k záložke.',
      'Choose an ending, follow the highlighted path and set a bookmark. J opens the journal and L returns to your bookmark.',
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
      'Zmeň rýchlosť planéty a pozri sa, o koľko bližšie sa po manévri dostane k druhému telesu.',
      'Change a planet’s velocity and measure how much closer it comes to a second body.',
    ],
    [
      'Dva výpočty štartujú v tej istej chvíli. Jeden nechá sústavu plynúť bez zásahu, druhý pridá zvolený impulz. V grafe vidíš najmenšiu vzdialenosť na oboch dráhach. Aj po spustení simulácie môžeš vrátiť celý manéver.',
      'Two simulations start at the same instant. One continues untouched while the other applies the proposed impulse. The plot compares closest approach on both paths. You can undo the burn even after the simulation has moved on.',
    ],
    [
      'V slnečnej sústave vyber B02, otvor manéver Δv a ako cieľ zvoľ B03. Potiahni koniec šípky rýchlosti.',
      'In the solar system choose B02, open the Δv planner and set B03 as the target. Drag the tip of the velocity arrow.',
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
      'Oplatí sa vylepšiť kameňolom, keď do konca hry zostáva desať kôl? Skús zmeniť cenu a porovnaj výsledok pri rovnakých hodoch.',
      'With ten turns left, is the quarry upgrade worth it? Change its price and compare strategies on identical rolls.',
    ],
    [
      'V úvodnom príklade šetrí jeden hráč na cieľ 1 200 mincí a druhý hneď nakúpi dostupné vylepšenia. Z 1 200 dvojíc vychádza medián 71 kôl pri šetrení a 49 pri nákupoch. Ak do limitu nedorazí polovica hráčov, medián ostane prázdny.',
      'The first player saves towards a goal of 1,200 coins. The second buys upgrades as soon as possible. In the opening 1,200 pairs, the median finishing rounds are 71 for savers and 49 for buyers. If fewer than half finish in time, the median stays blank.',
    ],
    [
      'V scenári Tesná voľba otvor denník dvojice a nájdi kolo, v ktorom sa nákup vráti. Potom porovnaj 25 kombinácií ceny a výnosu.',
      'Open the pair ledger in Close call and find the round when the purchase pays for itself. Then compare 25 combinations of price and yield.',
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
      'Prevezmi QR vstupenku, odpracuj zmenu v detskom meste a zaplať za obed. Ako organizátor uvidíš, kto ešte čaká na pomoc.',
      'Collect a QR pass, work a shift in the children’s city and pay for lunch. Switch to the organiser’s desk to see who needs help.',
    ],
    [
      'Rodič vidí priebeh dňa, dieťa vlastnú kartu a vedúci svoje stanovište. V rade pri organizátorovi otvoríš aj nepreplatenú poukážku. Pred odchodom systém pripomenie rozpracovanú zmenu alebo nevyzdvihnutý obed. Pri súbehu server uzná vstup aj každú výplatu iba raz.',
      'Parents see the day unfold. Each child has a pass and each supervisor has a station. The organiser’s queue takes you straight to a pending voucher. Checkout flags uncompleted shifts and uncollected lunches. Simultaneous requests cannot duplicate an entry or a payment.',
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
      'Kam s papierom, keď je nádoba plná? V Trnave porovnaj blízke zberné miesta podľa vzdialenosti aj naplnenosti.',
      'Where can you take paper if the bin is full? Compare nearby Trnava collection points by distance and recorded fill level.',
    ],
    [
      'Pri Hospodárskej 30 ukážkové dáta ponúkajú dve ďalšie nádoby na papier do 250 metrov. Bližšia z nich má vyššiu naplnenosť. Pri triedení sa odlišuje nula od chýbajúceho merania. V dispečingu sa dá podnet priradiť posádke a overiť, či už nemá iný výjazd.',
      'The snapshot shows two other paper bins within 250 metres of Hospodárska 30. The closer one has a higher reading. Sorting distinguishes a measured zero from a missing reading. The dispatch view lets you assign a sample case and check the crew’s schedule.',
    ],
    [
      'Vyber Hospodársku 30 a papier. Pri hľadaní náhradného miesta zmeň poradie z najbližšieho na najmenej plné.',
      'Find Hospodárska 30 and select paper. Switch the alternatives from nearest first to least full.',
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
      'Kde Trnava minula menej, než plánovala? Porovnaj rozpočet so skutočnosťou a otvor konkrétny mestský program.',
      'Where did Trnava spend less than planned? Compare the budget with actual spending and trace a city programme over time.',
    ],
    [
      'Python spracuje 84 152 položiek v celých centoch. Web z nich vytvorí porovnanie rokov a graf vybraného programu. Údaje o bežných výdavkoch za rok 2025 sa v dvoch mestských zdrojoch líšia. Aplikácia ukazuje obe sumy, ich zdroje aj neistotu.',
      'Python aggregates 84,152 entries using integer cents. The browser compares years and charts a single programme. A check of the 2025 figures found a discrepancy in operating expenditure. The explorer shows both totals and their sources.',
    ],
    [
      'Otvor rok 2025, porovnaj plán so skutočnosťou a stiahni rozdiely v CSV. Ak sa zdroje rozchádzajú, pozri si obe sumy.',
      'Open 2025, compare the plan with actual amounts and download the differences as CSV. Where sources disagree, inspect both figures.',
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
    '3.2 MB',
    'rozpocet-trnavy',
    [
      'Porovnaj Bitcoin s Ethereom za rovnaké obdobie. Kde sa ich vývoj rozchádza a ako hlboko klesli od maxima?',
      'Compare Bitcoin and Ethereum over the same period. When do their paths diverge and how far do they fall from a peak?',
    ],
    [
      'Dve série z burzy Kraken sa spoja podľa času v UTC. Graf používa uzavreté intervaly a pri chýbajúcich údajoch vedie čiary oddelene. V jednom pohľade porovnáš vývoj od začiatku obdobia aj pokles od dovtedajšieho maxima. Program v Go vie rovnaké údaje uložiť do CSV.',
      'Two Kraken series are matched by UTC timestamp. The chart uses closed candles and leaves gaps for missing intervals. Compare the change since the start or the drop from the running high. A Go command can export the same data as CSV.',
    ],
    [
      'Pridaj druhý trh. Šípkami prejdi graf a prepni na pokles od maxima. Skús rovnaké obdobie v eurách aj dolároch.',
      'Add a second market. Move along the chart with the arrows and switch to drawdown. Try the same period in euros and dollars.',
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
      'Ako sa tvoja obec zmenila za pätnásť rokov? Porovnaj počet obyvateľov a vekové zloženie s okresom aj celým Slovenskom.',
      'How has your town changed over fifteen years? Compare its population and age profile with the district and all of Slovakia.',
    ],
    [
      'Atlas spája údaje Štatistického úradu SR s hranicami 2 927 miestnych jednotiek podľa územných kódov. Python kontroluje súčty za každý rok. V prehliadači si môžeš vybrať štyri územia, vytlačiť porovnanie alebo si vziať výsledky v CSV.',
      "The atlas joins official statistics to 2,927 boundary polygons using area codes. Python reconciles each year's totals. Compare up to four areas, print a one-page brief or export the selection as CSV.",
    ],
    [
      'Vyhľadaj obec, zmeň ukazovateľ a zvoľ Porovnať. Pridaj štvrté územie a ulož si odkaz alebo porovnanie vytlač na A4.',
      'Find a municipality, change the measure and choose Compare. Add a fourth area and save a link or print the comparison on A4.',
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
      'Zostav si semester na FPV UCM. Ak sa dve hodiny prekrývajú, nájdi voľný čas v ten istý deň.',
      'Plan a semester at FPV UCM. If two classes overlap, find a free slot on the same day.',
    ],
    [
      'Plánovač pracuje s 212 záznamami zo štyroch verejných študijných plánov. Algoritmus dopĺňa povinne voliteľné predmety podľa záujmu a podmienok semestra. Ručne zadané hodiny preverí aj pri výučbe v párnych a nepárnych týždňoch.',
      'The planner uses 212 course entries from four public curricula. The solver assigns electives by interest and semester requirements. The timetable detects clashes even for classes held on alternating weeks.',
    ],
    [
      'V časti Týždeň zadaj dve hodiny v rovnakom čase. Vyskúšaj navrhnutý presun alebo rozdielne párne a nepárne týždne.',
      'In Week, schedule two classes for the same time. Try a suggested move or place the classes on alternating weeks.',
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
      'Kedy vyraziť zo stanice, aby si stihol seminár? Zadaj kód učebne aj čas, ktorý chceš mať na hľadanie dverí.',
      'When should you leave the station for class? Enter a room code and allow a few minutes to find the door.',
    ],
    [
      'Mapa spája 21 doložených kódov s adresami UCM. Trasovanie A* hľadá pešiu cestu po uliciach Trnavy. Vie obísť označené schody a odlíšiť pešiu trasu od presunu do Špačiniec alebo Piešťan.',
      'The guide matches 21 documented room codes to UCM locations. An A* search finds paths through Trnava, can skip marked stairs and separates city walks from trips to Špačince or Piešťany.',
    ],
    [
      'Vyhľadaj SMS35 a nastav príchod. Na trase si over orientačné body. Skús aj SMŠ21, kam treba vycestovať za mesto.',
      'Look up SMS35, set your arrival time and check landmarks along the walk. Then try SMŠ21 for a journey outside the city.',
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
      'Vyhni sa dronom v koralovom kaňone. Potom vyzvi na súboj svoj najlepší let.',
      'Weave through the drones in a coral canyon. Then challenge your own best flight.',
    ],
    [
      'Fialové lietadlo vedľa teba letí podľa uloženého záznamu. Každý pilot má vlastný roj aj štít, takže si navzájom nevyzbierate odmeny. Po pristátí uvidíš, v ktorom mieste sa zmenil bodový rozdiel. Server vie tvoj let zopakovať krok po kroku.',
      'The violet aircraft follows a recorded flight. Each pilot has a separate swarm, shield and pickups. Once you finish, the comparison shows where the lead changed hands. The server replays your flight step by step.',
    ],
    [
      'Vyskúšaj Koralovú úžinu. Klávesom V otvor súboj s ukážkovým pilotom, vlastným rekordom alebo letom zo súboru JSON.',
      'Try Coral Narrows. Press V to challenge the exhibition pilot, your local best or a successful flight from a JSON file.',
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
      'Sľuby vodníkovi, víle a bačovi rozhodnú o jednom zo štyroch koncov. V denníku pribúdajú kúsky výšivky. Poskladaj šesť obrázkov od slnka po hviezdu a vráť sa k dverám Žofinej chalupy. Hotovú stuhu si môžeš uložiť.',
      'Promises to a water sprite, a fairy and a shepherd shape four endings. Six embroidered patches appear in your journal. Join their symbols from sun to star and revisit Žofa’s cottage. You can save the finished ribbon.',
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
      'Ušiel ti prestup na Patrónke? Nájdi ďalší spoj a over si, koľko času zostane po presune na nástupište.',
      'Missed your connection at Patrónka? Find the next service and see how much time remains after the walk to the platform.',
    ],
    [
      'Plánovač spracuje dva cestovné poriadky IDS BK v prehliadači. Na časovej osi rozdelí prestup na peší presun, zvolenú rezervu a voľné minúty. Pri zmene času rozlíši aj dva výskyty rovnakej hodiny. Vybranú cestu so schémou zastávok si môžeš vytlačiť.',
      'Two IDS BK timetables are processed in the browser. The transfer timeline separates walking time, your chosen buffer and time left over. Repeated hours on the clock-change night are identified separately. Print the itinerary with a stop diagram.',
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
      'Ktorý kilometer medzi Kriváňom a Gerlachom klesá najviac? Pozri si rovnaký úsek na reliéfe aj v grafe.',
      'Which kilometre between Kriváň and Gerlach drops the most? Find the same stretch on the relief map and elevation plot.',
    ],
    [
      'Priamy rez má v pôdoryse 12,90 km, po modelovanom povrchu asi 14,72 km. Ak otvoríš vlastný záznam GPX, môžeš porovnať jeho výšky s modelom terénu. Súbor ostane v prehliadači. Výstupom je profil na A4, tabuľka CSV alebo model GLB pre Blender.',
      'The straight section measures 12.90 km in plan and about 14.72 km over the modelled surface. Open a GPX track to compare recorded elevations with the terrain model. The file stays in the browser. Export an A4 profile, a CSV table or a GLB mesh for Blender.',
    ],
    [
      'Pod profilom vyber 1 000 m a Najväčší pokles. Otoč smer rezu a sleduj, ako sa zmení graf.',
      'Choose 1,000 m and Biggest drop below the profile. Reverse the section to see the plot change direction.',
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
    '42.3 MB',
    'bellwood',
    [
      'Odvez poslednú električku na hvezdáreň. Cestou späť máš v rukách osvetlenie celého údolia.',
      'Drive the last tram up to the observatory. On the return journey, the valley lights are in your hands.',
    ],
    [
      'Na nástupišti si vyber, komu pomôžeš. Každý sľub mení jazdu do kopca. Po rozsvietení majáka stlač R a vydaj sa späť. Na každom moste môžeš šetriť prúd pre ďalšiu stanicu alebo zazvoniť pri oboch značkách. Od toho, ktoré stanice rozsvietiš, závisí návrat do Doliniek.',
      'Choose a promise on each platform. Your choices change the climb. After lighting the beacon, press R to head back. On each bridge, save power for the next stop or ring the bell at both signs. The stations you light shape the homecoming.',
    ],
    [
      'Stlač Enter, klávesom 1 oslov Jara a vyber odpoveď. Cez 3 nastúp, potvrď odchod a zapni ťah klávesom T. F2 otvorí textové ovládanie.',
      'Press Enter, then 1 to talk to Jaro and choose a reply. Press 3 to board, Enter to depart and T for power. F2 opens text controls.',
    ],
    [
      'Záznamy z Godotu vo Windows ukazujú aj záver jazdy. Spiatočnú cestu začínaš pri hvezdárni. Pôvodný lístok a prvé zakončenie ti ostanú.',
      'The Windows recordings from Godot contain ending spoilers. Return journeys start at the observatory and leave your original ticket and first ending intact.',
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
      'Kuriér Pip roztiahne mosadzné krídla. V oblakoch ho čaká pokazený orloj, nočná pošta a štyri trate s pečiatkami.',
      'Pip unfolds his brass wings. A broken clock, the Moon Post and four stamp runs await above the clouds.',
    ],
    [
      'Krátkym skokom prekonáš medzeru medzi plošinami. Pri dlhšom lete ťa nadnášajú prúdy vzduchu. V Poštových tratiach zbieraj pečiatky aj na pohyblivom prievoze. Skús doletieť bez jediného návratu na kontrolný bod a porovnaj svoj let s papierovým lietadlom.',
      'Tap to clear a gap or glide on the updrafts. In Stamp runs, collect seals even on a moving ferry. Finish without a recall and race the paper plane along the route of your best flight.',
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
        video: recorded.has(id) ? '/' + id + '.mp4' : '',
        clip: recorded.has(id) ? '/' + id + '-loop.mp4' : '',
        captions: recorded.has(id),
        desc: t(...summary),
        detail: t(...detail),
        guide: t(...guide),
        note: t(...note),
      };
    },
  );
}

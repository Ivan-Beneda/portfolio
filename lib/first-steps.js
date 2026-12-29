// Opening goals for the games in the catalogue. SK comes first, then EN.
// Asterisks mark interface labels. Backticks mark keys. No HTML is interpreted.
export const starts = {
  tideglass: [
    {
      goal: 'Zavlaž všetkých deväť polí',
      steps: [
        'Na webe otvor **Záhrady** nad hrou. Vo Windows stlač `L` a vyber **Záhrady → Prvý lupeň**.',
        'Ťukni raz na červený kvet uprostred. Na webe ho klávesom `Enter` označíš ako **B2**. Keď na kvete vidíš kurzor, `Enter` ho otočí.',
        'Počítadlo stúpne z **1/9** na **9/9**. V herbári pribudne **Pobrežný mak**. Už prvé `H` sa počíta ako pomoc.',
      ],
    },
    {
      goal: 'Water all nine tiles',
      steps: [
        'On the web, open **Gardens** above the game. On Windows, press `L` and choose **Gardens → First petal**.',
        'Tap the red flower in the centre once. On the web, press `Enter` to highlight **B2**. With the cursor on the flower, press `Enter` to turn it.',
        'The counter jumps from **1/9** to **9/9**. You collect the **Shore poppy**. Even one press of `H` counts as help.',
      ],
    },
  ],
  vetrisko: [
    {
      goal: 'Prijmi úlohu od mlynárky',
      steps: [
        'Vyber **Nová cesta**. Sprav krok doľava (`A`) a prejdi bránou (`W`). Pri dome hľadaj žltý kosoštvorec nad ženou. Na mobile použi ľavú páčku.',
        'Pri nápise **Mila · mlynárka** stlač `F`. Na mobile ťukni dole na **Osloviť** nad menom Mila. Vyber **1. Idem po Nika. Kadiaľ šiel?**',
        'Vľavo hore sa objaví cieľ **Poraz strážcov · Zlomený hriadeľ** a vpravo krátko blikne **Uložené**. Cez `M` otvoríš mapu.',
      ],
    },
    {
      goal: 'Take the miller’s quest',
      steps: [
        'Choose **New journey**. Step left (`A`), then walk through the gate (`W`). Look for a yellow diamond above the woman by the house. Use the left pad on a phone.',
        'At **Mila · miller**, press `F`. On a phone, tap **Talk to Mila** at the bottom. Choose **1. I’ll find Niko. Which way?**',
        'Look for **Clear the sentries · Broken spindle** in the top left. **Saved** appears briefly on the right. Press `M` for the map.',
      ],
    },
  ],
  priehrada: [
    {
      goal: 'Dostaň Emu do triediarne (P2)',
      steps: [
        'Vyber **Posledná pošta → Vyraziť**. Zostaň stáť. Zameriavač už mieri na zámok medzi písmenom B a číslicou 9.',
        'Podrž `F` alebo oranžový terč vpravo dole. Tretí zásah otvorí bránu. Počkaj na **Zachyť kotvu**.',
        'Zamier vľavo hore na žltú kotvu. Použi šípky, myš alebo krátky ťah na pravej strane. Pri **Pritiahnuť sa** stlač `E` alebo ťukni na hák. V triediarni uvidíš **P2** a **Strhni pancier**.',
      ],
    },
    {
      goal: 'Get Ema to the sorting room (P2)',
      steps: [
        'Choose **The Last Mailboat → Start ascent**. Stay still. The crosshair starts on the lock between B and 9.',
        'Hold `F` or the orange crosshair at the bottom right. The third hit opens the gate. Wait for **Hook the anchor**.',
        'Aim up and left at the yellow anchor with the arrows, mouse or a short swipe on the right. At **Reel across**, press `E` or tap the hook. Look for **P2 / Sorting room** and **Strip armour**.',
      ],
    },
  ],
  'snowline-47': [
    {
      goal: 'Doruč prvý list',
      steps: [
        'Vyber **Na nástupište** (`Enter`). Oslov Jara (`1`). V rozhovore vyber **Jarove brzdy** (`1`). Až potom ťa tlačidlo **Kabína** (`3`) pustí ďalej.',
        'Nechaj zapnutého asistenta. Potvrď **Vyraziť** (`Enter`) a raz stlač **Ťah** (`T`).',
        'Na výzvu **Zazvoň teraz** stlač medzerník alebo ťukni na **Zvonček**. Sleduj **Listy 1/2**. Ak schránku minieš, skús to pri druhej.',
      ],
    },
    {
      goal: 'Deliver your first letter',
      steps: [
        'Choose **To the platform** (`Enter`). Talk to Jaro (`1`), then pick **Jaro’s brakes** (`1`) in the conversation. Then select **Cab** (`3`) to board.',
        'Leave Assist on. Choose **Depart** (`Enter`) and tap **Drive** (`T`) once.',
        'At **Ring now**, press Space or tap **Bell**. Look for **Mail 1/2**. Missed it? Try again at the second post box.',
      ],
    },
  ],
  copperwake: [
    {
      goal: 'Pristaň na prvej plošine',
      setup:
        'Iba Windows x64. Rozbaľ celý ZIP a spusti `Copperwake.exe`. Jazyk prepneš v menu klávesom `L`.',
      steps: [
        'Vyber **Cesta veľryby → Obilné mólo**. Klávesom `C` otoč kameru k cieľu.',
        'Drž `W` a rozbehni sa dopredu. Na okraji stlač a drž medzerník. Ak nedoletíš, pri ďalšom pokuse stlač na vrchole skoku `E`.',
        'Nad plošinou pusť medzerník. Vľavo dole pri troch lampášoch hľadaj **1/7**. Lampáše môžu byť ešte prázdne. Počas letu ťa `R` vráti na poslednú hlavnú plošinu.',
      ],
    },
    {
      goal: 'Land on the first deck',
      setup:
        'Windows x64 only. Extract the entire ZIP and run `Copperwake.exe`. Press `L` in the menu to switch languages.',
      steps: [
        'Choose **The Whale Trail → Wheat Quay**. Press `C` to face the next deck.',
        'Hold `W` to run forward. At the edge, press and hold Space. Falling short? Press `E` at the top of your next jump for extra lift.',
        'Release Space over the deck. Look for **1/7** beside the three lanterns in the bottom left. All three can still be empty. In flight, `R` returns you to your last main landing.',
      ],
    },
  ],
  protisvit: [
    {
      goal: 'Rozsvieť prvý prijímač',
      setup:
        'Iba Windows x64. Hra aj video obsahujú jasné záblesky. Rozbaľ celý ZIP, prečítaj si `Notices/Players.txt` a spusti `Protisvit.exe`. Jazyk prepneš cez `L`.',
      steps: [
        'Vyber **Nová hra → Reštaurovanie**. Myšou sa otoč k mosadznému kruhu na podlahe. Podrž `W` a vojdi doň.',
        'Zastav sa, podrž pravé tlačidlo myši a zamier na kríž uprostred zrkadla. Otoč zrkadlo podľa pokynu cez `Q` alebo `E`.',
        'Pri výzve **Vyšli záblesk do zrkadla** klikni ľavým tlačidlom. Prijímač sa rozsvieti. Ak sa projektor prehreje, na chvíľu prestaň strieľať.',
      ],
    },
    {
      goal: 'Light the first receiver',
      setup:
        'Windows x64 only. The game and video contain bright flashes. Extract the entire ZIP, read `Notices/Players.txt` and run `Protisvit.exe`. Press `L` to switch languages.',
      steps: [
        'Choose **New game → Restoration**. Face the brass floor ring with the mouse. Hold `W` to walk into it.',
        'Stop, hold the right mouse button and aim at the mirror’s central cross. Press `Q` or `E` as prompted.',
        'At **Fire a pulse into the mirror**, left-click. The receiver lights up. If the projector overheats, stop firing for a moment.',
      ],
    },
  ],
  sachta: [
    {
      goal: 'Pripoj dron Líška',
      setup:
        'Iba Windows x64. Rozbaľ celý ZIP a spusti `Sachta.exe`. Jazyk prepneš cez `L`. V hre sú krátke záblesky a výstražné zvuky.',
      steps: [
        'Klávesom `E` potvrď **Nová zmena**. Choď dopredu (`W`), myšou namier na panel pred sebou a stlač `E`.',
        'Klávesmi `A` a `D` vyberaj ručičky. `W` otáča doprava, `S` doľava. Všetky tri jantárové konce majú smerovať nahor.',
        'Ak sa zasekneš, `H` poradí ďalší ťah. Po hlásení **Líška je pripravená** nasleduj dron k vozíku na točni.',
      ],
    },
    {
      goal: 'Link the Fox drone',
      setup:
        'Windows x64 only. Extract the entire ZIP and run `Sachta.exe`. Press `L` to switch languages. Expect brief flashes and warning sounds.',
      steps: [
        'Press `E` to confirm **New shift**. Walk forward (`W`), face the panel ahead with the mouse and press `E`.',
        'Use `A` and `D` to select a needle. Turn it right with `W` or left with `S`. Point all three amber tips up.',
        'Stuck? Press `H` for the next move. When you see **Fox is ready**, follow the drone to the wagon on the turntable.',
      ],
    },
  ],
  medznik: [
    {
      goal: 'Zapíš prvý smer',
      setup:
        'Iba Windows x64. Rozbaľ celý ZIP, prečítaj si `ENGINE.txt` a spusti `Medznik.exe`. Jazyk prepneš cez `F2`.',
      steps: [
        'Vyber **Nová výprava**. Na liste **Dve mapy** stlač `E`. Myšou sa otoč, podrž `W` a vykroč dopredu.',
        'Obíď chatu s červenou strechou sprava. Klávesom `E` otvor dvere od plesa. Pri zelenom kufri stlač `E` na výzvu **Prevziať meračský kufor**. Aj listy zatvoríš cez `E`.',
        'Na západnom brehu pri bode **A** postav statív klávesom `E`. Zavri návod, kolieskom priblíž oranžový terč a zamier na čiernu čiarku. Stlač `E`. Vpravo pri **A** sa namiesto pomlčky objaví uhol. `H` pripomenie smer.',
      ],
    },
    {
      goal: 'Record your first bearing',
      setup:
        'Windows x64 only. Extract the entire ZIP, read `ENGINE.txt` and run `Medznik.exe`. Press `F2` to switch languages.',
      steps: [
        'Choose **New expedition**. Press `E` at **Two maps**. Turn with the mouse and walk forward with `W`.',
        'Follow the red-roofed lodge’s right wall. Press `E` at the lakeside door. At the green case by the window, press `E` at **Collect survey case**. `E` also closes notes.',
        'Press `E` at station **A** on the west shore. Close the instructions. Zoom with the wheel and centre the orange vane’s black line. Press `E`. An angle replaces the dash beside **A** on the right. `H` shows the direction.',
      ],
    },
  ],
  'amber-circuit': [
    {
      goal: 'Nočná šestka · Vystačí palivo do cieľa?',
      steps: [
        'Vyber **Nočná šestka → Príliv**. Nechaj **Suché**, 44 l a **Pomoc s riadením**. Stlač **Na štart** a krátko podrž **Plyn** alebo `↑`.',
        'Ešte v prvom kole stlač `P` alebo **Pauza**. V spodnom riadku ťukni raz na **Palivo** alebo stlač `.`. Pri **+12 L** klesne odhad **V cieli** pod nulu.',
        'Prepínaj **Palivo** späť na **Do cieľa**. Keď vidíš kladný odhad, zvoľ **Pokračovať**. Zastávku cez **BOX** si objednaj až v treťom kole.',
      ],
    },
    {
      goal: 'Night Six · Will the fuel last?',
      steps: [
        'Choose **Night Six → Tidefall**. Keep **Slicks**, 44 L and **Steering assist**. Choose **To the grid** and briefly hold **Gas** or `↑`.',
        'On lap one, press `P` or **Pause**. Tap **Fuel** once on the bottom row or press `.`. With **+12 L**, the **At flag** estimate turns negative.',
        'Cycle **Fuel** back to **To flag**. Once the estimate is positive, choose **Resume**. Wait until lap three to call **BOX**.',
      ],
    },
  ],
  'harbor-shift': [
    {
      goal: 'Protiváha · Dokonči Prvý zdvih na dva ťahy',
      steps: [
        'Nad hrou vyber **Protiváha**. Vo Windows rozbaľ celý ZIP, spusti **HarborShift.exe** a na dennej zmene stlač `B`.',
        'V úlohe **Prvý zdvih** ťukni na mólo `3`, potom na `1`. Fungujú aj číselné klávesy. Jeden pruh doľava zníži výšku z 5 na 4.',
        'Počkaj, kým žeriav zastane. Zvoľ `3`, potom `2`. Dva pruhy znížia výšku na cieľovú **2**. Chybný ťah pred dokončením vrátiš cez `Z`.',
      ],
    },
    {
      goal: 'Counterweight · Finish First lift in two moves',
      steps: [
        'Choose **Counterweight** above the game. On Windows, extract the ZIP, run **HarborShift.exe** and press `B` on the day shift.',
        'In **First lift**, tap bays `3` then `1`, or press those numbers. One stripe left lowers the weight from 5 to 4.',
        'Wait until the crane stops. Pick `3`, then `2`. Two stripes bring the weight down to **2**. Press `Z` to undo before finishing.',
      ],
    },
  ],
  skyweave: [
    {
      goal: 'Doruč tri zásielky do sietí',
      steps: [
        'Vyber **Horská pošta → Pretrhnutý drôt → Naložiť zásielky**. Riadenie nechaj inštruktorovi.',
        'Kruh ukazuje, kam by teraz dopadol balík. Na výzvu **Zhoď** stlač `E` alebo ťukni na obálku. Počítadlo sa zmení až pri dopade.',
        'Zopakuj to pri ďalších dvoch sieťach. Po lete hľadaj **Doručené 3/3**. Ak niečo chýba, vyber **Znova od siete**.',
      ],
    },
    {
      goal: 'Land three parcels in the nets',
      steps: [
        'Choose **Mountain post → The broken line → Load the mail**. Let the instructor fly.',
        'The circle shows where a parcel would land if you dropped it now. At **Release now**, press `E` or tap the envelope. The count changes on landing.',
        'Repeat at the next two nets. Look for **Delivered 3/3** after the flight. Missed one? Choose **Retry from net**.',
      ],
    },
  ],
  'echo-crossing': [
    {
      goal: 'Otvor cestu prvou ozvenou',
      steps: [
        'Hore vyber miestnosť **01 Prvá ozvena**. Podrž šípku doprava `→` na obrazovke alebo klávesnici. Na spínači 1 ju pusť.',
        'Stlač `E` alebo **Ozvena**. Hana sa vráti na štart. Choď doprava. Počkaj, kým ozvena obsadí spínač a odomkne lávku.',
        'Z okraja skoč doprava na lávku medzerníkom alebo cez **Skok**. Odtiaľ skoč k bráne. Po páde vyber na časovej osi miesto pred skokom a potvrď **Od tohto miesta**.',
      ],
    },
    {
      goal: 'Open the way with your first echo',
      steps: [
        'Select **01 First echo** at the top. Hold `→` on screen or keyboard. Release on switch 1.',
        'Press `E` or tap **Echo**. Hana returns to the start. Walk right. Let the echo hold the switch to unlock the platform.',
        'At the edge, use **Jump** or Space to jump right onto the platform. Jump from there to the gate. Fell? Rewind to just before the jump and choose **From here**.',
      ],
    },
  ],
  meadowline: [
    {
      goal: 'Doveď oba vlaky do cieľa za tri minúty',
      steps: [
        'Vyber **Nočná pošta → Dva vlaky do Mlyna**. Stlač `B` alebo ťukni na páku B, aby ukázala **Stoj**. Vlak A má **Voľno**.',
        'Stlač **Vypraviť**. Páky sa nastavia samy. Stlač **Vypraviť** ešte dvakrát. Najprv pôjdu oba vlaky, potom iba B.',
        'Za tri minúty v cestovnom poriadku získaš pečiatku **Expres**. Chybný odchod vrátiš cez `Backspace` alebo **Minútu späť**.',
      ],
    },
    {
      goal: 'Get both trains home in three minutes',
      steps: [
        'Choose **Night mail → Two trains to Mill**. Press `B` or tap lever B to set it to **Hold**. Leave A on **Go**.',
        'Press **Dispatch**. The signals reset automatically. Press **Dispatch** twice more. Both trains leave, then B goes alone.',
        'Three timetable minutes earn the **Express** stamp. Press `Backspace` or **One minute back** to undo a departure.',
      ],
    },
  ],
  'minitrnava-lab': [
    {
      goal: 'Vystav Líške vstup na štadión',
      steps: [
        'Cez **Vstup cez QR** otvor kartu **Rodič**. Ak už vidíš **Rodinné karty**, zvoľ **Pridať dieťa**, kým je voľná postava a trvá herný deň. Vyber postavu **Líška** alebo inú voľnú.',
        'V hre použi iba **Priložiť vzor VšZP**. Zvoľ **Vytvoriť vstupný QR kód** a potom **Otvoriť vstup tu**. Na tom istom zariadení nepotrebuješ fotoaparát.',
        'V novej karte prehliadača stlač **Vstúpiť do mesta**. Objaví sa hráčska karta. Ak platnosť kódu vypršala, u rodiča vyber **Nový QR kód**.',
      ],
    },
    {
      goal: 'Get Fox into the stadium',
      steps: [
        'Choose **QR registration** to open **Parent**. Already on **Family passes**? Choose **Add child** before the game day ends, while a character is free. Pick **Fox** or another free character.',
        'Use only **Attach VšZP sample** in this game. Choose **Create entry QR code**, then **Open entry on this device**. You can play on one device without a camera.',
        'Choose **Enter the city** in the new tab. Your player pass appears. If the code expires, go back to **Parent** and select **New QR code**.',
      ],
    },
  ],
  'solstice-drift': [
    {
      goal: 'Odraz prvú strelu pri polovičnej rýchlosti',
      steps: [
        'Vyber **Morská stráž** alebo stlač `C`. Na mape vyber **Prvé svetlo → Nácvik**.',
        'Spusť let medzerníkom alebo ťukni na oblohu. Prvý kruh je priamo pred tebou. Keď jeho okraj zbelie, stlač `F` alebo ťukni na **Odraz**.',
        'Hľadaj hlásenie **Odrazené** alebo **Presný odraz**. Na ďalší pokus vyber **Skúsiť znova**. Ak vybočíš, vráť sa do kruhu šípkami alebo ťahom.',
      ],
    },
    {
      goal: 'Reflect the first shot at half speed',
      steps: [
        'Choose **Tidewatch** or press `C`. On the chart, select **First light → Practice**.',
        'Press Space or tap the sky to start. The first ring is straight ahead. When its rim turns white, press `F` or tap **Reflect**.',
        'Look for **Reflected** or **Perfect return**. Choose **Try again** to repeat. If you drift out of the ring, steer back using the arrows or a swipe.',
      ],
    },
  ],
  bellwood: [
    {
      goal: 'Získaj zvonček od starej mamy',
      steps: [
        'Vyber **Začať príbeh**. Ťukni na značku nad Žofou alebo pri nej stlač `E`.',
        'Spýtaj sa **Kde je mama?** Potom vyberaj prvú odpoveď. Odznak **Medený lístok** sám odhalí ozveny. Potvrď **Nájdem ju, starká.**',
        'Ťukni na zvonček alebo stlač `Q`. Ak nevieš, kam ísť, ťukni na šípku pri úlohe alebo stlač `F`.',
      ],
    },
    {
      goal: 'Get Gran’s handbell',
      steps: [
        'Choose **Begin story**. Tap the marker above Žofa or press `E` beside her.',
        'Ask **Where is Mother?** Then take the first reply each time. The **Copper leaf** charm reveals echoes for you. Choose **I’ll find her, Gran.**',
        'Tap the handbell or press `Q`. If you lose your way, tap the arrow next to the quest or press `F`.',
      ],
    },
  ],
  ember: [
    {
      goal: 'Zapáľ prvý lampáš v Brezách',
      steps: [
        'V režime **Hliadka** vyber bod **1** s názvom **Brezy**. Ak chceš viac času, zapni **Miernejšie tempo**. Stlač **Štart**. Postava beží sama.',
        'Prvé tŕne preskoč medzerníkom alebo ťukni na **Skok**. Pred druhými skoč o čosi skôr a ešte vo vzduchu skoč znova. Tak dosiahneš lampáš.',
        'Za prvým lampášom preskoč ešte tretie tŕne. Potom drž `↓` alebo **Sklz** pod oboma trámami. Tak získaš druhý lampáš. Nový pokus spustíš cez `R` alebo tlačidlom reštartu.',
      ],
    },
    {
      goal: 'Light the first lamp at Birch gate',
      steps: [
        'Choose **Patrol** and select point **1** for **Birch gate**. For more time, turn on **Relaxed pace**. Press **Start**. The runner moves automatically.',
        'Jump over the first thorns with Space or **Jump**. Jump a little earlier at the second set, then jump again in midair to reach the lamp.',
        'After the first lamp, jump over the third set of thorns. Then hold `↓` or **Slide** under both beams to collect the second lamp. Press `R` or tap restart to try again.',
      ],
    },
  ],
  numerion: [
    {
      goal: 'Zachyť štvrtinu vody',
      steps: [
        'V samostatnej hre **Hviezdny atlas** vyber **Ročník 7 → Prístav dažďov**.',
        'V úlohe **Zachyť vodu** hľadáš 25 % zo 64 litrov. Rozdeľ vodu na štyri rovnaké diely. Ak váhaš, stlač tlačidlo **Pomôcka**.',
        'Do poľa zadaj **16** a stlač **Overiť**. Po hlásení **Správne** vyber **Pokračovať**.',
      ],
    },
    {
      goal: 'Catch a quarter of the water',
      steps: [
        'In the independent game **Star Atlas**, choose **Grade 7 → Rain Harbour**.',
        'In **Catch the rain**, find 25% of 64 litres. Divide the water into four equal parts. Need a hand? Choose **Get a hint**.',
        'Enter **16** and press **Check**. Once you see **Correct**, choose **Continue**.',
      ],
    },
  ],
  luna: [
    {
      goal: 'Zachyť prvý signál bez bočných trysiek',
      steps: [
        'V režime **Prieskum** vyber **RX·1** s názvom **Spojenie**. Zapni **Automatické brzdenie** a stlač **Štart**.',
        'Zatiaľ nič nestláčaj. Modul klesne cez prvý kruh. Počítadlo ukáže **Vzorky 1/2**.',
        'K druhému kruhu sa posúvaj krátkymi stlačeniami `→` alebo **Vpravo**. Pohyb pribrzdi opačnou šípkou `←`. Ak odletíš priďaleko, začni znova cez `R` alebo tlačidlo reštartu.',
      ],
    },
    {
      goal: 'Collect the first signal without steering',
      steps: [
        'Choose **Survey → RX·1** for **Uplink**. Turn on **Auto brake** and press **Start**.',
        'Leave the controls alone for now. The lander descends through the first ring. Look for **Fixes 1/2**.',
        'Use short taps on `→` or **Right** to approach the second ring. Tap `←` to slow the drift. Gone too far? Press `R` or tap the restart button.',
      ],
    },
  ],
  clockwork: [
    {
      goal: 'Odovzdaj prvú zákazku',
      steps: [
        'V samostatnej hre **SWITCHBOARD 07** vyber **Zákazky → 01 Po sťahovaní**. Stlač **Zapnúť** alebo `P`. Keď sa počítač zastaví pri DRAM, vyber **RAM** alebo stlač `2`.',
        'Voľba pamäte sa odomkne cez **Vypnúť pred úpravou**. Vyber **A2 + B2**. Zatvor diel krížikom alebo cez `Esc`.',
        'Zapni počítač znova. Na výzvu **Spusti záťaž** vyber **Záťaž** alebo stlač `T`. Keď sa zobrazí **Skúška úspešná**, vyber **Odovzdať zákazku**. Počítadlo ukáže **1/8**.',
      ],
    },
    {
      goal: 'Deliver your first order',
      steps: [
        'In the separate game **SWITCHBOARD 07**, choose **Orders → 01 After the move**. Choose **Power on** or press `P`. When the computer stops at DRAM, select **RAM** or press `2`.',
        'Choose **Power off to edit** to unlock the memory options. Fit **A2 + B2** and close the part with the cross or `Esc`.',
        'Switch the PC on again. At **Run load test**, choose **Load** or press `T`. At **Test passed**, select **Deliver order**. The counter shows **1/8**.',
      ],
    },
  ],
  crates: [
    {
      goal: 'Dostaň červenú debnu na trojuholník',
      steps: [
        'Vyber **Lanovky → Prvý zvon**. Ťukni na **Zvon I** alebo stlač `1`. Debna prejde po lane na druhý breh.',
        'Na obrazovke alebo klávesnici stlač štyrikrát `→`. Prejdeš cez lávku rovno pod debnu.',
        'Stlač raz `↑`. Debna skončí na trojuholníku v šiestom kroku vrátane zvonenia. Omyl vrátiš cez `Z`, radu zobrazíš cez `H`.',
      ],
    },
    {
      goal: 'Push the red crate onto the triangle',
      steps: [
        'Choose **Cableways → First call**. Tap **Bell I** or press `1`. The crate rides the cable to the far bank.',
        'Press `→` four times on screen or on the keyboard. You cross the bridge and stop just below the crate.',
        'Press `↑` once. The crate reaches the triangle in six moves, including the bell. Press `Z` to undo or `H` for a hint.',
      ],
    },
  ],
  flux: [
    {
      goal: 'Spoj štyri žetóny jediným ťahom',
      steps: [
        'Vyber **Taktika → 1**. Skontroluj, či sa zobrazila úloha **Vyhraj jedným ťahom**.',
        'V štvrtom stĺpci zľava sú nad sebou tri fialové žetóny. Ťukni naň alebo stlač `4`.',
        'Po hlásení **Správny ťah** stlač **Ďalšia úloha**. Keď sa zasekneš, tlačidlo **Nápoveda** zvýrazní správny stĺpec.',
      ],
    },
    {
      goal: 'Connect four counters in one move',
      steps: [
        'Choose **Tactics → 1**. Check that the task reads **Win in one**.',
        'Look for three purple counters stacked in the fourth column from the left. Tap that column or press `4`.',
        'At **Right move**, choose **Next puzzle**. If you get stuck, **Hint** marks the winning column.',
      ],
    },
  ],
};

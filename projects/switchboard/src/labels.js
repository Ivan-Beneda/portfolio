export const names = {
  eps: ['Napájanie CPU', 'CPU supply'],
  ram: ['Pamäť', 'Memory'],
  gpu: ['Grafická karta', 'Graphics card'],
  m2: ['Modul M.2', 'M.2 module'],
  sata: ['Disk 2,5″', '2.5″ drive'],
  cooler: ['Chladič CPU', 'CPU cooling'],
  air: ['Odťah', 'Exhaust'],
};
export const keys = ['EPS', 'RAM', 'GPU', 'M.2', 'SATA', 'FAN', 'AIR'];
export const orders = [
  [
    ['Po sťahovaní', 'After the move'],
    [
      '„Po prevoze svietia kontrolky, ale monitor je čierny. Včera sme vkladali druhý modul.“',
      '“After the move I get lights but no picture. We added a second memory stick yesterday.”',
    ],
    [
      'Západky držia oba moduly. Počítač vidí 32 GB a oba disky.',
      'Both latches hold. The system sees 32 GB and both drives.',
    ],
  ],
  [
    ['Stratený signál', 'No signal'],
    [
      '„Po výmene zdroja sa roztočia ventilátory, no obraz nenabehne. Zostalo mi pár káblov.“',
      '“I replaced the power unit. The fans spin but there is no image. A few leads are still loose.”',
    ],
    [
      'Napájanie CPU aj grafiky je späť. Kontrola POST už prejde cez VGA.',
      'CPU and graphics power restored. POST now clears VGA.',
    ],
  ],
  [
    ['Stratený klon', 'Missing clone'],
    [
      '„Systém sme klonovali na M.2 SATA. Potrebujeme aj archív na starom disku.“',
      '“The system was cloned to an M.2 SATA module. We still need the old archive drive.”',
    ],
    [
      'SATA modul funguje v slote A. Po preložení archívu na SATA 2 sú dostupné oba disky.',
      'The SATA module works in socket A. Port SATA 2 keeps the archive online.',
    ],
  ],
  [
    ['Zámena diskov', 'Drive mix-up'],
    [
      '„Po presune dát na modul M.2 sa systém nespustí. Originál ostal na 2,5-palcovom disku.“',
      '“After the data move to M.2 the machine no longer boots. The original system is on the 2.5-inch drive.”',
    ],
    [
      'Disk dostal oba káble a v poradí štartu je pred archívom.',
      'Both cables are connected. The system drive boots ahead of the archive.',
    ],
  ],
  [
    ['Tichá réžia', 'Quiet on set'],
    [
      '„Na pľaci počuť chladenie. Po čistení pribudlo aj varovanie pri štarte.“',
      '“We can hear the fans on the set. A warning also appeared after cleaning.”',
    ],
    [
      'Snímanie otáčok funguje. Tichý profil a správny odťah splnili oba limity.',
      'The speed signal is back. Quiet mode and exhaust meet both limits.',
    ],
  ],
  [
    ['Nočný export', 'Overnight render'],
    [
      '„Ráno má byť film hotový. Po servisnom zásahu chýba pamäť a export sa prerušuje.“',
      '“The film is due tomorrow. Memory is missing after service and the render stalls.”',
    ],
    [
      'Všetka pamäť je dostupná. Pri simulovanej záťaži ostala teplota pod limitom.',
      'All memory is available. The simulated render finished within its thermal budget.',
    ],
  ],
  [
    ['Návrat archívu', 'Archive rescue'],
    [
      '„Server po výmene grafiky neštartuje. Archív na M.2 SATA a systém na SATA musia bežať spolu.“',
      '“After the graphics upgrade our server will not start. The M.2 SATA archive and SATA system disk must coexist.”',
    ],
    [
      'Oba disky sú viditeľné a systém používa správny disk. Kontrola výkonu prešla.',
      'Both drives are visible and the system boots from the right one. The load test passed.',
    ],
  ],
  [
    ['Posledný spoj', 'Last train'],
    [
      '„Stroj z výstavy sme poskladali narýchlo. Dnes musí prejsť celou výstupnou skúškou.“',
      '“We reassembled the exhibition machine in a hurry. It has to clear every acceptance check today.”',
    ],
    [
      'Napájanie, pamäť, oba disky aj chladenie prešli záverečnou previerkou.',
      'Power, memory, both drives and cooling cleared the final check.',
    ],
  ],
];

export const info = {
  eps: [
    'Procesor má vlastný 8-pinový prívod EPS. Veľká vetva ATX zostáva na doske.',
    'The CPU uses its own 8-pin EPS lead. The large ATX bundle stays fixed.',
  ],
  ram: [
    'Pár po 16 GB patrí v tomto stroji do A2 a B2. Voľný modul zastaví POST.',
    'This rig uses a pair of 16 GB sticks in A2 and B2. A loose latch stops POST.',
  ],
  gpu: [
    'Karta XR vyžaduje samostatný kábel PCIe aj po osadení do slotu.',
    'The XR card still needs its own PCIe power lead when seated in the slot.',
  ],
  m2: [
    'Slot A podporuje SATA aj NVMe. Slot B iba NVMe. Modul SATA v A obsadí aj linku SATA 1.',
    'Socket A takes SATA or NVMe. B only takes NVMe. A SATA module in A takes over SATA 1.',
  ],
  sata: [
    'Disk potrebuje napájanie aj dáta. Port 1 zdieľa linku so SATA modulom v M.2 A.',
    'The drive needs power and data. Port 1 shares a lane with a SATA module in M.2 A.',
  ],
  cooler: [
    'Na AUX sa ventilátor točí. Firmvér tohto stroja číta otáčky iba z CPU_FAN.',
    'AUX can spin the fan. This firmware reads its speed only from CPU_FAN.',
  ],
  air: [
    'V tejto skúšobnej skrini ide teplý vzduch von cez zadnú mriežku.',
    'In this test enclosure, warm air should leave through the rear grille.',
  ],
};
export const failures = {
  eps: ['CPU / Bez odozvy', 'CPU / No response'],
  ram: ['DRAM / Chyba pamäte', 'DRAM / Training failed'],
  gpu: ['VGA / Bez obrazu', 'VGA / No signal'],
  m2: ['BOOT / Systém chýba', 'BOOT / System missing'],
  power: ['BOOT / Systém chýba', 'BOOT / System missing'],
  sata: ['BOOT / Systém chýba', 'BOOT / System missing'],
  share: ['BOOT / Systém chýba', 'BOOT / System missing'],
  boot: ['BOOT / Nesprávny disk', 'BOOT / Wrong drive'],
  fan: ['CPU_FAN / 0 RPM', 'CPU_FAN / 0 RPM'],
  single: ['Len 16 GB RAM', 'Only 16 GB RAM'],
  air: ['Slabý odťah', 'Exhaust restricted'],
  heat: ['Vysoká teplota', 'Temperature high'],
  noise: ['Vysoké otáčky', 'Fan too fast'],
};
export const hints = {
  eps: [
    'eps',
    'Pripoj vetvu EPS k procesoru. Hľadaj ju nad chladičom CPU.',
    'Connect the EPS lead above the CPU cooler.',
  ],
  ram: [
    'ram',
    'Zacvakni dvojicu do A2 + B2. Jeden modul na prevzatie nestačí.',
    'Latch the pair into A2 + B2. A single stick will not pass acceptance.',
  ],
  gpu: [
    'gpu',
    'Skontroluj napájanie PCIe na hornej hrane karty.',
    'Connect PCIe power at the top edge of the card.',
  ],
  m2: [
    'm2',
    'Tento modul M.2 používa SATA. Presuň ho do kombinovaného slotu A.',
    'This M.2 speaks SATA. Move it to the combined socket A.',
  ],
  power: [
    'sata',
    'Disk 2,5″ nemá napájanie. Pripoj vetvu DC.',
    'The 2.5″ drive lacks power. Connect its DC supply.',
  ],
  sata: [
    'sata',
    'Disk 2,5″ potrebuje aj dáta. Vyber port SATA 2.',
    'The 2.5″ drive also needs data. Select SATA 2.',
  ],
  share: [
    'sata',
    'SATA 1 obsadil modul v A. Prelož dáta 2,5″ disku na port 2.',
    'The module in A owns SATA 1. Move the 2.5″ data lead to port 2.',
  ],
  boot: [
    'bios',
    'V BIOSe vyber na štart disk označený SYS a ulož zmeny.',
    'In BIOS choose the drive marked SYS as the boot target and apply.',
  ],
  fan: [
    'cooler',
    'Prepoj kábel z AUX na CPU_FAN, aby firmvér čítal otáčky.',
    'Move the fan lead from AUX to CPU_FAN for speed feedback.',
  ],
  single: [
    'ram',
    'Jeden modul má 16 GB. Doplň jeho pár do A2 + B2.',
    'A single stick holds 16 GB. Fit the pair in A2 + B2.',
  ],
  air: ['air', 'Otoč zadný ventilátor na odťah von.', 'Turn the rear fan to exhaust.'],
  heat: ['bios', 'V BIOSe zvoľ výkonný profil ventilátora.', 'Choose the Boost fan profile in BIOS.'],
  noise: [
    'bios',
    'V BIOSe zvoľ tichý profil. Teplotu over ďalšou skúškou.',
    'Choose Quiet in BIOS. Check the temperature with another load test.',
  ],
};
export const postLines = [
  ['Napájanie procesora', 'Processor power'],
  ['Inicializácia pamäte', 'Memory training'],
  ['Výstup grafickej karty', 'Graphics output'],
  ['Snímač ventilátora', 'Fan speed signal'],
  ['Systémový disk', 'System volume'],
];
export const manual = [
  ['Servisný cyklus', 'Service cycle'],
  [
    'Zapni PC. POST je krátka kontrola pred spustením systému. Zastaví sa pri prvej chybe. Po oprave môže vyjsť najavo ďalšia.',
    'Start the PC. POST checks the machine before the system loads. It stops at the first fault. Another may appear after the repair.',
  ],
  [
    'Pred výmenou vypni virtuálny PC. Vyber diel priamo na modeli alebo klávesom 1 až 7. Živé svetlá ukazujú priebeh. Text na meradle znamená to isté.',
    'Power off the virtual PC before fitting parts. Select a part on the model or press 1 to 7. The lamps follow POST. The meter reports the same results.',
  ],
  [
    'Po kontrole grafiky môžeš v BIOSe zmeniť štart a profil chladenia. V našom modeli je SYS systém, DATA archív. Zmeny spustia novú kontrolu.',
    'After graphics checks, BIOS lets you change boot priority and cooling. SYS is the system, DATA is the archive. Saving restarts the checks.',
  ],
  [
    'Na odovzdanie musí skúška potvrdiť 32 GB pamäte, oba disky aj limity z lístka. Začni so 100 bodmi. Každá nová rada stojí 4 body, každá zmena nad minimum 3 body. Čas nehrá rolu.',
    'Delivery requires a load test with 32 GB of memory, both drives and the ticket limits. Start with 100 points. Each distinct hint costs 4 and each extra change costs 3. Take your time.',
  ],
  ['Mapa dosky SB–07', 'SB–07 board map'],
  [
    'M.2 označuje tvar modulu. V tomto modeli slot A prijme SATA alebo NVMe, slot B iba NVMe. Modul SATA v A zablokuje SATA 1. Port 2 ostane voľný.',
    'M.2 describes the form factor. On this rig socket A accepts SATA or NVMe and B only NVMe. A SATA module in A disables SATA 1. Port 2 remains free.',
  ],
  [
    'Pravidlá, teploty, diódy aj zapojenie sú vymyslené pre túto hru. Hra nemení zariadenie a neslúži na skutočné opravy.',
    'Rules, temperatures, lamps and wiring are fictional. The game cannot change your computer and is not a real repair guide.',
  ],
];

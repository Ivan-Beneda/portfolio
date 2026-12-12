// First-party builds with independent source repositories.
const entries = [
  [
    'harbor-shift',
    'Harbor Shift',
    1,
    ['Unreal Engine 5', 'C++'],
    0,
    '226.6 MB',
    'tideglass',
    [
      'Presúvaj kontajnery na správne móla. Posledné miesto musí ostať prázdne.',
      'Move containers to matching bays and leave the last bay empty.',
    ],
    [
      'Každý presun žeriava sa dá obrátiť. Preto môžem začať v cieľovom stave a prejsť všetky rozloženia smerom späť. Z rovnakého výpočtu pochádza nápoveda aj najnižší možný počet ťahov. Prístav vzniká priamo v C++ z jednoduchých 3D tvarov.',
      'Every lift is reversible, so I can work backwards from the goal. The same breadth-first search gives a hint and the minimum number of moves for each layout. C++ builds the entire dock from simple 3D shapes.',
    ],
    [
      'V hre vyber dva stohy myšou alebo číslami 1 až 5. H navrhne ťah, Enter ho vykoná.',
      'Choose two stacks with the mouse or keys 1–5. H suggests an optimal lift and Enter confirms it.',
    ],
    [
      'Záznam z hry vo Windows. Všetkých 12 úrovní aj klávesové ovládanie prešli kontrolou v UE 5.8.4 a 5.9.0.',
      'Recorded on Windows. The 12 levels and keyboard checks passed in both UE 5.8.4 and 5.9.0.',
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
      'Kliknutím otočíš ostrov. H zvýrazní ďalší ťah, Z ho vráti.',
      'Click to rotate a tile. H highlights a move and Z undoes one.',
    ],
    [
      'Hra si ukladá najlepší počet ťahov iba na tomto zariadení. Webová verzia má približne 10 MB.',
      'Best move counts stay on this device. The web player loads about 10 MB.',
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
      'Pri rýchlom lete môže vetroň za jednu snímku prekročiť rovinu brány. Z dvoch polôh preto počítam presný priesečník. Záznam letu obsahuje vstupy hráča. Server z nich samostatne vypočíta výsledok.',
      'The glider can cross a gate between frames. I interpolate between consecutive positions to find the crossing point. A flight recording contains player inputs, which the server replays to calculate the result.',
    ],
    [
      'Šípky alebo WASD ovládajú vetroň. Najprv si môžeš pustiť ukážkový let.',
      'Use arrows or WASD to steer. Choose Pilot demo to watch a complete flight.',
    ],
    [
      'Server overuje ukončený let bez ukladania záznamu.',
      'Completed flights are verified without storing the recording.',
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
      'Šípkami sa presuň na spínač, stlač E a potom preskoč medzeru.',
      'Move to a switch with the arrow keys, press E, then jump across the gap.',
    ],
    [
      'Server overí priebeh bez ukladania záznamu.',
      'The server validates the run without storing the recording.',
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
      'Drž W alebo šípku hore. A a D zatáčajú, S brzdí. Na mobile použi tlačidlá pod traťou.',
      'Hold W or the up arrow. Use A and D to steer and S to brake. On mobile, use the buttons below the track.',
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
    '46.7 MB',
    'pixels',
    [
      'Zbaľ obrázky do jednej textúry pre hru. Z PNG a súradníc ich vieš aj spätne vybrať.',
      'Pack a game texture and recover its individual sprites from the PNG and frame data.',
    ],
    [
      'Pri zmenšovaní textúry dokáže do obrázka presiaknuť farba jeho suseda. Atlas Forge nechá medzi výrezmi medzeru a môže ju vyplniť krajnými pixelmi. Na sade 24 ikon som porovnal osem rozložení. Verzia v C# a prehliadač vytvorili zhodné súradnice aj pixely.',
      'At a smaller scale a texture can pick up colour from the sprite next door. Atlas Forge reserves a border and can extend edge pixels into it. On a set of 24 icons, eight layouts produced identical coordinates and pixels in the C# and browser builds.',
    ],
    [
      'Klikni na obrázok v textúre. Zmeň okraj a stiahni si PNG aj JSON.',
      'Select a sprite on the sheet. Adjust the padding and save both PNG and JSON.',
    ],
    [
      'Obrázky sa spracúvajú lokálne. Program pre Windows má aj príkazový riadok.',
      'Images are processed locally. The Windows build also supports command-line packing.',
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
        video: id === 'harbor-shift' ? '/harbor-shift.mp4' : '',
        desc: t(...summary),
        detail: t(...detail),
        guide: t(...guide),
        note: t(...note),
      };
    },
  );
}

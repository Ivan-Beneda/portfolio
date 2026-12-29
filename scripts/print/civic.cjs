// Public reading copies for the city and university selections.
const cc = 'https://creativecommons.org/licenses/by/4.0/';
const osm = 'https://www.openstreetmap.org/copyright';
const db = 'https://opendatacommons.org/licenses/odbl/1-0/';
const city = 'https://opendata.trnava.sk/sk/dataset/';
const endYear =
  'https://www.trnava.sk/content/files/transparentnost/zaverecnyucet2025_hodnotiaca%20sprava2025.pdf#page=35';
const trnava = 'https://www.trnava.sk/stranka/minitrnava';
const date = '12. 12. 2026';
function plate({ anchor, git, view }, key, label, n = '') {
  return `<div class="nameplate">
  <span>Ivan Beneda · ${anchor(view(key), label)}</span>
  ${anchor(git, 'github.com/Ivan-Beneda')}
  <b>${n || '12 / 2026'}</b>
 </div>`;
}
function mapNote({ anchor }) {
  return `${anchor(osm, '© OpenStreetMap contributors')} · ${anchor(db, 'ODbL 1.0')}`;
}
async function Trnava(ctx) {
  const { t, base, view, detail, picture, list, play, repo, lang, code, anchor } = ctx;
  const title = t('Trnava v troch aplikáciách', 'Trnava in three apps');
  const c = t('Kód', 'Code');
  const op = t('Dáta mesta', 'City data');
  const book = 'minitrnava-lab';
  const map = 'mestsky-servis';
  const accounts = 'rozpocet-trnavy';
  return {
    label: title,
    pages: [
      `<article class="city">
  <div data-flow>
   ${plate(ctx, 'trnava', t('Výber projektov', 'Selected projects'))}
   <header class="intro">
    <div><h1>${title}</h1>
     <p>${t(
       'Koľko trniek ostane Líške po obede? Kam s papierom, keď je nádoba plná? A prečo sa v dvoch zdrojoch líši suma výdavkov?',
       'How many tokens will Fox have after lunch? Where can a resident take paper if a bin is full? Why do two city spending figures differ?',
     )}</p></div>
    ${code(view('trnava'), t('Otvoriť výber', 'Open selection'))}
   </header>
   <section class="town">
    ${await picture(book, 'cover', 1200)}
    <div>
     <div class="kicker">${t('Detské mesto · Simulácia', 'Children’s town · Simulation')}</div>
     <h2>Trnky · miniTrnava</h2>
     <p>${t(
       'Rodič vyberie vzor preukazu poistenca. Dieťa vstúpi cez jednorazový QR kód. Líška si v záhrade zarobí 30 trniek. Keď si objedná polievku za 12, ostane jej 18.',
       'A parent chooses a sample insurance card. A child joins with a single-use QR code. Fox earns 30 tokens at the garden and spends 12 on soup, leaving 18.',
     )}</p>
     ${list([
       [t('Prihláška', 'Sample form'), play(book, '&tab=home')],
       [t('Film · 60 s', '60 s film'), base + 'Trnky.mp4'],
       [t('Karty', 'Cards'), base + 'Trnky-karty-' + lang + '.pdf'],
       [c, repo(book)],
     ])}
    </div>
   </section>
   <aside class="ticket">
    <b>${t('Štyri pečiatky', 'Four stamps')}</b>
    <p>${t(
      'Za rezerváciu jedla ešte pečiatku nedostaneš. Vyzdvihni si obed, potom hlasuj na radnici a stiahni si pohľadnicu.',
      'A lunch reservation alone earns no stamp. Collect the soup, vote at the town hall and download the souvenir postcard.',
    )}</p>
   </aside>
   <section class="municipal">
    <div>
     <div class="kicker">${t('123 miest · 490 nádob', '123 sites · 490 bins')}</div>
     <h2>Mestský servis</h2>
     <p>${t(
       'V okruhu 250 metrov od Hospodárskej 30 ukazuje mapa dve ďalšie nádoby na papier s naplnením pod 80 %. Dispečer môže skontrolovať podobný podnet, naplánovať výjazd a odovzdať otvorené prípady ďalšej zmene.',
       'Within 250 metres of Hospodárska 30, the snapshot shows two more paper bins below 80% capacity. Dispatch can check a similar report, schedule a visit and hand open cases to the next shift.',
     )}</p>
     ${list([
       [t('Mapa a dispečing', 'Map and dispatch'), detail(map)],
       [op, city + 'kontajnerove-hniezda'],
       [c, repo(map)],
     ])}
    </div>
    ${await picture(map, 'paper', 870)}
   </section>
   <section class="municipal audit">
    <div>
     <div class="kicker">${t('Bežné výdavky mesta · 2025', 'Operating expenditure · 2025')}</div>
     <h2>${t('Rozpočet Trnavy', 'Trnava city budget')}</h2>
     <p>${t(
       'V záverečnom účte sú bežné výdavky samotného mesta o 48 467,07 € vyššie ako v exporte. Príčina rozdielu zostáva otvorená. Obe sumy sa dajú porovnať s pôvodnými zdrojmi.',
       'The city’s own operating expenditure is €48,467.07 higher in the annual accounts than in the data export. The reason is unknown. Both amounts link to the original sources.',
     )}</p>
     ${list([
       [t('Porovnať výdavky', 'Compare spending'), detail(accounts)],
       [
         t('Doprava', 'Transport'),
         play(accounts, '&view=changes&year=2025&group=programme&focus=transport'),
       ],
       [c, repo(accounts)],
     ])}
    </div>
    <div class="ledger">
     ${anchor(city + 'programovy-rozpocet', t('Dátový export', 'Data export'))}
     <strong>${t('51 791 475,00 €', '€51,791,475.00')}</strong>
     ${anchor(endYear, t('Záverečný účet · s. 35', 'Annual accounts · p. 35'))}
     <strong>${t('51 839 942,07 €', '€51,839,942.07')}</strong>
    </div>
   </section>
  </div>
  <footer>
    <p>${t(
      'Nezávislé portfólio s podporou AI. Rodiny, doklady a podnety sú vymyslené. QR vstup a jedáleň sú návrhy pre simuláciu. Údaje z ukážok mestu neodchádzajú.',
      'Independent portfolio made with AI assistance. All families, IDs and cases are fictional. QR entry and meal service are proposals for the simulation. Nothing is sent to the city.',
    )}
    <br>${t('Upravené údaje mesta Trnava k', 'Adapted Trnava city data as of')} ${date} · ${anchor(cc, 'CC BY 4.0')}<br>${mapNote(ctx)}</p>
    <div>${anchor(trnava, t('Podujatie mesta', 'City event'))}<br>${anchor(detail(book), t('Herná ukážka', 'Simulation'))}<br>${anchor(base + t('', '?lang=en'), t('Portfólio', 'Portfolio'))}</div>
  </footer>
 </article>`,
    ],
  };
}

async function Slovensko(ctx) {
  const { t, base, view, detail, picture, list, play, repo, lang, code, anchor, esc } = ctx;
  const title = t('Slovensko v dátach', 'Slovakia in data');
  const geo = 'https://www.skgeodesy.sk/';
  const fpv = 'https://fpv.ucm.sk/files/sk/';
  const legend = fpv + 'oznamy/legenda_k_rozvrhom.pdf';
  const academic = fpv + 'studuj-fpv/dolezite-terminy/fpv_harmonogram_studia_2026_2027.pdf';
  const pop = 'https://statdata.statistics.sk/public/api/dc/opendata/cube/dataset/om7101rr';
  const dpb = 'https://www.arcgis.com/home/item.html?id=aba12fd2cbac4843bc7406151bc66106';
  const transport = 'https://www.idsbk.sk/system/open-data/';
  const atlas = 'atlas-obci',
    hill = 'kota-terrain',
    bus = 'prestup-bk',
    money = 'rozpocet-trnavy';
  const nitra = play(atlas, '&id=SK0233500011&view=compare&compare=SK0233500011,SK0233');
  const delay = play(bus, '&view=delay');
  const method = t('Metodika', 'Method');
  const choices = [
    [
      atlas,
      'cover',
      'Atlas obcí',
      t('Mesto a okres', 'City and district'),
      t(
        'Od roku 2015 do roku 2025 klesol počet obyvateľov Nitry o 2 369. V celom okrese vrátane mesta pribudlo 3 839 ľudí. Z týchto súčtov sa nedá zistiť, kto sa kam presťahoval.',
        'Between 2015 and 2025 the city of Nitra lost 2,369 residents. The whole district, which includes the city, gained 3,839. Those totals cannot tell us where anyone moved.',
      ),
      [
        [t('Porovnať Nitru', 'Compare Nitra'), nitra],
        ['ŠÚ SR', pop],
        ['GKÚ Bratislava', geo + 'geoportal/zbgis/na-stiahnutie/'],
        [method, repo(atlas, 'docs/METHOD.md')],
      ],
    ],
    [
      hill,
      'tile',
      'Kóta',
      t('Výškový model', 'Terrain model'),
      t(
        'Vyber výrez pri Popradskom plese. Porovnaj reliéf so sklonom svahu. Export pre Unity obsahuje 513 × 513 výšok. Pri kontrole importu rozhoduje aj to, či sa susedné okraje stretnú.',
        'Pick a tile near Popradské pleso and compare the terrain with its slope. The Unity export contains 513 × 513 heights. Check whether two independently imported tiles meet along their entire edge.',
      ),
      [
        [t('Otvoriť výrez', 'Explore'), play(hill)],
        [t('Kontrola importu', 'Import tests'), repo(hill, 'docs/ENGINES.md')],
        ['DMR 5.0 © ÚGKK SR', geo + 'geoportal/zbgis/lls/poskytovanie/'],
        [
          t('Názvy © GKÚ Bratislava', 'Names © GKÚ Bratislava'),
          geo + 'geoportal-en/inspire/download-services/',
        ],
      ],
    ],
    [
      bus,
      'delay',
      'Prestup BK',
      t('Patrónka · 4. 1. 2027', 'Patrónka · 4 Jan 2027'),
      t(
        'Po odpočítaní troch minút ostáva na prestup zo spoja 250 na 37 ešte 45 sekúnd. Skús meškanie 46 sekúnd. Model už navrhne ďalší spoj a príchod o desať minút neskôr. Skutočná chôdza môže trvať dlhšie.',
        'A three-minute buffer leaves 45 seconds to change from bus 250 to bus 37. Delay the first bus by 46 seconds. The model now picks a later connection and arrives ten minutes later. Walking could take longer.',
      ),
      [
        [t('Zmeniť čas', 'Change delay'), delay],
        ['IDS BK', transport],
        ['Dopravný podnik Bratislava, a. s.', dpb],
      ],
    ],
    [
      money,
      'cover',
      t('Rozpočet Trnavy', 'Trnava budget'),
      t('Doprava · 2025', 'Transport · 2025'),
      t(
        'Osem skupín zo 174 riadkov vysvetľuje rozdiel oproti upravenému rozpočtu dopravy. Pri bežných výdavkoch samotného mesta zostáva medzi exportom a účtom nevysvetlený rozdiel 48 467,07 €.',
        'Eight groups drawn from 174 entries explain the variance against the revised transport budget. For the city’s own operating expenditure, the €48,467.07 gap between the export and the accounts remains unexplained.',
      ),
      [
        [
          t('Rozklad zmien', 'Changes'),
          play(money, '&view=changes&year=2025&group=programme&focus=transport'),
        ],
        [t('Mesto Trnava', 'City of Trnava'), city + 'programovy-rozpocet'],
        [t('Záverečný účet · s. 35', 'Accounts · p. 35'), endYear],
      ],
    ],
  ];
  const geoRows = [];
  for (const [id, key, name, tag, body, items] of choices) {
    geoRows.push(`<section class="region">
    ${await picture(id, key, 720)}
    <div><div class="subhead"><h2>${esc(name)}</h2><div class="kicker">${esc(tag)}</div></div>
     <p>${esc(body)}</p>${list(items)}</div>
   </section>`);
  }
  const skPage = `<article class="regions">
  <div data-flow>
   ${plate(ctx, 'slovensko', t('Otvorené dáta', 'Open data'), '01 / 02')}
   <header class="intro">
    <div><h1>${title}</h1>
     <p>${t(
       'Nitra stratila obyvateľov, okres ich získal. Vyber v mape obe územia a sleduj, ako sa mení výsledok s hranicou výberu.',
       'Nitra’s population fell while its district grew. Select both areas on the map to see how drawing a different boundary changes the answer.',
     )}</p></div>
    ${code(view('slovensko'), t('Otvoriť mapy', 'Explore the maps'))}
   </header>
   ${geoRows.join('')}
  </div>
  <footer>
    <p>${t(
      'Nezávislé ukážky s podporou AI. Mapy a výpočty upravujú uvedené zdroje. Údaje atlasu a rozpočtu z 12. 12. 2026. Snímka poriadku z 28. 12. 2026 používa modelové meškanie. Výškový model neslúži na navigáciu.',
      'Independent projects made with AI assistance. Maps and calculations adapt the sources above. Atlas and budget data from 12 Dec 2026. Timetable captured 28 Dec 2026 with simulated delay. Terrain is unsuitable for navigation.',
    )}</p>
    <div>${anchor(cc, 'CC BY 4.0')}<br>${anchor(base + 'Ivan-Beneda-Trnava-' + lang + '.pdf', t('Trnava · PDF', 'Trnava · PDF'))}<br>${anchor(view('slovensko'), t('Portfólio', 'Portfolio'))}</div>
  </footer>
 </article>`;
  const main = 'semester-fpv',
    map = 'kompas-ucm',
    study = 'kolobeh';
  const room = (id) => play(map, '#room=' + id);
  const campus = `<article class="campus">
  <div data-flow>
   ${plate(ctx, 'ucm', t('Trnava · UCM a FPV', 'Trnava · UCM and FPV'), '02 / 02')}
   <header class="intro">
    <div><h1>${t('Stihnem ďalšiu hodinu?', 'Can I make the next class?')}</h1>
     <p>${t(
       'Do začiatku prednášky zostáva štvrťhodina. Odchod z učebne SMS35 a príchod do JC11 si môžeš vyskúšať na modelovom rozvrhu.',
       'Fifteen minutes between classes. Try the walk from SMS35 to JC11 in a sample timetable for Applied Computer Science.',
     )}</p></div>
    ${code(view('ucm'), t('Ukážky pre UCM', 'Campus demos'))}
   </header>
   <section class="week">
    ${await picture(main, 'transfers', 1060)}
    <div>
     <div class="kicker">${t('Štyri študijné plány', 'Four study plans')} · 2026/27</div>
     <h2>Semester FPV</h2>
     <p>${t(
       'Pri tempe 4,8 km/h a rezerve päť minút potrebuješ na presun 17 minút. V nepárnom týždni posuň začiatok prednášky na 10.02. Čas už sedí. Vlastný rozvrh sa nezmení.',
       'At 4.8 km/h with a five-minute buffer you need 17 minutes. In the odd week, move the lecture to 10:02. It now fits. The change leaves your own timetable untouched.',
     )}</p>
     ${list([
       [t('Presuny', 'Transfers'), play(main, '&view=transfers')],
       [t('Plánovač', 'Planner'), play(main)],
       [method, repo(main, 'docs/metodika.md')],
       ['API', repo(main, 'docs/api.md')],
       [t('Harmonogram FPV', 'FPV academic calendar'), academic],
     ])}
    </div>
   </section>
   <section class="walk">
    <div>
     <h2>Kompas UCM</h2>
     <p>${t(
       'Trasa z Námestia J. Herdu k budove V Jame meria 913 metrov. Po desiatich minútach chôdze ostáva podľa výpočtu ešte 113 metrov. Mapa vedie k budove. Z rozvrhu si pri otvorení konkrétnej učebne preberie iba jej kód.',
       'The route from Námestie J. Herdu to V Jame is 913 metres long. After ten minutes of walking, the estimate still shows 113 metres to go. The route ends at the building. A room link from the planner carries just the room code.',
     )}</p>
     ${list([
       [t('Mapa', 'Map'), detail(map)],
       [t('Legenda FPV', 'Room key'), legend],
       [t('Výpočet trás', 'Routing'), repo(map, 'docs/metodika.md')],
     ])}
    </div>
    ${await picture(map, 'break', 850)}
   </section>
   <div class="directions">
    <div>${anchor(room('SMS35'), 'SMS35')}<p>${t('Trnava · hlavná budova. Seminárna miestnosť S 3.5 je na treťom poschodí.', 'Trnava · main building. Seminar room S 3.5 is on the third floor.')}</p></div>
    <div>${anchor(room('SM%C5%A021'), 'SMŠ21')}<p>${t('Špačince · hľadaj zastávku Špačince, ZŠ. Špačinská je ešte v Trnave.', 'Špačince · look for the stop Špačince, ZŠ. Špačinská is still in Trnava.')}</p></div>
   </div>
   <section class="study">
    <h3>${t('Jedna kalkulačka pre šesť ľudí', 'One calculator for six students')}</h3>
    <p>${t(
      'V Kolobehu potrebujú A aj B pondelok. Povoľ pre B aj nedeľu a sleduj, či si ostatní môžu ponechať termíny. Potvrdený týždeň vytlač alebo ulož do kalendára.',
      'In Kolobeh, A and B both want Monday. Let B use Sunday and see who gets to keep their slot. Print the agreed week or export it to a calendar.',
    )}</p>
    ${list([
      ['Kolobeh', detail(study)],
      [t('Ukážka · 36 s', '36 s film'), ctx.watch(study)],
      [t('Pravidlá', 'Scheduling rules'), repo('portfolio', 'docs/KOLOBEH.md')],
      [t('Výdajňa techniky', 'Equipment desk'), detail('vydajna')],
    ])}
   </section>
  </div>
  <footer>
    <p>${t(
      'Nezávislé ukážky s podporou AI. UCM ani FPV ich neprevádzkujú. Učebňu si over v AIS2. Trasy neprešli kontrolou v teréne. Obídenie známych schodov nezaručuje bezbariérový prístup.',
      'Independent demos made with AI assistance. UCM and FPV do not operate them. Confirm your room in AIS2. Routes have no field verification. Avoiding known steps cannot guarantee accessibility.',
    )}
     <br>${mapNote(ctx)}</p>
    <div>${anchor(detail(main), 'Semester FPV')}<br>${anchor(view('ucm'), t('Výber pre UCM', 'Campus selection'))}<br>${anchor(base + t('', '?lang=en'), t('Portfólio', 'Portfolio'))}</div>
  </footer>
 </article>`;
  return {
    label: title + t(' a štúdium na UCM', ' and student life at UCM'),
    pages: [skPage, campus],
  };
}
module.exports = { Trnava, Slovensko };

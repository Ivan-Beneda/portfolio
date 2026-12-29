import { galleryId } from './screens.js';

// The same paths drive server-rendered metadata and the offline artwork build.
export const previewViews = [
  '',
  'all',
  'apps',
  'games',
  'web',
  'windows',
  'trnava',
  'slovensko',
  'gamedev',
  'ucm',
];

export function previewFile(project, section, en) {
  const language = en ? 'en' : 'sk';
  if (!project) {
    const view = previewViews.includes(section) && section ? section : 'home';
    return 'view-' + view + '-' + language + '.jpg';
  }
  // Preserve every original Slovak URL. Mark English cards only when the
  // project has a native English capture or a translated name.
  if (project.id === 'cabin') return project.id + '-' + language + '.jpg';
  return galleryId(project.id, en, 'cover') + '.jpg';
}

// Describe the artwork as well as the heading. The images use the same
// framing in both languages. Alternative text follows the reader.
const collections = {
  '': [
    'Červená električka na viadukte pod horskou hvezdárňou.',
    'A red tram on the viaduct below a mountain observatory.',
  ],
  all: [
    'Horská električka, robot Pip a kreslený plán detského mesta.',
    'A mountain tram, Pip the robot and an illustrated map of a children’s town.',
  ],
  apps: [
    'Reliéf Tatier a výškový profil trasy v aplikácii Kóta.',
    'A relief map of the Tatras and an elevation profile in Kóta.',
  ],
  games: [
    'Robot Pip, električka v snehu a postava z Bellwoodu.',
    'Pip the robot, a tram in the snow and a character from Bellwood.',
  ],
  web: [
    'Slnečný ateliér a rezervačný kalendár Dvornej.',
    'A sunlit studio and the Dvorná booking calendar.',
  ],
  windows: [
    'Prístavný žeriav, robot Pip a ostrov s otočnými kanálmi.',
    'A dock crane, Pip the robot and an island with rotating canals.',
  ],
  trnava: [
    'Ilustrovaná mapa prevádzok v detskom meste Trnky.',
    'An illustrated map of activity stations in the Trnky children’s town.',
  ],
  slovensko: [
    'Mapa zmeny počtu obyvateľov v Atlase obcí.',
    'A map of population change in Atlas obcí.',
  ],
  gamedev: [
    'Postava z Numerionu, robot Pip z Copperwake a električka zo Snowline 47.',
    'A character from Numerion, Pip the robot from Copperwake and the Snowline 47 tram.',
  ],
  ucm: [
    'Kompas UCM zobrazuje pešiu cestu k učebni na mape Trnavy.',
    'Kompas UCM shows a walking route to a classroom on a map of Trnava.',
  ],
};

const covers = {
  kolobeh: [
    'Rozpis kalkulačky má päť zo šiestich termínov. B čaká na pondelok, ktorý už má potvrdený A.',
    'Five of six borrowers have dates for the calculator. B is waiting for Monday, already promised to A.',
  ],
  vydajna: [
    'Pri terénnej reportáži sú vydané štyri kusy. Pult ukazuje ďalšie rezervácie tej istej techniky.',
    'Four items are out for field reporting. The counter lists later bookings for the same equipment.',
  ],
  medznik: [
    'Teodolit na západnom brehu plesa mieri na oranžový terč pod horským hrebeňom.',
    'A theodolite on the western shore points across the lake at an orange survey signal below a mountain ridge.',
  ],
  protisvit: [
    'Záblesk projektora zasahuje svetlé jadro stroja pred špirálovou plastikou v zimnej záhrade.',
    'The projector strikes the bright core of a machine in front of a spiral sculpture in the winter garden.',
  ],
  sachta: [
    'Omráčený strážca v zatopenej štôlni. Ku kabíne zostáva 38 metrov.',
    'A stunned sentry in a flooded mine passage. The cabin is 38 metres away.',
  ],
  vetrisko: [
    'Ada láme lúč do ľavého skla. Červené hroty ukazujú, kde ju zasiahne vlna, ak neuskočí.',
    'Ada bends the beam towards the left pane. Red spikes show where the wave will hit unless she dodges.',
  ],
  priehrada: [
    'Hliadka mieri puškou s navijakom na bubon žeriava nad lodným výťahom.',
    'The patrol aims the winch rifle at the crane drum above the boat lift.',
  ],
  meshledger: [
    'Rovnaké rozmery, dve rôzne hustoty siete vozidla Rook 06.',
    'The same Rook 06 dimensions at two mesh densities.',
  ],
  'harbor-shift': [
    'Žltý žeriav nad remorkérom a radmi kontajnerov.',
    'A yellow crane above a tugboat and rows of containers.',
  ],
  tideglass: [
    'Dvojičky v Prílive s prepojenými kanálmi medzi dvoma majákmi.',
    'Twins in High tide with paired canals between two lighthouses.',
  ],
  skyweave: [
    'Druhá brána Tichej zátoky nad železničným mostom.',
    'Above the viaduct at the second gate of Stillwater Bay.',
  ],
  'montio-workflow': [
    'Na doklade D-2611 je MX-1011 a odmena 145 €. Prepis má iný kód aj sumu.',
    'Receipt D-2611 shows MX-1011 and €145. The draft has a different device ID and reward.',
  ],
  rezia: [
    'Režijný pult počas privítania, odpočet a pripravenosť tímu na ďalší vstup.',
    'The live desk during the welcome, with the countdown and team readiness for the next cue.',
  ],
  vyjazd: [
    'Dve trasy posádky Elektro. Pri limite 60 minút navyše sa zásah V–242 do druhého plánu nezmestí.',
    'Two routes for Electrical. V–242 falls outside the second plan’s 60-minute driving allowance.',
  ],
  dielna: [
    'Dubová knižnica po zľave 580,92 €. Práca zaberie 10,5 hodiny.',
    'Oak bookcase at €580.92 after discount, with 10.5 hours of labour.',
  ],
  'echo-crossing': [
    'Štyri ozveny držia bránu otvorenú. Hana sa ešte vracia po hviezdu nad prístavom.',
    'Four echoes keep the gate open while Hana doubles back for the star above the harbour.',
  ],
  'amber-circuit': [
    'Pohľad z kokpitu A79 na trať v prístave Runa Quay pri západe slnka.',
    'Sunset at the Runa Quay circuit seen from the A79 cockpit.',
  ],
  'atlas-forge': [
    'Rivet zvára. Všetky štyri animácie v knižnici napravo využívajú tú istú sadu 24 obrázkov.',
    'Rivet is welding. All four clips in the library share a single sheet of 24 sprites.',
  ],
  dvorna: [
    'V slnečnom ateliéri je vybraný termín od 10.00 do 18.00 za 184 €.',
    'A sunlit studio with the eight-hour slot from 10:00 to 18:00 selected for €184.',
  ],
  'island-lab': [
    'Sieť potokov v Dlhej doline na modeli ostrova č. 1972.',
    'Stream guides on the Long Valley terrain, seed 1972.',
  ],
  meadowline: [
    'Osobné vlaky v Jarnom sade už odviezli štyroch cestujúcich.',
    'Passenger trains in Spring Orchard have taken four people to their destinations.',
  ],
  pathsmith: ['Cez močiar alebo po ceste okolo neho?', 'Cross the marsh or walk around it?'],
  'ink-trail': [
    'Prvá voľba pri vysielači v príbehu Jedenásť minút.',
    'The first choice at the transmitter in Eleven Minutes.',
  ],
  'orbit-workshop': [
    'Prestup pri hviezde. V okamihu odletu má cieľ náskok 54,64° a loď ho dobehne pri druhom impulze.',
    'Orbital transfer around a star. A 54.64° lead at launch brings the craft to its target at the second burn.',
  ],
  'economy-lab': [
    'Šesť stropov nákupov v Bani. Pri cieli 80 % do 60. kola stačí povoliť jedno vylepšenie za 82 mincí.',
    'Six caps in Quarry. To finish with 80% of players by round 60, one 82-coin upgrade is enough.',
  ],
  'minitrnava-lab': [
    'Na mape sú voľné pracovné miesta, radnica aj stánok s jedlom pri potoku.',
    'The map shows vacancies, the town hall and a food cart by the stream.',
  ],
  'mestsky-servis': [
    'Mapa 123 zberných miest v Trnave so snímkou údajov mesta z 12. decembra 2026.',
    'A map of 123 collection points in Trnava, using a municipal snapshot from 12 December 2026.',
  ],
  'rozpocet-trnavy': [
    'Doprava v roku 2025. Osem skupín zo 174 zdrojových riadkov vysvetľuje rozdiel oproti upravenému rozpočtu.',
    'Transport in 2025. Eight groups from 174 source entries account for the difference against the revised budget.',
  ],
  kurzovna: [
    'Porovnanie BTC a ETH začína na prvej spoločnej záverečnej cene s indexom 100.',
    'BTC and ETH start at 100 on their first shared close in the selected window.',
  ],
  'atlas-obci': [
    'Zmena počtu obyvateľov v 2 927 územiach za roky 2015 až 2025. Nitra má o 2 369 obyvateľov menej.',
    'Population change in 2,927 areas from 2015 to 2025. Nitra has 2,369 fewer residents.',
  ],
  'semester-fpv': [
    'Výber predmetov v treťom ročníku a súčet plánovaných kreditov.',
    'Third-year course selection and planned credit totals.',
  ],
  'kompas-ucm': [
    'Kód SMS35 určí hlavnú budovu UCM. Zo stanice tam model odhaduje 24 minút chôdze.',
    'SMS35 identifies the main UCM building. The model estimates a 24-minute walk from the station.',
  ],
  'solstice-drift': [
    'Prvý odraz pri sprievode lode Meridian cez Koralovú úžinu.',
    'The first chance to reflect a lance while escorting Meridian through Coral Narrows.',
  ],
  bellwood: [
    'Mila a biely jeleň v jesennej Javorine.',
    'Mila and a white stag in the autumn woods of Maplewood.',
  ],
  'prestup-bk': [
    'Stupava – Most SNP podľa poriadku na 4. januára 2027. Po trojminútovej rezerve ostáva na Patrónke 45 sekúnd.',
    'Stupava to Most SNP on 4 January 2027. A three-minute buffer at Patrónka leaves 45 seconds.',
  ],
  'kota-terrain': [
    'Najvyššia vzorka modelu pri Gerlachovskom štíte. Výrez má 253 × 253 vrcholov.',
    'Highest model sample near Gerlachovský štít on a 253 × 253 vertex tile.',
  ],
  'snowline-47': [
    'Červená električka prechádza zasneženým horským lesom.',
    'A red tram crossing a snowy mountain forest.',
  ],
  copperwake: [
    'Robot Pip s roztiahnutými krídlami letí cez zlatý kruh.',
    'Pip the robot flies through a golden ring with wings extended.',
  ],
  ember: [
    'Nočná hliadka štartuje pod vyhliadkovou vežou v červenom svetle západu.',
    'The evening patrol starts below a lookout tower at sunset.',
  ],
  numerion: [
    'Numerion. Námestie akadémie s mapou ostrovov a prvou úlohou.',
    'Numerion. The academy square with an island map and the first objective.',
  ],
  luna: [
    'Pristávací modul nad nočným údolím s plošinou.',
    'A lander high above a valley and its landing pad at night.',
  ],
  clockwork: ['Otvorená počítačová skriňa na pracovnom stole.', 'An open PC case on a workbench.'],
  frame: [
    'Prvý z troch výkyvov v átriu. V kroku 248 trvala snímka so záznamom 188,20 ms, bez neho 9,23 ms.',
    'The first of three spikes in the atrium. Step 248 took 188.20 ms with a screenshot request and 9.23 ms without.',
  ],
  cabin: [
    'Vľavo je zasnežená chata za mesačného svitu, vpravo chalupa na lúke pri západe slnka.',
    'A snowy cabin in moonlight on the left and a cottage in a sunlit meadow on the right.',
  ],
  crates: [
    'Dve lanovky na trati Na výmenu. Kruh a trojuholník označujú ciele.',
    'Two cables carry the Exchange run. A circle and a triangle mark the destinations.',
  ],
  editor: [
    'Maketa Rozcestia ukazuje tri debny a štyri možné trasy. Štvrtá má najmenej posunov.',
    'The Crossroads model shows three crates and four routes. Route four takes the fewest pushes.',
  ],
  tune: [
    'Slučka Ostrovy pri 92 BPM. Všetky štyri vrstvy znejú súčasne.',
    'Islands plays at 92 BPM with all four layers.',
  ],
  pixels: [
    'Medená mora má šesť polôh krídel. Krajné pózy trvajú po dve doby.',
    'The copper moth holds its wings at each extreme for two ticks in a six-frame cycle.',
  ],
  flux: [
    'Finále pohára v poslednej zo šiestich hál.',
    'The final match at the sixth and last venue.',
  ],
  loans: [
    'Ponuky na požičanie kalkulačky, učebnice a nabíjačky.',
    'A calculator, textbook and charger available to borrow.',
  ],
};

export function linkMetadata(project, section, selection, en) {
  const base = 'https://ivan-beneda.vezen.chatgpt.site/';
  const title = project ? project.title + ' · Ivan Beneda' : selection.title;
  const description = project?.desc || selection.description;
  const query = new URLSearchParams();
  if (project) query.set('p', project.id);
  if (en) query.set('lang', 'en');
  if (!project && section && previewViews.includes(section)) query.set('view', section);
  const url = base + (query.size ? '?' + query.toString() : '');
  const image = base + 'og/' + previewFile(project, section, en);
  const scene = project
    ? covers[project.id]
    : collections[previewViews.includes(section) ? section : ''];
  const heading = project ? project.title + ' · ' + project.tech.join(' · ') : title;
  const alt = scene ? heading + '. ' + scene[en ? 1 : 0] : heading;
  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: 'Ivan Beneda',
      locale: en ? 'en_GB' : 'sk_SK',
      title,
      description,
      url,
      images: [{ url: image, type: 'image/jpeg', width: 1200, height: 630, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt }],
    },
  };
}

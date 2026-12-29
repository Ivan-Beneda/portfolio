// Edit points, cue times and the independent screening page share one timeline.
// Durations and source offsets are seconds. The finished films run at 30 fps.
'use strict';
const assert = require('node:assert/strict');

const cuts = {
  studio: {
    duration: 48,
    scenes: [
      {
        at: 0,
        id: 'copperwake',
        label: 'Copperwake',
        technology: 'Unreal Engine 5.9 · C++',
        colour: '#ffbd6b',
        pieces: [['copperwake-whale', 2.6, 6]],
        summary: [
          'Pip zažne prvý lampáš. Za druhým sa odrazí doľava mimo hlavnej trasy.',
          'Pip lights the first lantern, then leaps left off the main route to reach the second.',
        ],
        cues: [
          [
            0.1,
            2.73,
            15,
            '[Hudba] Pip zažne prvý lampáš.',
            '[Music] Pip lights the first lantern.',
          ],
          [2.84, 5.91, 15, 'Druhý je vľavo mimo trasy.', 'The second is off to the left.'],
        ],
        proof: 1.7,
      },
      {
        at: 6,
        id: 'tideglass',
        label: 'Tideglass',
        technology: 'Unity 6 · C#',
        colour: '#77e8cf',
        pieces: [['tideglass', 21.7, 6]],
        summary: [
          'Na ostrove Dva lampáše sa po dvoch otočeniach rozsvietia oba majáky. Záznam ukáže poradie ťahov.',
          'Two turns light both beacons on Two Lanterns. The replay shows the order of the moves.',
        ],
        cues: [
          [6.09, 9.34, 14, 'Dva ťahy rozsvietia oba majáky.', 'Two moves light both beacons.'],
          [9.45, 11.93, 15, 'Záznam zopakuje oba ťahy.', 'Watch the two turns again.'],
        ],
        proof: 2.4,
      },
      {
        at: 12,
        id: 'vetrisko',
        label: 'Vetrisko',
        technology: 'Unity 6 · UI Toolkit',
        colour: '#ffc481',
        pieces: [['vetrisko-light', 23.5, 6]],
        summary: [
          'Ada sa vyhne vlne a navedie lúč na ľavé sklo. Pred ďalším útokom sa musí vrátiť do stredu.',
          'Ada dodges the wave and aims a beam at the left pane. The next attack sends her back to the middle.',
        ],
        cues: [
          [12.08, 14.74, 19, 'Ada sa vyhne červenej vlne.', 'Ada dodges the red wave.'],
          [14.85, 17.92, 19, 'Lúč namieri na ľavé sklo.', 'She aims the beam at the left pane.'],
        ],
        proof: 4.03,
      },
      {
        at: 18,
        id: 'snowline-47',
        label: 'Snowline 47',
        technology: 'Godot 4.7 · GDScript',
        colour: '#99d4ff',
        pieces: [['snowline-switch', 3.4, 6]],
        summary: [
          'Električka 47 odbočí pri červenej výhybke. Po vyložení dvoch batérií sa na píle rozsvietia okná.',
          'Tram 47 takes the red switch. The sawmill lights up as two batteries come off the flatbed.',
        ],
        cues: [
          [
            18.09,
            20.78,
            13,
            'Červená výhybka vedie na pílu.',
            'The red switch leads to the sawmill.',
          ],
          [
            20.9,
            23.91,
            13,
            'Po vyložení batérií sa rozsvietia okná.',
            'The windows light up on delivery.',
          ],
        ],
        proof: 3.35,
      },
      {
        at: 24,
        id: 'medznik',
        label: 'Medzník',
        technology: 'Unreal Engine 5.9 · C++',
        colour: '#ffad72',
        pieces: [
          ['medznik', 14.866667, 1.2],
          ['medznik', 17.8, 4.8],
        ],
        summary: [
          'Na opačnom brehu stojí oranžový terč. Po zameraní z dvoch stanovísk vidno na mape priesečník meraní.',
          'There is an orange target across the lake. Take a bearing from each station to find where the lines meet on the map.',
        ],
        cues: [
          [24.06, 26.76, 69, 'Terč je na druhom brehu plesa.', 'The target is across the lake.'],
          [26.88, 29.94, 69, 'Na mape sa pretnú dva smery.', 'The bearings intersect on the map.'],
        ],
        proof: 1.82,
      },
      {
        at: 30,
        id: 'priehrada',
        label: 'Priehrada',
        technology: 'Godot 4.7 · GDScript',
        colour: '#fd8f71',
        pieces: [['priehrada-mail', 19, 6]],
        summary: [
          'Hák strhne kryt z čeľuste žeriava. Po výstreloch sa hliadka schová za debnu a zavesí sa na lano.',
          'The hook tears the cover off the crane’s jaw. The patrol fires, takes cover behind a crate and swings away on a cable.',
        ],
        cues: [
          [
            30.07,
            32.87,
            15,
            'Hák strhne kryt z čeľuste žeriava.',
            'The hook strips the crane’s jaw.',
          ],
          [32.97, 35.87, 15, 'Za debnu a potom na lano.', 'Behind the crate, then onto the line.'],
        ],
        proof: 2.4,
      },
      {
        at: 36,
        id: 'bellwood',
        label: 'Bellwood',
        technology: 'Canvas 2D · TypeScript',
        colour: '#ffd78a',
        pieces: [
          ['bellwood', 13.4, 2.1],
          ['bellwood', 17.4, 1.9],
        ],
        summary: [
          'Dve javiská papierového divadla. Mila preskakuje medzi hviezdami a na druhom javisku prepne svetlo zvonom.',
          'Two paper stages. Mila hops between stars. On the second stage, a bell changes the light.',
        ],
        cues: [
          [
            36.08,
            39.9,
            15,
            'Mila zbiera hviezdy na dvoch javiskách.',
            'Mila collects stars across two paper stages.',
          ],
        ],
        proof: 0.94,
      },
      {
        at: 40,
        id: 'amber-circuit',
        label: 'Amber Circuit',
        technology: 'Three.js · WebGL',
        colour: '#fbd676',
        pieces: [['amber-endurance', 26.4, 4.5]],
        summary: [
          'V Nočnej šestke tím prezúva auto A79 do dažďa. Z kokpitu vidno obmedzovač aj stierač počas výjazdu z boxov.',
          'In Night Six the crew fits wet tyres to the A79. The cockpit shows the pit limiter and the wiper on the way out.',
        ],
        cues: [
          [40.05, 42.56, 13, 'Tím nasadí pneumatiky do dažďa.', 'The crew fits wet tyres.'],
          [42.65, 44.39, 17, 'A79 vyrazí z boxu.', 'The A79 leaves its pit.'],
        ],
        proof: 1.1,
      },
    ],
    end: {
      at: 44.5,
      cues: [
        [
          44.57,
          47.79,
          70,
          '[Hudba doznieva] Ivan Beneda · Portfólio hier',
          '[Music fades] Ivan Beneda · Games portfolio',
        ],
      ],
    },
  },
  portfolio: {
    duration: 60,
    scenes: [
      {
        at: 0,
        id: 'amber-circuit',
        label: 'Amber Circuit',
        technology: 'Three.js · WebGL',
        colour: '#fbd676',
        pieces: [['amber-endurance', 2.3, 6]],
        summary: [
          'Nočná šestka z kokpitu. A79 zrýchli z tretieho miesta a predbehne oboch súperov.',
          'Night Six from the cockpit. The A79 starts third and overtakes both rivals.',
        ],
        cues: [
          [
            0.08,
            2.76,
            10,
            '[Hudba] A79 štartuje z tretieho miesta.',
            '[Music] The A79 starts third.',
          ],
          [
            2.87,
            5.91,
            10,
            'S pomocou ERS sa dostane do čela.',
            'An ERS boost puts the car in front.',
          ],
        ],
        proof: 1.1,
      },
      {
        at: 6,
        id: 'atlas-forge',
        label: 'Atlas Forge',
        technology: 'Canvas 2D · .NET 11',
        colour: '#6fede5',
        pieces: [['atlas-forge', 6.3, 6]],
        summary: [
          'Susedné snímky naznačia pohyb pri zváraní. Ďalšia animácia skladá chôdzu zo šiestich výrezov.',
          'Onion skinning reveals the welding motion. A six-frame walk cycle follows.',
        ],
        cues: [
          [
            6.09,
            9.12,
            12,
            'Susedné snímky ukážu pohyb ruky.',
            'Adjacent frames show the hand moving.',
          ],
          [9.25, 11.89, 12, 'Šesť snímok tvorí chôdzu robota.', 'Six frames make the robot walk.'],
        ],
        proof: 1.3,
      },
      {
        at: 12,
        id: 'numerion',
        label: 'Hviezdny atlas',
        technology: 'SVG · React',
        colour: '#efca88',
        pieces: [['numerion', 10.4, 6]],
        summary: [
          'Samostatná hra Hviezdny atlas. Po vyvážení oboch misiek sa dá určiť hmotnosť jednej hviezdy.',
          'The standalone Star Atlas game. Read the mass of one star when the pans balance.',
        ],
        cues: [
          [12.08, 15.1, 14, 'Dve hviezdy vyvážia 16 kg.', 'Two stars balance 16 kg.'],
          [
            15.21,
            17.92,
            14,
            'Najprv pribudnú 3 kg, potom 6 kg.',
            'A 3 kg weight, then a 6 kg one.',
          ],
        ],
        proof: 1.63,
      },
      {
        at: 18,
        id: 'minitrnava-lab',
        label: 'Trnky',
        technology: 'miniTrnava · DEMO',
        colour: '#bbd58c',
        pieces: [
          ['Trnky', 19.5, 4],
          ['Trnky', 26.125, 2],
        ],
        summary: [
          'Fiktívna Líška zaseje semienka do štyroch záhonov a za ukážkovú zmenu dostane 30 trniek.',
          'The fictional Fox plants four beds and receives 30 tokens for the simulated shift.',
        ],
        cues: [
          [
            18.09,
            21.79,
            14,
            'Líška seje po tri semienka do záhona.',
            'Fox plants three seeds in each bed.',
          ],
          [21.9, 23.91, 15, 'Za zmenu získa 30 trniek.', 'The shift earns 30 tokens.'],
        ],
        proof: 1.93,
      },
      {
        at: 24,
        id: 'sachta',
        label: 'Šachta',
        technology: 'Unreal Engine 5.9 · C++',
        colour: '#ffad72',
        pieces: [['sachta', 8.6, 6]],
        summary: [
          'Výboj zastaví strážcu. Po zladení troch krúžkov vyrazí prvá kabína.',
          'A pulse stops the guard. Aligning the three rings sends the first capsule up.',
        ],
        cues: [
          [24.06, 26.01, 70, 'Výboj zastaví strážcu.', 'A pulse stops the guard.'],
          [
            26.13,
            29.9,
            70,
            'Krúžky sa spoja a kabína stúpa.',
            'The rings align and the lift rises.',
          ],
        ],
        proof: 1.12,
      },
      {
        at: 30,
        id: 'montio-workflow',
        label: 'Montio',
        technology: 'HTTP API · DEMO',
        colour: '#a8e580',
        pieces: [['montio-workflow', 0.5, 6]],
        summary: [
          'Simulácia porovná doklad s prepisom. Po oprave kódu a odmeny vznikne žiadosť o kontrolu.',
          'A sample receipt and its transcription agree after correcting the code and amount. The demo sends the claim for review.',
        ],
        cues: [
          [30.07, 32.96, 12, 'V prepise je iný kód aj odmena.', 'The code and amount disagree.'],
          [33.08, 35.9, 12, 'Na doklade je MX-1011 a 145 €.', 'The slip shows MX-1011 and €145.'],
        ],
        proof: 1.02,
      },
      {
        at: 36,
        id: 'vyjazd',
        label: 'Výjazd',
        technology: 'Python · SQLite · D1',
        colour: '#ffbc78',
        pieces: [['vyjazd', 11.9, 6]],
        summary: [
          'Zmena limitu zo 60 na 76 minút jazdy pridá do plánu štvrtý výjazd na Sídlisko Juh.',
          'Raising the driving cap from 60 to 76 minutes adds a fourth call to the route.',
        ],
        cues: [
          [
            36.08,
            39.14,
            69,
            '60 minút jazdy stačí na tri zásahy.',
            'A 60-minute driving cap fits three jobs.',
          ],
          [39.24, 41.91, 69, 'Pri 76 minútach aj štvrtý.', 'At 76 minutes the fourth fits too.'],
        ],
        proof: 4.6,
      },
      {
        at: 42,
        id: 'rezia',
        label: 'Réžia',
        technology: 'Go · SQLite · D1',
        colour: '#d6f570',
        pieces: [['rezia', 5.4, 6]],
        summary: [
          'Svetlá, zvuk, obraz a javisko potvrdia pripravenosť. Pokyn GO spustí odpočítavanie.',
          'Lights, sound, video and stage report ready. GO starts the countdown.',
        ],
        cues: [
          [42.05, 45.07, 13, 'Štyri tímy hlásia pripravenosť.', 'All four teams report ready.'],
          [45.19, 47.91, 13, 'GO spustí odpočet od 2:30.', 'GO starts the countdown at 2:30.'],
        ],
        proof: 2.64,
      },
      {
        at: 48,
        id: 'skyweave',
        label: 'Skyweave',
        technology: 'Three.js · WebGL',
        colour: '#9deaef',
        pieces: [['skyweave', 12.6, 4]],
        summary: [
          'Pilot uvoľní poštu nad jazerom. Padák ju donesie do stredu terča.',
          'The pilot releases the mail above the lake. It lands in the bullseye.',
        ],
        cues: [
          [
            48.06,
            51.9,
            13,
            'Balík na padáku dopadne do stredu terča.',
            'The parcel floats down into the bullseye.',
          ],
        ],
        proof: 2.01,
      },
      {
        at: 52,
        id: 'copperwake',
        label: 'Copperwake',
        technology: 'Unreal Engine 5.9 · C++',
        colour: '#ffbd6b',
        pieces: [['copperwake-whale', 10.1, 4]],
        summary: [
          'Pip rozsvieti tretí lampáš a vznesie sa k majáku.',
          'Pip lights the third lantern and rises towards the lighthouse.',
        ],
        cues: [
          [
            52.09,
            55.89,
            15,
            'Pip zažne tretí lampáš a letí k majáku.',
            'Pip lights the third lantern and lifts off.',
          ],
        ],
        proof: 1.16,
      },
    ],
    end: {
      at: 56,
      cues: [
        [
          56.14,
          59.8,
          70,
          '[Hudba doznieva] Ivan Beneda · Portfólio',
          '[Music fades] Ivan Beneda · Portfolio',
        ],
      ],
    },
  },
};
const fps = 30;
const integerFrame = (t) => Math.round(t * fps);
const stamp = (n) => '00:00:' + n.toFixed(3).padStart(6, '0');

function timeline(name) {
  assert.ok(['studio', 'portfolio'].includes(name));
  const cut = cuts[name];
  const shots = cut.scenes.map(({ at, id, label, technology, summary }) => [
    at,
    id,
    label,
    technology,
    ...summary,
  ]);
  const plan = cut.scenes.map(({ at, label, technology, colour, pieces }) => [
    at,
    label,
    technology.replaceAll(' · ', '   /   '),
    colour,
    pieces,
  ]);
  const dialogue = [...cut.scenes, cut.end].flatMap((row) => row.cues);
  const captions = (en) =>
    'WEBVTT\n\n' +
    dialogue
      .map(
        ([start, end, position, sk, english]) =>
          stamp(start) + ' --> ' + stamp(end) + ' line:' + position + '%\n' + (en ? english : sk),
      )
      .join('\n\n') +
    '\n';

  assert.equal(new Set(shots.map((s) => s[1])).size, name === 'studio' ? 8 : 10);
  assert.equal(dialogue.length, name === 'studio' ? 16 : 19);
  let frame = 0;
  let previous = 0;
  for (const [i, row] of [...cut.scenes, cut.end].entries()) {
    const next = cut.scenes[i + 1]?.at ?? (row === cut.end ? cut.duration : cut.end.at);
    assert.equal(frame, integerFrame(row.at), 'Unexpected cut at ' + row.at);
    assert.ok(row.cues.length > 0);
    for (const [inPoint, outPoint, lane, sk, en] of row.cues) {
      assert.ok(inPoint >= previous && inPoint >= row.at && inPoint < outPoint && outPoint <= next);
      assert.ok(5 <= lane && lane <= 77);
      for (const text of [sk, en]) {
        assert.ok(text && !/[\n\r<>]|-->/u.test(text), text);
        assert.ok([...text].length <= 56, 'Long line: ' + text);
        assert.ok([...text].length / (outPoint - inPoint) <= 17, 'Reading speed: ' + text);
      }
      previous = outPoint;
    }
    if (row === cut.end) break;
    assert.equal(row.summary.length, 2);
    for (const [source, start, duration] of row.pieces) {
      assert.match(source, /^[a-z0-9-]+$/i);
      assert.ok(Number.isFinite(start) && start >= 0);
      assert.ok(duration > 0 && Math.abs(duration * fps - integerFrame(duration)) < 1e-5);
      frame += integerFrame(duration);
    }
    assert.equal(frame, integerFrame(next), row.label);
  }
  assert.ok(cut.duration - cut.end.at >= 3);
  return { cut, shots, plan, dialogue, captions };
}
module.exports = { cuts, timeline };

if (require.main === module) {
  const path = require('node:path');
  const fs = require('node:fs');
  const dest = path.resolve(process.argv[2] || path.join(__dirname, '../public'));
  for (const edition of ['studio', 'portfolio']) {
    const { captions } = timeline(edition);
    for (const english of [false, true]) {
      const file = path.join(
        dest,
        (edition === 'studio' ? 'studio/film.' : 'showreel.') + (english ? 'en' : 'sk') + '.vtt',
      );
      const data = captions(english);
      if (fs.existsSync(file)) {
        assert.equal(
          fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'),
          data,
          'Choose an empty output folder',
        );
        continue;
      }
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, data, { flag: 'wx' });
      assert.equal(fs.readFileSync(file, 'utf8'), data);
    }
  }
}

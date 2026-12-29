// Select a decision in the game and point to the source behind it.
async function games({
  t,
  base,
  view,
  detail,
  picture,
  list,
  watch,
  repo,
  release,
  code,
  anchor,
  git,
  esc,
}) {
  const air = 'copperwake',
    pass = 'medznik',
    rail = 'snowline-47',
    bell = 'bellwood',
    tide = 'solstice-drift';
  const title = t('Vývoj hier', 'Game development');
  const plate = (s, i) => `<div class="nameplate">
   <span>Ivan Beneda · ${anchor(view('gamedev'), title)}</span>
   ${anchor(git, 'github.com/Ivan-Beneda')}<b>${esc(s)} · 0${i} / 02</b>
  </div>`;
  const film = t('Záznam', 'Watch');
  const tryGame = t('Hrať', 'Play');
  const refCrew = repo(air, 'art/hero/README.md');
  const scales = [
    [
      '125 ms',
      t(
        'Aj po prekročení hrany zostáva chvíľa na odraz.',
        'Time allowed to jump after leaving a platform edge.',
      ),
    ],
    [
      t('120 krokov/s', '120 steps/s'),
      t(
        'Pohyb sa počíta v pevných krokoch. Vstupy počkajú na najbližší krok.',
        'Movement uses fixed steps. Input events wait for the next step.',
      ),
    ],
    [
      '160 ms',
      t(
        'Ďalší skok si môžeš zadať už pred dotykom so zemou.',
        'Press jump this early before landing to queue the next jump.',
      ),
    ],
  ];
  const cover = `<article class="wings">
  <div data-flow>
   ${plate(t('Pohyb', 'Movement'), 1)}
   <header class="intro">
    <div><h1>Copperwake</h1>
     <p>${t(
       'Pri mlyne leží zvonček. Pip ho musí preniesť cez majáky, aby mosadzná veľryba Vela našla svoje mláďa.',
       'A bell has washed up beside the windmill. Pip must carry it from lighthouse to lighthouse to help Vela, a brass whale, find her calf.',
     )}</p></div>
    ${code(detail(air), t('Zábery z hry', 'Gameplay'))}
   </header>
   <div class="islands">
    ${await picture(air, 'vela', 1380, watch('copperwake-whale'))}
    <div>
     <div class="kicker">Unreal Engine 5.9 · C++</div>
     <h2>${t('Cesta veľryby', 'The Whale Trail')}</h2>
     <p>${t(
       'Najkratšia cesta má deväť letov. Pre druhý záver treba nájsť všetkých 36 lampášov na dvanástich trasách.',
       'The shortest path takes nine flights. The second ending needs all 36 lanterns across twelve routes.',
     )}</p>
     <p>${t(
       'Pri každom majáku spoj hviezdy tak, aby si každou čiarou prešiel iba raz.',
       'At each lighthouse, join the stars. Trace each line exactly once.',
     )}</p>
     ${list([
       [film, watch('copperwake-whale')],
       [t('Mapy a lety', 'Flight charts'), repo(air, 'docs/whale-trail.md')],
       ['Windows', release(air)],
     ])}
    </div>
   </div>
   <section class="motion">
    <div class="kicker">${t('Denná zásielka · pozri do kódu', 'Daytime delivery · read the code')}</div>
    <h2>${t('Kedy sa Pip odrazí?', 'When does Pip jump?')}</h2>
    <p>${t(
      'Ťukni do medzerníka pre krátky skok. Ak ho podržíš, za najvyšším bodom sa rozložia krídla. Keď pod Pipom uvidíš tyrkysový kruh, pusti kláves a pristaň.',
      'Tap Space for a short jump. Hold it and the wings unfold just past the apex. Release the key to land when the turquoise circle appears under Pip.',
    )}</p>
    <dl>${scales.map(([val, term]) => `<div><dt>${esc(val)}</dt><dd>${esc(term)}</dd></div>`).join('')}</dl>
    ${list([
      ['Journey.cpp', repo(air, 'Source/Copperwake/Journey.cpp')],
      [t('Pohyb a fyzika', 'Movement and physics'), repo(air, 'docs/design.md')],
      [t('Ovládanie', 'Controls in Slovak'), repo(air, 'docs/sk.md')],
      [t('Denný let', 'Daytime run'), watch(air)],
    ])}
   </section>
   <section class="rider">
    ${await picture(air, 'courier', 840, refCrew)}
    <div>
     <h2>${t('Krídla, šál a chodidlá', 'Wings, scarf and feet')}</h2>
     <p>${t(
       'Model z Blenderu má 25 pohyblivých častí. V hre ich polohu určuje C++. Pri plachtení sleduj krídla. Podľa nich vidíš, či Pip ešte kĺže alebo už klesá k plošine.',
       'The Blender model has 25 moving parts. C++ positions them during play. Watch the wings to tell if Pip is still gliding or dropping towards the platform.',
     )}</p>
     ${list([
       [t('Model v Blenderi', 'Blender model'), refCrew],
       [t('Kompas a atlas', 'Compass and atlas'), repo(air, 'docs/air-mail.md')],
       [t('Testy', 'Tests'), repo(air, 'docs/verification.md')],
     ])}
    </div>
   </section>
  </div>
  <footer>
   <p>${t(
     'Hry a materiály vznikli s podporou AI. Zábery pochádzajú zo spustených hier so skriptovaným ovládaním. Pravidlá skoku sú z dennej trasy.',
     'Games and materials developed with AI assistance. Captures come from running games with scripted input. Jump timings refer to the daytime delivery.',
   )}</p>
   <div>${anchor(view('gamedev'), t('Hry a nástroje', 'Games and tools'))}<br>${anchor(base + t('', '?lang=en'), t('Portfólio', 'Portfolio'))}</div>
  </footer>
 </article>`;
  const rows = [
    [
      rail,
      'cab',
      t('Linka 47', 'Snowline 47'),
      'Godot 4.7.2 · GDScript',
      t(
        'Na štyroch odstavných koľajach rozhoduješ, čo vyložíš. Po odovzdaní kúrenia sa rozšíri priestor na zastavenie. Telefónna linka dá viac času na návestie.',
        'Decide what to unload at four sidings. Deliver a heater for a wider stopping zone, or install a phone line for more time to answer a signal.',
      ),
      [
        [tryGame, detail(rail)],
        [t('Jazda', 'Driving'), repo(rail, 'Game/trip.gd')],
        [t('Návrh', 'Design'), repo(rail, 'docs/design.md')],
        [t('Červená výhybka', 'Red Switch'), watch('snowline-switch')],
      ],
    ],
    [
      bell,
      'windows',
      'Bellwood',
      'TypeScript · Canvas',
      t(
        'Mila nesie hviezdne svetlo k dvanástim domom. Ľad praskne, drevo vydrží. Traja strážcovia si môžu pamätať sľub z prvej rozprávky. Druhá má osem zakončení.',
        'Mila brings starlight to twelve cottages. Ice cracks, timber holds. Three keepers can remember a promise from the first tale. The second has eight endings.',
      ),
      [
        [tryGame, detail(bell)],
        [t('Dialógy', 'Dialogue'), repo(bell, 'src/story.ts')],
        [t('Skúšky', 'Trials'), repo(bell, 'src/trials.ts')],
        [t('Dvanásť okien', 'Twelve Windows'), repo(bell, 'src/procession.ts')],
      ],
    ],
    [
      tide,
      'practice',
      'Solstice Drift',
      'WebGL · Blender',
      t(
        'Nevyšla ti obrana trajektu? Zopakuj si práve ten útok, ktorý ťa zaskočil. Spomaľ ho na polovicu. Graf ukáže polohu lode aj okamih použitia modulu.',
        'Miss an attack while protecting the ferry? Replay that approach at half speed. The plot compares your steering with the moment the module fired.',
      ),
      [
        [tryGame, detail(tide)],
        [t('Ovládanie', 'Controls'), repo(tide, 'docs/controls.md')],
        [t('Výpočet letu', 'Flight simulation'), repo(tide, 'docs/engineering.md')],
      ],
    ],
  ];
  const games = [];
  for (const [id, key, name, tag, body, items] of rows) {
    games.push(`<section class="branch">
    ${await picture(id, key, 720)}
    <div>
     <div class="subhead"><h2>${esc(name)}</h2><div class="kicker">${esc(tag)}</div></div>
     <p>${esc(body)}</p>${list(items)}
    </div>
   </section>`);
  }
  const bearing = detail('frame') + '&study=medznik';
  const mountain = `<article class="forks">
  <div data-flow>
   ${plate(t('Rozhodnutia', 'Decisions'), 2)}
   <header class="intro">
    <div><h1>${t('Kde stojí stĺpik 24?', 'Where is post 24?')}</h1>
     <p>${t(
       'Sklená dolina, október 1978. Dva plány si odporujú. Kým dolinu uzavrie sneh, musíš rozhodnúť o poslednom úseku lanovky.',
       'Sklená valley, October 1978. Two plans disagree. Decide where the cable lift should go before snow closes the valley.',
     )}</p></div>
    ${code(detail(pass), t('Medzník · hra', 'Medzník · game'))}
   </header>
   <section class="sight">
    <div>
     <div class="kicker">Unreal Engine 5.9 · C++</div>
     <h2>Medzník</h2>
     <p>${t(
       'Zameraj terč z dvoch bodov. V mape sa smery pretnú. Nájdené stopy určia, ktoré zo štyroch odporúčaní môžeš podať. V zime ťa čaká nový cieľ a tretie meranie.',
       'Sight the same target from two points. The bearings meet on the map. Evidence determines which of four reports you can file. In winter, a new target needs a third reading.',
     )}</p>
     ${list([
       [film, watch(t(pass, 'medznik-en'))],
       [t('Terénny zápisník', 'Field notes'), repo(pass, 'Docs/FieldNotes.md')],
       ['Windows', release(pass)],
       [t('Meranie pri 30 fps', 'Timing at 30 fps'), bearing],
     ])}
    </div>
    ${await picture(pass, 'optics', 1020)}
   </section>
   <h3 class="playIn">${t('Tri rozhodnutia v prehliadači', 'Three choices to try in a browser')}</h3>
   ${games.join('')}
  </div>
  <footer>
    <p>${t('Terén Medzníka upravuje', 'Medzník adapts')} ${anchor('https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/', 'DMR 5.0 © ÚGKK SR')} · ${anchor('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}. ${t(
      'Dolina je vymyslená. Vývoj a záznamy s podporou AI. Windows verzie sú bez digitálneho podpisu.',
      'The valley is fictional. Development and recordings with AI assistance. Windows builds are unsigned.',
    )}</p>
    <div>${anchor(view('gamedev'), t('Hry a nástroje', 'Games and tools'))}<br>${anchor(base + t('', '?lang=en'), t('Portfólio', 'Portfolio'))}</div>
  </footer>
 </article>`;
  return { label: title, pages: [cover, mountain] };
}
module.exports = { 'Game-Dev': games };

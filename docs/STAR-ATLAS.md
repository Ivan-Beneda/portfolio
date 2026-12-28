# Hviezdny atlas · Star Atlas

[Hrať po slovensky](https://ivan-beneda.vezen.chatgpt.site/?p=numerion) · [Play in English](https://ivan-beneda.vezen.chatgpt.site/?p=numerion&lang=en) · [36 s · MP4](../public/numerion.mp4)

![Hviezdny atlas, tri ostrovy nad nočnou hladinou](../public/screens/numerion/atlas.webp)

Hviezdny atlas je samostatná hra v prehliadači z 28. decembra 2026. V portfóliu sprevádza matematickú adventúru Numerion. Odkaz **Hrať** v hornej lište otvorí [Numerion](https://lumen-kroniky-poznania.vezen.chatgpt.site). Obidve hry majú vlastné pravidlá a priebeh. Zdrojový odkaz na pôvodný projekt v Unity ostal zachovaný v [katalógu](../lib/projects.js). Táto stránka opisuje len novú hru.

## Ako vyplávať

1. Vyber ročník a ostrov. Na poradí nezáleží. Na každom ostrove sú tri merania. Po prvom môžeš napríklad odplávať na druhý ostrov a vrátiť sa k rozrobenej úlohe neskôr.
2. Zmeň hladinu, vyváž hviezdy alebo namier lúč. Číslo môžeš napísať aj priamo. Šípky ovládajú posuvník a Enter overí výsledok.
3. Ak sa pomýliš, dostaneš smerovú pomôcku. Ďalšie stlačenie rozbalí vyriešený príklad s inými číslami. Na odpoveď máš ľubovoľne veľa času.
4. Tretie meranie rozsvieti maják. Lodný denník prevedie výsledok na rovnaký počet stupňov. Sčítaj tri uhly a nastav astroláb. Každý ročník odhalí iné súhvezdie.
5. Odomkni Labuť, Kľúč a Veľrybu. Keď sa vrátia všetky tri, flotila nájde cestu domov.

| Trasa | Prístav dažďov | Hodinársky útes | Veža úsvitu |
| --- | --- | --- | --- |
| 7 | Zlomky a percentá | Rovnováha a neznáma hmotnosť | Dopĺňanie uhlov |
| 8 | Obsah a obvod | Zátvorky a násobenie | Zložené oblúky |
| 9 | Priama vzdialenosť | Neznáma na oboch stranách | Chýbajúca odvesna |

**Pre učiteľa.** Na prvom ostrove siedmej trasy sa spýtaj, čo by sa stalo s hladinou vody, keby rovnakých 25 % bolo zo 128 litrov. V nádrži je možné meniť hodnoty ešte pred kontrolou výsledku. Na váhach môže žiak porovnávať ramená aj čítať ich celkovú hmotnosť. Ročníky sú odporúčané úrovne. Obsah neprechádzal skúšaním v triede ani akreditáciou.

## Inside the browser game

The three routes contain 27 puzzles, five measuring instruments and three final bearings. A drag over a drawing is converted to the instrument’s local coordinates. The number field, plus and minus buttons and range slider all act on the same measurement. Each puzzle can be finished using a keyboard. At the final dial, the sum is a fictional navigation rule. The device is a stylised teaching prop and cannot be used for actual navigation.

- [Puzzles and progression](../lib/astrolabe.ts) keep partial routes, confirmed readings and three bearings. A saved trail is replayed up to the first invalid value. A bearing is accepted only after all three islands have been solved.
- [Controller and drawings](../app/StarAtlas.jsx) include the animated scale, beam, folding log, dialogue and short synthesised sound effects. [Styles](../app/atlas.css) provide a vertical map on small screens, keyboard focus, contrast and motion settings.
- Progress and preferences stay in local storage on this browser. The game has no account, text submission, grade report or score endpoint. With storage blocked, play remains available until the page closes.
- [Plate generator](../scripts/print-atlas.cjs) draws the harbour, clock tower, lighthouse, sky and sea from geometry and a repeatable seed. Run `node scripts/print-atlas.cjs output-folder` in a development environment with Node.js 24 and Sharp 0.35.4. The checked-in WebP plates run without Sharp.

### Verification · 28 December 2026

[Rule tests](../tests/astrolabe.test.mjs) calculate expected answers from the instrument markings and check all three endings, invalid saves and replay protection. [Browser checks](../tests/astrolabe.cjs) drive the game through its controls. With Playwright installed and a local site running, set `QA_BASE` to its root URL and `CHANNEL` to the installed Chromium browser. Run the tests from the repository root.

```sh
node --test tests/astrolabe.test.mjs
node --test tests/astrolabe.cjs
```

The desktop Slovak and mobile English runs completed every puzzle. The same tests revisit a solved island, reload a partial trail and verify the three final bearings. Additional layout checks covered 594 combinations of state, language and viewport, including 288 and 2560 CSS pixels. There were 44 automated axe checks on a sample of screens. These were emulated viewports in Edge. Physical phones and screen readers remain untested.

The [film](../public/numerion.mp4) follows the first route in an automated browser. It records the actual rendered frames with a controlled clock and the game’s Web Audio effects rendered offline. The controls are operated faster than an ordinary playthrough. There is no backing track. [Slovenské titulky](../public/numerion.sk.vtt) · [English captions](../public/numerion.en.vtt)

## Sources and credits

The new game, illustrations, exercises, implementation and tests were developed with Codex assistance. The recording and the ten new gallery frames depict this web game. The archived Numerion square and reward journal retain their own captions.

- The [Slovak lower-secondary mathematics standard](https://www.statpedu.sk/files/articles/dokumenty/inovovany-statny-vzdelavaci-program/matematika_nsv_2014.pdf) informed topic selection. The numerical tasks and story were written for this game.
- The [IES algebra practice guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/WWC_Algebra_PG_Revised_02022018.pdf) informed the use of worked examples and multiple representations of the same quantities.
- The [Oxford history of science guide](https://www.mhs.ox.ac.uk/students/03to04/Astrolabes/Starholder_parts.html) and the [Science Museum Group collection](https://collection.sciencemuseumgroup.org.uk/objects/co56292/european-astrolabe-1425-1435) informed the engraved scale and rotating pointer. No museum images were used.
- [Spectral](https://github.com/productiontype/Spectral), served locally from Fontsource, uses the [SIL Open Font License](../public/celestial/Spectral-OFL.txt). Body copy uses the portfolio’s Manrope.

# Podklady k simulácii SWITCHBOARD 07

Zdroje a rozhodnutia boli overované 28. decembra 2026. Dokumentácia opisuje pravidlá fiktívnej zostavy SB–07. Hra nemá prístup k hardvéru. Nenahrádza príručku konkrétneho zariadenia ani servisný postup.

## Čo sa v hre meria

| Podklad | Rozhodnutie pre hru |
| --- | --- |
| [ASUS · Q-LED](https://www.asus.com/support/faq/1042678/) a [ASUS · problémy so štartom](https://www.asus.com/support/faq/1042632/) | Kontrola pred štartom má štyri pomenované indikátory CPU, DRAM, VGA a BOOT. Kontrolka určuje oblasť poruchy. Konkrétnu príčinu hráč hľadá na doske a na displeji. Vyriešenie jednej prekážky môže odkryť ďalšiu. |
| [MSI · diagnostika prázdnej obrazovky](https://us.msi.com/support/technical_details/MB_Boot_No_Display/) | Chýbajúci obraz vznikne aj pri zlyhaní skoršieho kroku. Prvé dve zákazky oddeľujú chybu pamäte, napájanie procesora a samostatný prívod ku grafickej karte. |
| [MSI · B550-A PRO, pamäte a rozširujúce sloty, s. 28–31](https://download-2.msi.com/archive/mnu_exe/mb/B550-APRO_EN.pdf#page=28) | Herná dvojica 16 GB modulov používa A2 a B2. V reálnom manuáli majú sloty M.2 rozdielne schopnosti a jeden slot môže obmedziť použitie slotu PCIe. SB–07 si z tohto príkladu berie rozdiel medzi dvoma slotmi. |
| [MSI · prípad nedostupného SATA 1 z 23. januára 2018](https://www.msi.com/faq/motherboard-2885) | Pri niektorých doskách je port SATA 1 po vložení modulu M.2 SATA nedostupný. Tretia zákazka kombinuje tento prípad s dvoma rôznymi slotmi. Pravidlá SB–07 sa nevzťahujú všeobecne na dosky MSI. |
| [Kingston · SATA a NVMe pri formáte M.2](https://www.kingston.com/en/blog/pc-performance/two-types-m2-VS-SSD) a [Kingston · FAQ k SSD](https://www.kingston.com/en/ssd/ssd-faq) | Rozlíšenie tvaru modulu a prenosového rozhrania je základom tretej zákazky. M.2 modul s rozhraním SATA v slote určenom na NVMe nebude v hre rozpoznaný. Disk 2,5″ má zvlášť dáta a napájanie. |
| [Crucial · príručka SATA SSD](https://content.crucial.com/content/dam/crucial/ssd-products/ssd-family/documents/installation-guides/crucial-ssd-install-guide-en_gb.pdf#page=4) | Priamy prístup k celému súboru PDF sa nepodaril. Z vyhľadávania bol dostupný len úryvok s vypnutím zariadenia pred montážou. Rozhodnutia o rozhraniach vychádzajú z dostupných zdrojov vyššie. |
| [ASUS · CPU fan error](https://www.asus.com/au/support/faq/1006064/) | Roztočený ventilátor ešte nepotvrdzuje, že firmvér dostal informáciu o otáčkach na očakávanom vstupe. Virtuálny kábel možno zapojiť do AUX alebo CPU_FAN. |
| [ASUS · UEFI, úložisko a priorita štartu](https://www.asus.com/us/support/faq/1044236/) | V paneli BIOS sú pri sebe dostupné disky a voľba štartu. Dostupný archív nie je systémový disk. Úpravy spúšťajú novú kontrolu. Grafika aj rozmiestnenie sú pôvodné. |

## Zámerné zjednodušenia

- SB–07 je fiktívny servisný prípravok. Pravidlá platia pre všetkých osem zákaziek. Vychádzajú z mechaník hry. Žiaden výrobca ich neschválil.
- V skúšobnej skrini je daný smer prúdenia. Profil ventilátora, uzavretá skriňa a záťaž zákazky ovplyvňujú herný model teploty. Animácia ventilátora úmyselne beží spomalene. Otáčky zobrazené na meradle patria simulácii.
- Dvanásť vzoriek predstavuje skrátenú záťaž. Pri dosiahnutí 90 °C sa skúška preruší. Čísla neurčujú bezpečné hodnoty pre skutočný procesor. Počítač hráča sa nezaťažuje testom hardvéru.
- Zmena kusu alebo konektora je jedna herná voľba. Mechanické kroky, kontrola kompatibility zdroja, izolácia, teplovodivá vrstva aj ochrana pred elektrostatickým výbojom sú mimo simulácie.
- POST aj systém sú zámerne krátke. Chybový kód, pípnutie a nápis na meradle nie sú kódy konkrétneho výrobcu.

## Použiteľnosť a vykresľovanie

- [Xbox Accessibility Guideline 114](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114) viedla k oddeleniu objednávky od merania. Lístok drží požiadavky zákazky na očiach aj pri pohybe kamerou. Zmena konektora má vlastný panel s kontextom.
- Podľa [XAG 103](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103) sa farba diód dopĺňa názvom, symbolom a textom. Informácie o priebehu sú dostupné aj bez zvuku. [XAG 117](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117) sa premietla do voľby vypnúť pohyb aj do rešpektovania systémovej preferencie pri prvom spustení.
- K [WCAG 2.2, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) má otáčanie myšou alternatívu v tlačidlách. Diely možno vybrať priamo alebo jedným zo siedmich klávesov. [WCAG 2.2, 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) bola podkladom pre automatizovanú kontrolu veľkosti ovládacích prvkov.
- [Three.js · MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) a [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) sú základom svetla a odrazov. Model sa prenáša s opakovanými referenciami na geometriu. Pri načítaní sa diely zlučujú podľa toho, čo sa pohybuje spolu. Nekompatibilný prehliadač môže použiť 2D schému.

## Pôvod a licencie

Ide o samostatnú webovú hru vytvorenú s asistenciou AI pri návrhu, programovaní, modelovaní, lokalizácii a testovaní. Nezahŕňa scény, kód, snímky ani ďalšie súbory pôvodného projektu CLOCKWORK v Unity. Pripísanie práce na pôvodnom projekte sa nemení.

| Materiál | Pôvod a rozsah |
| --- | --- |
| Mechanické diely, doska, chladiče, lopatky | Pre túto hru vytvorené parametricky v Blenderi 5.3.1 skriptom `tools/make_bench.py`. Bez importovaných sietí a značiek výrobcov. |
| Kabeláž, svetelné prostredie, potlač dosky, štítky a ikony | Pôvodná geometria, kreslenie Canvas API a SVG. Písmo používa systémový zoznam. Súbory písiem sa nedistribuujú. |
| Zvuky | Syntéza mechanických kontaktov, diagnostických tónov, ventilátora a pečiatky cez Web Audio. Žiadne nahrávky tretích strán ani hudba. |
| Three.js 0.187.0 | [Projekt a licencia MIT](https://github.com/mrdoob/three.js/blob/r187/LICENSE). Zostavenie pribalí súbor `three-license.txt` priamo z nainštalovaného balíka. |
| Vývoj a testovanie | [esbuild](https://github.com/evanw/esbuild/blob/main/LICENSE.md) pod MIT, [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE) pod Apache-2.0 a [axe-core](https://github.com/dequelabs/axe-core/blob/develop/LICENSE) pod MPL-2.0. Slúžia na zostavenie a kontrolu. Nie sú súčasťou kódu prehrávača. |

Odkazy slúžia na prečítanie podkladov. Samotná hra pri spustení nevyžaduje prístup k týmto stránkam.

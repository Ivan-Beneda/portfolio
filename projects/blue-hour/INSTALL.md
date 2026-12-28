# Modrá hodina / Blue Hour

## Windows a telefón

**Ako otvoriť scénu.** V projekte Horská chalupa otvorte Modrú hodinu v samostatnej karte. Na zverejnenom webe vedie k scéne cesta `/play/blue-hour/?lang=sk`. Pri vytváraní skratky skontrolujte túto cestu v adresnom riadku. Ak vidíte iba `?p=cabin`, skratka otvorí celú stránku projektu.

Scéna sa hýbe počas zobrazenia v prehliadači. Má vlastné svetlo, počasie a fiktívny čas. Vytvorenie skratky je voliteľné. Web neobsahuje inštalátor, službu na pozadí ani režim zaručujúci otvorenie bez internetu. Zmenené nastavenia po opätovnom načítaní zaniknú.

### Skratka

- **Windows s Microsoft Edge.** V ponuke s tromi bodkami otvorte ďalšie nástroje a aplikácie. Ak Edge ponúka inštaláciu aktuálnej lokality ako aplikácie, vyberte ju a skontrolujte názov. V spravovanom prehliadači môže funkcia chýbať. Vtedy postačí záložka. [Návod pre Edge](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge)
- **Android s Chromom.** V ponuke s tromi bodkami vyhľadajte možnosť inštalácie a vytvorenia skratky. Vyberte skratku, upravte názov a potvrďte pridanie na plochu. [Návod pre Chrome](https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=en-gb)
- **iPhone so Safari.** V ponuke zdieľania zvoľte pridanie na plochu. Ak chcete samostatné okno a vidíte voľbu webovej aplikácie, zapnite ju. Pridanie potvrďte. [Návod pre Safari](https://support.apple.com/guide/iphone/iphea86e5236/ios)

### Obrázok na pozadie

1. Pomocou šípok pri názve záberu vyberte stanovište a posuvníkom nastavte svetlo. V ponuke **Prostredie** môžete zapnúť lampáše. Tlačidlom pauzy zastavíte aj sneh.
2. Vyberte **Foto**. Na široký monitor skúste `16:9`, na mobil `9:16`. Voľba **Okno** používa pomer strán celej scény pred otvorením panela. Orientáciu môžete zmeniť otočením telefónu aj pri otvorenom paneli. Priblížte obraz a dolaďte expozíciu.
3. Na tlačidle **Uložiť PNG** vidíte rozmery výsledku. Uložte čistý obraz bez ovládania a mriežky. Stiahnutý súbor má názov začínajúci na `blue-hour-`. Ak sa otvorí náhľad, použite jeho ponuku zdieľania alebo uloženia. Na iPhone môžete obrázok zo Súborov zdieľať do Fotiek.
4. Vyberte obrázok v systéme. **Windows** ponúka nastavenie pozadia po kliknutí pravým tlačidlom na súbor. **iPhone** umožňuje v Nastaveniach v časti Tapeta pridať novú tapetu z Fotiek. Na **Androide** závisí postup od výrobcu. Na Pixeli podržte voľné miesto na ploche a v ponuke tapiet vyberte vlastnú fotku. Skontrolujte orezanie v systémovom náhľade. [Windows](https://support.microsoft.com/en-us/windows/experience/personalization/change-the-desktop-background-in-windows) · [iPhone](https://support.apple.com/en-us/102638) · [Pixel](https://support.google.com/pixelphone/answer/7289143?hl=en-gb)

PNG je statický obrázok. Pre pohyb otvorte scénu, prípadne spustite **Prehliadku**, a stlačte `H` alebo prečiarknuté oko. Ťuknutie, `Tab` alebo `Esc` vráti ovládanie. `F` prepne celú obrazovku, ak to prehliadač povolí. Pri obmedzenom pohybe sa animácia spúšťa ručne. Na slabšom zariadení zvoľte **Prostredie → Úsporné**. Bez WebGL zostanú štyri stanovištia, tri časy a fotografický výrez.

## Windows and mobile

Open **Blue Hour** in its own tab from Mountain Cabin. The standalone scene is at `/play/blue-hour/?lang=en` on the deployed host. A shortcut to `?p=cabin` opens the full project page. The viewer animates while it is open and visible. It has no native installer or background service. A shortcut still needs network access to open reliably. Custom settings last until reload.

### Optional shortcut

- **Edge on Windows.** Open the three-dot menu, look under additional tools for apps and choose installation of this site if offered. Review the name and confirm. Use a bookmark where policy or browser version hides this action. [Microsoft Edge](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge)
- **Chrome on Android.** Open the three-dot menu, find the shortcut option under installation, give it a name and confirm. [Chrome](https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=en-gb)
- **Safari on iPhone.** Open Share, choose to add the page to the Home Screen, optionally choose the web app view if available and confirm. [Safari](https://support.apple.com/guide/iphone/iphea86e5236/ios)

### Set a still wallpaper

1. Select the viewpoint and time. **Scene** controls the lamps. Pause to freeze the snow and camera.
2. Choose **Photo**, then pick `16:9` for a widescreen display, `9:16` for a phone, or **Screen** to keep the aspect of the entire scene. Set zoom and exposure. Check the dimensions on **Save PNG**, then press it. The grid and controls are omitted.
3. Look for a `blue-hour-` file in Downloads. A browser may show the result in a preview where you can use Share or Save. On iPhone, share the picture from Files to Photos if necessary.
4. On **Windows**, right-click the picture and choose it as the desktop background. On **iPhone**, add the photo under Wallpaper in Settings. On a **Pixel**, hold an empty part of the home screen and choose your image in the wallpaper settings. Android vendors vary. Check the final crop in the system preview. [Windows](https://support.microsoft.com/en-us/windows/experience/personalization/change-the-desktop-background-in-windows) · [iPhone](https://support.apple.com/en-us/102638) · [Pixel](https://support.google.com/pixelphone/answer/7289143?hl=en-gb)

For a moving view, keep the page open and press `H` or select the crossed eye. Tap the picture or press `Tab` or `Esc` to return. `F` toggles full screen when supported. With reduced motion enabled, start movement manually. **Scene → Eco** lowers the rendering cost. Without WebGL, the four viewpoints and three lighting presets remain available as stills, including cropped PNG export.

Platform help checked 28 December 2026. These are instructions for an optional user action. No application was installed, system wallpaper changed or hardware phone tested as part of the build.

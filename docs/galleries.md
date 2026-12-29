# Project galleries

## Tapping during a moving close-up

In a phone-sized Edge session, a quick horizontal pan could keep moving after the finger lifted. The next tap reached the fit button as a touch sequence, but the browser sometimes omitted its click. On 28 December 2026 this reproduced on 16 of 19 attempts where the zoomed image was ready. The desktop keyboard and mouse paths worked.

The viewer now accepts a short, single-finger release on the same visible button and cancels that tap's default action before activating the button. A drag, a second finger or a cancelled contact hands control back to the browser. The image surface retains its own zoom and pan gestures. [Gallery tests](../tests/gallery.cjs) simulate the missing click and verify the scale control, arrows, thumbnail rail and close action once each. The design follows the [Touch Events event sequence](https://www.w3.org/TR/touch-events/) and [pointer cancellation guidance](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html). The mobile tests use browser touch emulation.

## Looking through the collection

On [Priehrada](https://ivan-beneda.vezen.chatgpt.site/?p=priehrada&lang=en), open **Gallery**, jump to image nine and zoom in on the shot reflected at the crane’s eye. On [Meshledger](https://ivan-beneda.vezen.chatgpt.site/?p=meshledger&lang=en), compare the geometry under a wheel in the wireframe view. The captions are available in English and Slovak.

In [Vetrisko](https://ivan-beneda.vezen.chatgpt.site/?p=vetrisko&lang=en), views 10 and 11 keep the same narrow browser frame. Once the rib opens, the directions for the light give way to a thumbstick and attack buttons. View 13 compares the two journeys in the field journal. The last four images show the consequences. All 41 images were taken again in 1.3.0. All 41 pairs now show the chosen language in the game. The 32 landscape pairs come from Windows. Four portrait pairs use Windows at 768 × 1280 and the other five use touch emulation in Edge at 390 × 844. The [game notes](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/docs/LIGHT.md) distinguish the Windows portrait layout from touch emulation in the browser.

For [Výjazd](https://ivan-beneda.vezen.chatgpt.site/?p=vyjazd&lang=en), the first three images show two routes, their cost in driving time and a different way to fit the streetlight repair. Each language has 18 views of version 1.2.0, including five phone layouts. The stills follow the three-visit plan. The [film](https://ivan-beneda.vezen.chatgpt.site/?watch=vyjazd-plans-en&lang=en) follows the four-visit alternative. All jobs and the town of Javorov are fictional. The [dispatch test](../tests/dispatch.cjs) opens each still through the portfolio before comparing the plans.

[Atlas obcí](https://ivan-beneda.vezen.chatgpt.site/play/atlas-obci/?lang=en&view=peers&id=SK0233500011&from=2015&to=2025&metric=change&band=25&within=national&peer=SK0217506745) has 19 views in each language. Nitra's position relative to similar cities changes with the baseline. In Terchová the 2025 share aged 65 or over stays at 17.66% even as the group changes from 103 peers to 116. The [worked example](https://github.com/Ivan-Beneda/atlas-obci/blob/948bcb6e5b5845e1956ac79e2a7cc1a5e5aaae75/docs/CALCULATIONS.md) explains how peers enter and leave. Four portrait captures show the year slider, the initial count, the two middle cities and the preview before applying a new period.

Data © ŠÚ SR, [om7101rr](https://statdata.statistics.sk/public/api/dc/opendata/cube/dataset/om7101rr) and [om7052rr](https://statdata.statistics.sk/public/api/dc/opendata/cube/dataset/om7052rr). Boundaries © GKÚ Bratislava, [ZBGIS](https://www.skgeodesy.sk/geoportal/zbgis/na-stiahnutie/). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This independent application selects and normalizes aggregate records, converts the boundary geometry and calculates the displayed values. The [method](https://github.com/Ivan-Beneda/atlas-obci/blob/948bcb6e5b5845e1956ac79e2a7cc1a5e5aaae75/docs/METHOD.md) records the source snapshot and its limits. Both projects used Codex for research, implementation, bilingual text, tests and captures.

[Medzník](https://ivan-beneda.vezen.chatgpt.site/?p=medznik&lang=en) has 21 views in each language. Compare the optical view with the next image, the map. The target becomes a search area on the far shore. The last five come from [Windows 1.0.1](https://github.com/Ivan-Beneda/medznik/releases/tag/v1.0.1). Find the blue winch at 259.63°, check the intersection on the map, open the testimony, climb to station C in winter and return to the field phone for the decision. [Frame Lab](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=medznik&lang=en) shows the related timing experiment, including the first bearing at A and its immediate successor.

## Controls

| Intent | Pointer or touch | Keyboard |
| --- | --- | --- |
| Open a particular capture | Select its thumbnail under **About the project** | Tab to the thumbnail and press Enter |
| Go to a neighbouring image | Use the previous or next button, or swipe sideways at 1× | Left or Right |
| Jump to one end | Use the thumbnail strip on a wide display | Home or End |
| Examine a detail | Click or tap the detail | Z |
| Adjust magnification | Use the two magnifiers | + or − |
| Move around an enlarged image | Drag the image or scroll | Shift with any arrow key |
| Fit the whole image | Tap the enlarged image or the scale readout | 0 or Z |
| Close and return to the opener | Use the close button | Escape |

The starting scale fits the image to the viewing area. Each step from 1× to 8× is relative to that size. The next image starts at 1×. Browser shortcuts with Ctrl or Command pass through. The images never advance on a timer.

## What loads

[The manifest](../lib/screens.js) records a key and a pair of captions for each screenshot. The original catalogue covers and a few older screenshots have shared paths. An independent WebP thumbnail under `public/thumbs/` lets the detail page show up to three previews. The [viewer](../app/Screens.jsx) requests the selected full-size image when it opens. The [film player](../app/Film.jsx) pauses a playing clip and cancels a pending film load when the viewer takes over. A failed transfer can be retried without leaving the dialog.

A desktop thumbnail strip gives direct access to every image. Smaller screens reserve that space for the picture and retain the directional buttons. The image counter and current caption share one polite live region. Closing the dialog returns focus to the button that opened it.

### The image archive

The first three full-size images of every project and all thumbnails travel with the website. For 571 other full-size views the [build](../vite.config.ts) verifies the byte length and SHA-256 digest before leaving the file out of the deployment. Every original also remains in this repository. Together those 571 images account for 88,857,254 bytes before packaging.

The [Worker](../worker/gallery.js) accepts exact image paths from a [list pinned to one commit](../lib/mirrored-captures.js). It fetches the image without forwarding the viewer’s query, cookies or headers, rejects redirects and checks the length and digest again before serving WebP. The viewer can display the local thumbnail while waiting or after an error. Replacing a listed image requires a new verified entry or a return to the local build.

The [archive checks](../tests/gallery-mirror.test.mjs) cover damaged data, a failed connection, other methods, conditional requests and unlisted paths. With a built Worker running at the address in `QA_BASE`, run `node --test tests/served-gallery.cjs` to compare each delivered image with its source. See [Cloudflare fetch options](https://developers.cloudflare.com/workers/runtime-apis/request/) and [Web Crypto in Workers](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/).

### Finding the middle value

[Frame Lab](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=nanite&point=S1.1080.gpu.2&lang=en) has 25 captures in each language. Open the ledger after the first Nanite chart. The highlighted second row is a reader selection. The underlines show which run supplies each GPU median. The [Slovak](../public/screens/frame/ledger.webp) and [English](../public/screens/frame-en/ledger.webp) views come from the same actions, with no imported files. The [recorder](../scripts/record-frame-lab.cjs) checks the selected row, the source of each median and the result for S4 before moving to the game.

### Localized screens

The gallery uses the same keys in both languages. Amber Circuit, Atlas obcí, Copperwake, Dielňa, Dvorná, Economy Lab, Frame Lab, Kolobeh, Loop Deck, Medzník, Montio, Pathsmith, Prestup BK, Priehrada, Protisvit, Solstice Drift, Vetrisko and Výjazd have separate English captures. The viewer normally appends `-en` to the project folder. Cover images can also live at the root. [Checks](../tests/field-work.cjs) open each workshop and studio frame through the catalogue in both languages. Descriptive captions follow the visitor's language even when the underlying capture is shared.

[Priehrada](https://ivan-beneda.vezen.chatgpt.site/?p=priehrada&lang=en) has 22 views per language. The English set comes from [Godot 4.7.2 running version 1.3.0](https://github.com/Ivan-Beneda/priehrada/tree/v1.3.0). On 29 December 2026 four images with English controls in the Slovak sequence were replaced with captures from the Slovak run. These captures remain in this repository. The winch, anchor line, crane and postal stamp are distinct stages in the route.

[Copperwake](https://ivan-beneda.vezen.chatgpt.site/?p=copperwake&lang=en) has eleven views per language from the [Unreal 5.9 Windows build](https://github.com/Ivan-Beneda/copperwake/tree/v1.2.0). The ring flight and helmet close-up have no text and use the same file. The other nine English images show the same stops as the Slovak sequence, with the game's own English interface. The player reached the stops in separate runs, so the flight counters need not match.

[Amber Circuit](https://ivan-beneda.vezen.chatgpt.site/?p=amber-circuit&lang=en) opens inside the A79. The next images show the 79 gate and the crew at work. Compare the 12-litre order on the pit wall with the completed service, then inspect the same bay on the overhead map. All 19 images have separate English and Slovak captures. [Browser checks](../tests/night-six.cjs) open each image, enlarge the pit stop, return to the garage and start a race.

[Kolobeh](KOLOBEH.md) shows a scheduling decision in nine views per language. The phone view comes from an actual narrow browser window. The final image is a rendering of the one-page handover record printed from the app. A separate [width check](../scripts/check-kolobeh-widths.cjs) covers both the two-column overview and the narrow layout with separate availability and handover views.

### Four sequences from the working builds

- [Economy Lab](https://ivan-beneda.vezen.chatgpt.site/?p=economy-lab&lang=en) has 20 views per language. Follow the close call from round 60 to 61. The player ledger shows why a second purchase misses the deadline for pair 152. A separate example uses the Quarry preset.
- [Montio](https://ivan-beneda.vezen.chatgpt.site/?p=montio-workflow&lang=en) has 16 per language. In M-002 the €145 sale and €110 commissioning claim add up to €255. A repeated ID changes one field. Swapped values change two. A second example with €470 belongs to a different journal. All device codes, receipts and amounts are fictional.
- [Prestup BK](https://ivan-beneda.vezen.chatgpt.site/?p=prestup-bk&lang=en) has 13 per language. Look for the transfer at Pri sade, the changing arrival time at Most SNP and the remaining minute after walking between stops. Examples with a D prefix use a separate practice network.
- [Solstice Drift](https://ivan-beneda.vezen.chatgpt.site/?p=solstice-drift&lang=en) has ten per language, including two portrait views. A practice round shows a reflection 0.17 seconds before impact. In a separate duel, each pilot faces a different swarm. A dashed curve traces the exhibition pilot’s score.

The timetable replay uses [IDS BK](https://www.idsbk.sk/system/open-data/) sources retrieved on 28 December 2026 for scheduled service on 4 January 2027. The route diagram, times and predicted transfers include adapted city service data from [Dopravný podnik Bratislava, a. s.](https://www.arcgis.com/home/item.html?id=aba12fd2cbac4843bc7406151bc66106) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The regional listing did not specify a licence at the time of review. The source archives are not redistributed. All delays are hypothetical. This is an independent, AI-assisted exercise.

The [share-image builder](../scripts/previews.mjs) also selects the appropriate capture when a project link is sent in English. For Vetrisko, Priehrada and Amber Circuit it uses the shot from the featured route. The generated images are separate from the playable build and the gallery thumbnails.

### Mountain Cottage

The two scenes have separate start and enlarge buttons. The October 2026 images are still accessible in the gallery. The nine new images come from [Blue Hour](../projects/blue-hour/README.md), including two portrait views. Inspecting either scene does not start the renderer or connect to the external sunset site.

[Browser checks](../tests/blue-hour.cjs) follow the same route as a visitor. They open the full image and return focus, start the winter scene, move to the next viewpoint and download a real PNG. They check the image dimensions and metadata, stop the scene and start it again. The embedded frame follows height changes from that frame's own window and origin. This keeps the camera controls visible after rotation. The desktop, phone layout and no-WebGL layout ran in Edge on Windows. The phone checks use emulation.

## Adding a capture

1. Reproduce the screen with a clean profile and fictional data. Keep the original framing and check every readable field. Inspect QR destinations and hidden metadata. Leave out personal contact details, local paths, private files, notifications and account or session credentials. Keep original credit lines and record the source.
2. Choose a real program state that explains something the cover cannot. Save a clean WebP under `public/screens/<project>/<key>.webp` and add a concrete caption in each language to [the manifest](../lib/screens.js). Use `cover` to reference the catalogue image. Route names and shared exceptions are defined in the same file.
3. Run `node scripts/thumbnails.mjs` from the repository root. Inspect the strip at narrow and wide sizes. The first three thumbnails have a combined budget of 150,000 bytes. A single thumbnail must be under 65,000 bytes.
4. Update the expected capture count in [the asset tests](../tests/screens.test.mjs) when the set changes. They check catalogue coverage, file structure, captions and the thumbnail budget. The asset checks complement a visual review of every screenshot.
5. If the share card changes, update [its description](../lib/previews.js) and run `node scripts/previews.mjs`. Inspect the result at messaging-app size. Titles and descriptions should make sense when viewed separately from the interactive page.

## Finding your place

With a hardware keyboard on a narrow screen, open **Menu** and press Tab. The page links follow the trigger. Escape closes the list and returns focus to the button. On the catalogue, press the slash key, type **medznik** and press Tab and Enter. Use the first skip link on the detail to bypass the header. Tab once to **Back to projects**. A single activation returns to the selected card with the search intact.

In the 29 December 2026 check the open English menu extended 51 CSS pixels past the edge of a 320 pixel viewport. At widths from 381 to 418 the last letter of **Projects** dropped onto its own line in the studio filter. The menu now stacks the links on narrow screens. The filter can take a line of its own. Moving focus to the main section no longer creates a second history entry for the same project.

See the [disclosure navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/), [skip link technique](https://www.w3.org/WAI/WCAG22/Techniques/general/G1) and [focus order guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). Run the [navigation checks](../tests/nav-focus.cjs) in both languages with `node --test tests/nav-focus.cjs`. They use Edge keyboard input, touch emulation and layout measurements. No physical phone or screen reader was involved.

## Reproducing the checks

After [local setup](../README.md#running-locally), leave the local server running. In a separate shell with Playwright and a browser installed, run the following from the repository root.

```sh
node --test tests/screens.test.mjs tests/catalogue.test.mjs
node --test tests/gallery.cjs tests/studies.cjs tests/blue-hour.cjs
```

Set `CHANNEL=msedge` to use Microsoft Edge. Use `QA_BASE` for a different local port. The [browser checks](../tests/gallery.cjs) cycle every image in both languages across nine viewport sizes. They check fitted and enlarged geometry, caption text, keyboard navigation, focus restoration, simulated touch, landscape rotation, load failure and media interruption. The cottage study loads its original public WebGL scene on request and requires a connection. Touch emulation cannot establish behaviour on physical phones.

## Design references

The short path from a project to its demo, screenshots and source follows [ScreenSkills guidance on presenting games work](https://www.screenskills.com/starting-your-career/building-your-portfolio/build-your-games-portfolio/). The [W3C modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed focus handling. The [W3C carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) and [pointer gesture guidance](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) informed the named buttons and swipe alternatives. [Browser image loading guidance](https://web.dev/articles/browser-level-image-lazy-loading) informed the split between small previews and the active image. Reviewed in December 2026.

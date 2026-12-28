# Modrá hodina / Blue Hour

**SK** Od stopy v snehu po svetlo v podkroví. Z chodníka sa dá prejsť až k oknu, zmeniť svetlo v izbe a prispôsobiť hustotu sneženia. Vyskúšajte **Prehliadku**, zastavte pri knižnici a vo **Foto** uložte výrez na telefón. [Návod pre Windows a mobil](INSTALL.md)

**EN** Start with a boot print in the snow and follow the walk up to the window. Try the room and porch lights independently. Pause by the bookshelves, choose **Photo** and save a clean crop for a phone. [Desktop and mobile instructions](INSTALL.md)

This AI-assisted scene is an independent companion for the existing Mountain Cabin portfolio entry. It uses a new fictional house, landscape, camera path and interface. The associated archive retains its original credits, dates and screenshots.

## Run locally

Use Node.js 22.12 or newer, npm and an installed browser with WebGL 2 for the live scene. Dependencies are locked. The app ships with reviewed render assets. Blender is optional for authoring.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run test:art
npm run build
npm run serve
```

Open [the viewer](http://127.0.0.1:8088/play/blue-hour/?lang=en) or [the same-origin frame test](http://127.0.0.1:8088/frame?lang=sk). The server binds to loopback. Closing it does not affect a deployed copy. Direct file URLs do not provide the required module and fetch environment.

```sh
npm run test:browser
npm run test:layout
npm run test:tour
```

Browser checks launch a private headless Microsoft Edge session and temporary loopback servers. Set `CHANNEL` to another installed Playwright Chromium channel if required. The accelerated tests need a real WebGL 2 context and the browser’s loss simulation extension. The no-WebGL test uses a separate browser with acceleration disabled. The optional tour test waits for one real 104-second circuit and changes the viewport six times.

The build refuses to replace an existing output directory. For another build, use a fresh path with an existing parent, for example `node tools/build.cjs dist-review`. Pass the same folder to `node tools/serve.cjs dist-review`, `node tests/browser.cjs dist-review`, `node tests/layout.cjs dist-review` and `node tests/tour.cjs dist-review`.

## Controls

| Gesture or key | Result |
|---|---|
| Previous, next or `1` to `4` | Trail, front, porch or the view through the glass |
| Drag or arrows on the scene | Turn the camera within the current viewpoint |
| Pinch, `+` or `−` | Adjust the field of view |
| `R` | Return to the base viewpoint |
| `Space` on the scene | Freeze or resume all movement |
| `T` | Start or stop the 104-second walk at the current position |
| `L` | Play the 96-second dusk transition and back |
| `S` | Open scene controls, including fixed turn buttons and graphics quality |
| `P` | Photo framing, exposure, grid and PNG output |
| `H` | Show the picture without controls. Tap, `Esc` or `Tab` to return |
| `F` | Toggle full screen where available |
| `?` and `Esc` | Guide and return |

Use Tab to reach native controls. Arrow keys, Home and End work on the focused sliders. Pointer users can tap three times of day directly. Reduced motion starts paused. The camera walk and the automatic time change are always opt-in.

## Embed

Serve the contents of the build directory under `/play/blue-hour/`. Fonts, model, textures, JavaScript and stills are local. Include every file, including the two OFL notices and `notices.txt`. A same-origin frame posts `{kind: 'lab-height', value: number}` to its own origin as width changes. Match the event origin and source window before applying the value in a host. Forward full-screen permission if desired. A sandboxed host must allow scripts, same-origin content and downloads for the PNG control.

```html
<iframe
  src="/play/blue-hour/?lang=sk&amp;view=trail&amp;time=blue"
  title="Modrá hodina"
  width="100%"
  height="680"
  loading="lazy"
  allow="fullscreen"
></iframe>
```

Supported parameters are `lang=sk|en`, `view=trail|front|porch|window`, `time=sunset|blue|night` and `quality=auto|low|high|still`. The defaults are `sk`, `trail`, `blue` and `auto`. Unrecognised values revert to defaults. The program does not save state, alter history, request user accounts, play audio or collect analytics. A PNG is created only on request.

Serve JavaScript modules with a JavaScript MIME type and CSS as `text/css`. The `art/lodge.glb.gz` payload can be served as `application/octet-stream`. The client handles both gzip bytes and a binary glTF already expanded by the server. An unavailable model, unsupported renderer or missing decompressor for compressed input activates a local still.

## Scene implementation

- `tools/lodge.py` builds independent Blender geometry in metres. `tools/visibility.py` samples interior light visibility. The exported glTF contains 39 material groups. The material coordinates, interior atlas and vertex occlusion have separate channels.
- `src/land.mjs`, `src/verge.mjs` and `src/traces.mjs` create terrain, distant ridges, contact marks, trail prints, rock caps and stems. `src/forest.mjs` builds trees, chimney puffs and flakes. Distant trees and small spruce sprays use the original generated atlases.
- `src/scene.mjs` and `src/shaders` handle shading, shadow, weather, the high-detail front glass reflection and the finishing pass. `src/camera.mjs` controls projection and path interpolation. The look is physically inspired. Lighting and weather are art-directed approximations.
- `src/renderer.mjs` handles render budgets, visibility, loss recovery, on-demand stills and PNG capture. `src/state.mjs` contains the transient control logic. The app starts without any external runtime requests. Split modules include the package version in their names.

| Display | Live pixel budget | Animation target | Trade-off |
|---|---:|---:|---|
| Detail | 2.88 MP | 30 fps | Front glass reflection, 2048 px shadow map and 4× MSAA where supported |
| Balanced | 1.58 MP | 30 fps | Simplified reflection and 1024 px shadow map |
| Eco | 0.69 MP | 20 fps | Lighter terrain, trees and snowfall |
| Stills | Static | On changes | Four views, three time presets, two orientations |

Auto selects an initial tier from available device hints and width. Sustained slow rendering steps it down. A live session never requires the 24 fallback photographs to load. They are fetched individually only when needed. A restored context retains the crop, exposure and camera framing unless the visitor has changed views. Motion stays paused after recovery. No system background service runs.

## Optional asset authoring

Use a fresh output directory separate from the packaged assets. The following example assumes a new `build` folder under this project and Blender 5.3.1 on PATH. The Blender command runs as an isolated factory scene. Keep a working scene out of the process.

```sh
mkdir build
blender --background --factory-startup --disable-autoexec --offline-mode --threads 2 --python-exit-code 17 --python tools/lodge.py -- build/lodge.glb --occlusion 48 --map build/lodge.png --texels 32 --rays 12 --blend build/lodge.blend
node tools/needles.cjs build/spruce
node tools/surfaces.cjs build/maps
node tools/pack-model.cjs build/lodge build/spruce build/maps build/art
node tools/render-stills.cjs build/stills
```

The last command always renders the reviewed `assets/art` folder using the live camera and shading code in Edge. It is intentionally separate from model generation. Inspect candidate art and render all 24 orientations and lighting combinations from the selected version before updating packaged files or their hashes. Runtime GPU, Blender and encoder differences can change generated bytes. The release build verifies the existing 36 input files against `assets/SHA256SUMS`.

## Sources and scope

[Research notebook](RESEARCH.md) · [Verification](VERIFICATION.md) · [Attribution](NOTICE.txt)

- Three.js and GLTFLoader are used under the MIT licence. The build attaches their notices to `notices.txt`.
- Unmodified fonts were retrieved 28 December 2026 from Google Fonts. [Manrope](https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/Manrope%5Bwght%5D.ttf) and [Newsreader](https://raw.githubusercontent.com/google/fonts/main/ofl/newsreader/Newsreader%5Bopsz,wght%5D.ttf) include their SIL OFL 1.1 texts in `assets/type`.
- Blender, its Python procedural geometry, the original texture generators, shaders, controls, documentation and tests form the authoring workflow. The new implementation was developed with AI assistance. No third-party model, photographic scenery, sound sample or soundtrack is included.

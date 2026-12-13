# Interactive model studies

Inspect the original Blender models from four games. Open a study, drag the model, select a camera angle and scrub the pose. Selecting a surface opens its material record. **Only this material** frames every part with the chosen finish, even if those parts would be outside the current detail view.

**Po slovensky** otvor model s parametrom `lang=sk`. Ťahaním ho otočíš a posuvníkom nastavíš polohu. Klikni na povrch alebo vyber položku v časti **Materiály**. Voľba **Len tento materiál** ukáže všetky diely s daným povrchom. Pôvodný pohľad obnovíš tlačidlom so zakrivenou šípkou.

## Viewer contract

Serve the complete flat `dist` directory at `/models/`. The page works directly or in an iframe. An example in Slovak is `/models/?model=tram&lang=sk`. English uses `lang=en`. Missing or unknown values select Pip and Slovak independently. The language link in the controls dialog reloads the same subject.

| Model | Inspect | Original project and GLB |
| --- | --- | --- |
| `pip` | Folding wing hinges, rotor, scarf and helmet | [Copperwake](https://github.com/Ivan-Beneda/copperwake) · `Content/Messenger/Courier.glb` |
| `tram` | Opposing sliding doors and a low view of the bogie | [Snowline 47](https://github.com/Ivan-Beneda/snowline-47) · `Game/rolling_stock/line47.glb` |
| `tug` | Brízka's heel, wheelhouse, towing deck and fenders | [Harbor Shift](https://github.com/Ivan-Beneda/harbor-shift) · `Web/art/tug.glb` |
| `lark` | The glider's bank, split wings and turbine iris | [Solstice Drift](https://github.com/Ivan-Beneda/solstice-drift) · `art/lark.glb` |

```html
<iframe src="/models/?model=pip&amp;lang=en" title="Pip in 3D"
        width="940" height="560" loading="lazy"
        style="display:block;width:100%;border:0"></iframe>
```

The parent chooses the viewport. The child uses the available width and height without exchanging messages. Tested sizes include 284 × 500 inside a real frame and a desktop height of 560 pixels. The stage fills the remaining space after controls. In narrow layouts, opening materials replaces the lower controls and pauses playback.

After the first draw, the body exposes `data-ready="true"` and `data-mode="webgl"`. Unsupported WebGL 2, context loss or a failed model load switches to `data-mode="fallback"` with the same ready flag, a local rendered preview and a retry button. These are static files. Serve JavaScript as a module, CSS as `text/css`, GLB as `model/gltf-binary` and WebP as `image/webp`.

## Controls

| Gesture or key | Result |
| --- | --- |
| Drag or arrows on the focused canvas | Orbit the subject |
| Two-finger pinch, focused mouse wheel, + or − | Zoom from 50% to 500% |
| Two-finger drag, Shift and drag or Shift with arrows | Pan while zoomed in |
| Home or R | Restore the camera while keeping the pose |
| Space or the play button | Start or pause motion |
| Range input | Set a pose directly, including by keyboard |
| W | Toggle visible triangle edges |
| I, the Materials button or a surface click | Select a finish and inspect the original geometry counts |
| Escape | Close the controls dialog or the materials panel |

The camera shortcuts apply only when the canvas has focus. Browser zoom gestures using Ctrl or Command remain available. No motion starts on load. Playback is explicit, suspends offscreen or in a hidden tab, and stops when reduced motion is enabled. Static views redraw only on interaction and layout changes.

## Reproduce

Use Node.js 24 or newer. The pinned versions are Three.js 0.187.0, esbuild 0.28.2 and Playwright 1.62.1. From this directory, the default project root is two levels up. It should contain the four source checkouts named after their repositories. Set `EXHIBIT_PROJECTS` to another such parent directory if necessary. Manrope and its OFL notice come from `../public/fonts` in the portfolio checkout.

```sh
npm ci
npm run build
npm test
npm run posters
npm run test:browser
npm run serve
```

The poster and browser steps use an installed Playwright Chromium browser by default. To use installed Microsoft Edge, set `CHANNEL=msedge` in the environment first. The server binds to loopback and prints the local URL. Set `PORT` to override port 4192. The browser runner creates an isolated headless profile and blocks off-origin requests.

The build checks GLB SHA-256 values before copying the four assets. If an original model changes, check its hierarchy and materials, update the digest in [tools/paths.mjs](tools/paths.mjs) and repeat the geometry and browser tests. The build reuses an existing exact dependency installation if `EXHIBIT_DEPS` points to the package directory containing its `node_modules`. Set `EXHIBIT_DIST` to change the output directory. The poster step generates transparent fallback files there and four separate 720 × 405 gallery stills under `captures/stills`. Set `EXHIBIT_QA` to change the captures directory.

## Implementation and limits

- The GLBs contain the original geometry and physical material parameters. The viewer supplies local reflections, key and rim lighting, contact shading and a projected shadow. No external texture, telemetry, browser storage, API or CDN is used. Each visit loads the requested model only.
- [rig.js](src/rig.js) evaluates the stationary-to-gliding subset of Copperwake's `art/hero/CourierPose.h`. Unreal centimetres map to the exported local GLB axes. Snowline's ten door meshes follow the signed ±0.487 local Z travel in `Game/valley.gd`. Its bogies are fixed geometry. The tug's heel and the glider's bank are viewer-controlled studies with no vehicle physics simulation.
- Counts refer to the full source GLB. The mesh count is the number of source mesh records. Vertex totals include normal and material splits. Finish names are original asset identifiers. The material panel shows the sRGB base colour and the metallic and roughness factors. The wire shader uses the actual triangle indices.
- The camera fits projected vertices to the viewport. Playback samples a common framing envelope to avoid chasing animated parts. Detail cameras and manual zoom intentionally crop the model. The isolated material view computes a new frame from visible parts.
- [Geometry tests](tests/geometry.test.mjs) check original files, rig endpoints, door groups and clip-space framing. [Browser checks](tests/browser.mjs) inspect real WebGL pixels, both languages, zoom, touch, keyboard, isolation, motion preferences, responsive layout and fallbacks. Local review used Node 24 and headless Edge on 13 December 2026.
- [LICENSE.txt](LICENSE.txt) describes the scope of the bundled third-party notices. Original models retain their source project terms. AI assistance was used for viewer implementation and test development.

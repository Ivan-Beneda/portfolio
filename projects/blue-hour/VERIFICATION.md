# Verification record

Checked 28 December 2026 on Windows using headless Microsoft Edge 159.0.4402.78, Node.js 24.22.3 and the locked JavaScript dependencies. Blender 5.3.1 authored the house in a separate factory-startup process. The tested artefact was the built, static browser distribution. The production portfolio host was outside this local verification.

## Release inputs

| Group | Files | Bytes |
|---|---:|---:|
| Model and material maps | 8 | 2,295,152 |
| Two typefaces and their OFL texts | 4 | 625,145 |
| On-demand photographs | 24 | 3,162,492 |
| HTML, CSS, modules and notices | 6 | 719,112 |
| Entire distribution | 42 | 6,801,901 |

The same 42 hashes were produced using the existing toolchain and a separate, clean `npm ci --ignore-scripts` dependency install. The install used a fresh folder and the project lock. The 36 checked-in asset digests are recorded in [the integrity list](assets/SHA256SUMS). The model is a 704,734-byte gzip file containing 39 material groups. The runtime accepts either the compressed bytes or the binary glTF returned by a decoding server.

## Checks repeated on the release

| Exercise | Result |
|---|---|
| `npm run test:art` | 36 digests, model structure, internal buffers, image headers and 24 expected photograph sizes passed. |
| `npm test` | Seven unit checks passed, covering option validation, time reversal, every camera position, motion continuity, fallback recovery, render limits, cropping and localisation. |
| `npm run test:layout` | 192 inspected states across 24 viewport sizes, two languages and four interface states. Widths ran from 320 to 1920 CSS pixels. The 16 axe-core scans at 320 and 1291 pixels reported no violations of the selected WCAG A and AA checks through 2.2. |
| `npm run test:browser` | All eight scenarios passed in Edge, including an independent session started with WebGL disabled. |
| `npm run test:tour` | A complete real-time pass covered the 104-second path, a sunset-to-night transition and six viewport changes. The test read 105 consecutive second marks including the return to zero. On this run it took 105.175 seconds of wall time, including resizing and frame capture. |

### Specific results

- The desk controls work by Tab, Escape, Space, numbered positions, directional keys and direct switching between Slovak and English. Help returns focus to its opener. The walk and light clock stayed stopped on entry. With reduced motion all movement waited for user input.
- The mobile check sent touch input through the Chromium protocol. A drag changed the viewpoint, a pinch adjusted zoom and a portrait crop survived rotation. The interface also ran at 320 px with touch actions.
- A real downloaded 16:9 PNG at Detail was 2304 × 1296 px. Repeating the capture with the thirds grid turned on produced identical bytes. Raising exposure changed the output. Eco produced a 720 × 1280 px portrait. The Screen crop retained the whole viewport aspect despite the camera panel occupying part of it.
- A forced `WEBGL_lose_context` event during a paused 4:5 capture switched to a single local photograph. The restored 3D image retained the time, crop, angle, exposure and zoom. Before and after PNG files were both 1580 × 1975. Their 180 × 120 RGB comparison had mean absolute channel difference 0.00000. Motion remained paused.
- The WebGL-disabled session loaded one matching photograph on entry. It never requested the model or its map folder. A 3D-only visit requested no fallback photographs. Separate tests exercised a malformed model, a failed photograph, explicit retries and server-side gzip decoding.
- The same-origin frame received its height after resizing across five widths. The time animation stopped when the frame scrolled out of view, then resumed. A running tour kept its position when the viewport changed.
- Browser checks rejected page errors, non-local requests, local or session storage entries and cookies. Bundled artwork is generated locally. A hosting provider can still produce its usual server access records.

## Limits

These checks cover one Windows machine and the Edge engine. Touch emulation does not establish hardware Android or iOS behaviour. The system shortcut and wallpaper instructions were checked against platform documentation. No native installation, personal wallpaper change, physical phone, screen reader or physical display calibration was tested. Automated accessibility results are partial. Frame rates, GPU context restoration and browser download handling vary by device. The photographs preserve framing choices but have fixed weather and lighting. The scene runs in a visible browser and saves static PNG files.

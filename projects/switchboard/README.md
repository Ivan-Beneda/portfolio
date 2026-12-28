# SWITCHBOARD 07

[Open the workshop](https://ivan-beneda.vezen.chatgpt.site/play/switchboard/?lang=en) · [Open the Slovak edition](https://ivan-beneda.vezen.chatgpt.site/play/switchboard/?lang=sk) · [View the original project and the companion game together](https://ivan-beneda.vezen.chatgpt.site/?p=clockwork&lang=en)

A standalone, AI-assisted workshop game for the browser. Eight fictional repair orders take a small service bench from a loose memory module to a rebuild with several independent faults. The original CLOCKWORK Unity project and its credits remain separate.

Slovenské aj anglické rozhranie. Hra beží lokálne v prehliadači. Pracuje s vymyslenou doskou SB–07 a neovláda skutočný počítač.

## Play a shift

1. Read the work order. Start the machine with **Power on** or **P**. Watch the four lamps and the meter as the power-on self-test (POST) progresses.
2. Select a part on the model, in the diagram or with **1–7**. The contact reading explains the current configuration. **X** separates the assemblies. **V** marks the connections. On touchscreens swipe horizontally across the model. The arrow controls also turn and tilt the camera.
3. Isolate the simulated machine before fitting parts. With power on, **B** opens BIOS after the graphics check. Check the detected drives and set the boot device and cooling profile. **SYS** denotes the system, **DATA** the archive.
4. **T** runs the load test. Look for 32 GB, two readable drives and temperatures within the order limit. Some customers also set a fan-speed limit. Deliver the signed result after a pass.
5. The best score is 100 per order. A distinct hint costs four points. Each change beyond the shortest repair costs three. Diagnostic checks and time are free. The Orders menu resumes a saved machine or lets you start the order over.

**Tab**, **Enter** and **Escape** navigate controls and dialogs. Focus the 3D surface before using the arrow keys. **+**, **−** and **0** zoom or restore the view. Settings can disable the key shortcuts, sound and motion, increase contrast, or switch between three levels of 3D detail and a functional 2D schematic.

## Run locally

Use Node.js 22 or newer and npm. The browser build includes the small Blender export under `models/`, so you can run it without installing Blender.

```sh
npm ci
npm test
npm run build
npm run serve
```

Open [the bench](http://127.0.0.1:5177/play/switchboard/?lang=sk) or [Missing clone in English](http://127.0.0.1:5177/play/switchboard/?lang=en&job=3). Override the port with the `PORT` environment variable.

```sh
npm run test:browser
```

This last command uses Playwright with the installed Microsoft Edge channel `msedge`. Set `CHANNEL` if another installed Chromium channel is required. The four optional selectors are `keys`, `touch`, `schematic` and `layout`. For example, `node tests/browser.cjs layout` exercises the camera, frame height, settings, controls, dialogs and responsive layout.

## Static deployment

Copy only the files produced in `dist/` to the intended static folder. The HTML, CSS, JS and Three.js license must stay together. The game has no build-time secrets, runtime API, tracking, CDN or server storage.

| URL parameter | Meaning |
| --- | --- |
| `lang=sk` or `lang=en` | Select Slovak (default) or English. |
| `job=1` through `job=8` | Open that ticket in its original state. Omit this parameter to resume the last saved arrangement. |
| `gpu=0` | Start in the schematic for this session. The same rules, grading and eight orders apply. |

The frame can run by itself or inside an iframe. When embedded it sends its own origin a `lab-height` message whose numeric `value` is the current height of `#app`. The host should verify sender and origin before changing frame height. `body[data-ready=true]` indicates initialization and `data-graphics` identifies the selected rendering mode.

Progress and preferences use the local key `switchboard07.progress.1`. A resumed machine returns with power off. Browser storage denial leaves the session playable. Case data contains no customer identifiers. No login, installation of a background service, access to the operating system or hardware telemetry is involved.

## Rebuild the model

The mesh generator was exercised with Blender 5.3.1. It refuses to run outside a background factory instance. From this project root run the following command and rebuild the browser bundle.

```sh
blender --background --factory-startup --threads 2 --python-exit-code 1 --python tools/make_bench.py
npm run build
```

The Python source creates a new scene, builds chamfered and swept geometry, recalculates normals and writes a compact gzip payload. `src/assembly.js` combines the referenced meshes into movable rigid assemblies. `src/print.js` draws the board, mat, labels and contact shading. `src/board.js` binds those parts to the camera, fan motion, switches, diagnostic lamps and projected wiring. The SVG fallback and the 3D view both read the reducer in `src/logic.mjs`.

See [research and credits](RESEARCH.md) for the distinction between real references and fictional rules, and [verification](VERIFICATION.md) for the tested environments and limits.

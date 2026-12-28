# Release verification

Local build checked on 28 December 2026 on Windows. The commands in the [README](README.md) reproduce the source and browser checks. The browser test server binds to loopback only.

## Test coverage

| Check | Result |
| --- | --- |
| Model export | Blender 5.3.1 in a background factory instance. 1,725 placed objects, 215 reusable mesh definitions, 18 rigid assemblies, 71,960 model triangles. The additional harness, work surface, labels and overlays are built at runtime. |
| Packaging | Node.js 24.22.3, Three.js 0.187.0 and esbuild 0.28.2. Four static files, 834,158 bytes for the local build. Limit enforced at 2,800,000 bytes. |
| Logic | 11 passing Node tests, including enumeration of 3,456 valid configurations for each of eight tickets. The 27,648 checks compare terminal acceptance against separate requirements and verify minimum changes. |
| Desktop | Microsoft Edge 159.0.4402.78, headless, 1280 × 720, WebGL 2, Slovak. Eight deliveries via keyboard activation and shortcuts. |
| Touch | Edge mobile and touch emulation, 360 × 780, WebGL 2, English. Eight deliveries. The resize regression also checks for a blank cold canvas after viewport captures. |
| No WebGL | Edge launched with WebGL disabled. Eight deliveries on the SVG board, 1280 × 720, Slovak. |
| Layout | Two languages and 15 widths from 320 to 1920 CSS px, testing bench, part tray and guide. Checked horizontal overflow, button edges and minimum target size. Same-origin test iframe resized at 1280 and 320 px. |
| Automated accessibility | 16 runs of axe-core 4.14.1 across selected desktop, touch and fallback states. No violations from the tested rule sets. |

The browser tests load the built HTML, CSS and JavaScript. They operate through the visible controls and keyboard. The game has no solution endpoint. The campaigns exercised the initial POST stop, unavailable firmware actions, loss of a shared drive, improper fan profile, thermal cutoff, repeat testing, all-day total of 800 points, hints, resume and restart. Requests outside the local origin cause a test failure.

The port conflict, diagnostic lamps, cambered fan blades and exploded assembly were also inspected in the running browser. A keyboard focus layer that intercepted camera buttons, a low-contrast selected switch, and a blank canvas between resizing and repainting were corrected during inspection.

## Media provenance

The portfolio captures use the running build. The 36-second example follows order 03, from the BOOT fault through both repairs and final acceptance. The capture drives ordinary pointer input and advances the animation clock at fixed intervals. Its audio is the same Web Audio graph rendered offline, including the clicks, fan sound and diagnostic signals. The 4-second silent preview uses the initial camera orbit. Both clips were decoded and checked. Slovak and English captions describe the same events.

## Limits

The fictional fault model is deterministic. Results and grades are local and unverified by any server. The game has no real diagnostic capability. The information is for play.

Mobile tests use emulation. Physical phones, Safari, Firefox, gamepads and a full screen-reader walkthrough were not tested. Automated checks cannot establish comprehensive accessibility. Verification covers the local build and a local test iframe, without claiming public deployment.

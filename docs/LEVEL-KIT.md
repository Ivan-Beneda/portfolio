# Which delivery route is cheaper?

[Open Level Kit](https://ivan-beneda.vezen.chatgpt.site/?p=editor&lang=en) · [Otvoriť po slovensky](https://ivan-beneda.vezen.chatgpt.site/?p=editor) · [Watch the 34 s recording](https://ivan-beneda.vezen.chatgpt.site/?watch=editor&lang=en)

A worker can walk around a heavy crate or spend more effort pushing it. **Try four routes** loads Crossroads with three crates on a seven-by-seven floor plan. One move is one step, including a step that pushes a crate.

| Route | Moves | Pushes | Steps without a load |
| --- | ---: | ---: | ---: |
| 01 | 17 | 9 | 8 |
| 02 | 18 | 7 | 11 |
| 03 | 20 | 5 | 15 |
| 04 | 24 | 3 | 21 |

Route 01 wins a race measured in moves. Route 04 saves six pushes at the cost of seven more moves. If each move costs one unit and a push costs one extra unit, route 02 ties route 03 at 25. Count a push as four extra units and route 04 wins outright. Try changing one wall, then compare the results again.

![The Crossroads model next to the four routes](../public/editor.webp)

## From a plan to a playable room

1. Choose a tile and press a square to paint. A tap also works. The border stays closed. Use **Undo** and **Redo** to explore alternatives. Up to 64 past edits fit in history.
2. Place one worker and between one and three crates. Each crate needs a target. A worker or crate can start on a target. Use **Validate map** to check the design. **Plan** shows the grid. **Model** uses the art from [Crate Trail](TIMBER-LINE.md).
3. Select a row, start playback and pause it. With the slider focused, Home and End take you to the start and finish. Switch to another solution to compare the work done.
4. Save the seven lines as XSB or use the playable Crate Trail link. The map in the URL can be read by anyone who receives it. Custom levels stay out of ranked scores.
5. For a route of your own, paste a recording into the LURD field. Try `ddrruuruLdddlluuRlddrruL` on Crossroads. Lowercase means walking and uppercase means pushing. Changing the first `L` to `l` must fail. A legal recording stops on the last delivery.
6. Select route 04, choose **Godot project** and unzip the download into a fresh folder. Import `project.godot` in Godot 4.7. Wait for the artwork to import and press F5. The starting map and routes are embedded in `Main.tscn`. The ZIP includes source and two sprite sheets. Install Godot separately.

![The imported scene at the last delivery](../public/screens/editor/delivery.webp)

| In the exported game | Control |
| --- | --- |
| Move or push | Arrows, WASD, on-screen pad or press an open tile or adjacent crate |
| Undo or restart | Z or R |
| Select previous or next route | Q or E |
| Play or pause a recording | Space |
| Leave the recording and resume your own position | Escape |
| Toggle sound | M |
| Focus and activate controls | Tab and Enter |

The game keeps progress in memory. Change the language or turn off movement effects from the control strip. The moving worker, crate slide and final brass strike use procedural effects. The game has no account, analytics or network dependency.

## Reading the plan

[Goal distances](../app/YardPlans.jsx) work backward from a target. A candidate crate square needs room behind it for the worker. Other crates and the worker's actual path are left out, so the numbers are **lower bounds**. A square outside one target's reach may still serve another target. A square outside every target's reach strands the crate.

A distinct target must be available to each crate. The matching test tries up to six assignments. Two crates can each be close to a useful target and still compete for that same spot. Even a valid assignment can be impossible in play, as in the pinned-pair example. The exact search checks that last case.

* [The game and server](../lib/crates.ts) search one step at a time for a shortest solution. An empty 5 × 5 interior has at most 25 × C(24,3) = 50,600 positions with three indistinguishable crates and one worker.
* [The editor](../lib/level-options.ts) visits states in order of pushes. A flood fill finds a shortest walk to the back of each push. Ending a push fixes the worker on the crate's previous square. For the same worker and sorted crate positions, a shorter arrival with no more pushes is always at least as useful. The result keeps one route for each undominated pair. Other walks can tie a displayed pair.
* [The exporter](../lib/level-export.ts) validates the routes and checks the lengths and SHA-256 digests of both scripts and both art sheets. A missing or changed template stops the download. The ZIP contains fixed file names and a CRC-32 per entry. [The Godot code](../public/level-kit) checks recordings again when opening the scene.

The editor covers classic single-cell boxes. Cableway stages, larger collections of XSB boards and simultaneous pushes are outside this format.

## Reproduce the checks

These checks used Node 24, Edge on Windows and Godot 4.7.2 stable with the compatibility renderer. Use the [repository setup](../README.md) to start the local production server. The examples below use PowerShell in the repository root with the Godot console on PATH. Choose fresh output folders.

```powershell
$env:LEVEL_CASES = '60000'
node --test tests/level-options.test.mjs
$env:LEVEL_OUTPUT = Join-Path (Get-Location) 'yard-check'
New-Item -ItemType Directory -Path $env:LEVEL_OUTPUT
node --test --test-concurrency=1 tests/yard.cjs tests/boards.cjs
$check = (Resolve-Path tests/yard-export.gd).Path
foreach ($language in @('sk','en')) {
  $game = Join-Path $env:LEVEL_OUTPUT $language
  Expand-Archive -LiteralPath (Join-Path $env:LEVEL_OUTPUT "Crate-Trail-Godot-$language.zip") -DestinationPath $game
  godot --headless --path $game --import
  godot --headless --path $game --quit-after 10
  godot --headless --path $game --script $check
}
```

The [independent oracle](../tests/level-options.test.mjs) expands ordinary moves with a 25-bit crate mask. It shares neither the push graph nor the lower-bound pruning. The checks compare the complete frontier on 16 campaign boards, six editor exercises and generated boards. Crossroads also has eight symmetry checks.

[Browser checks](../tests/yard.cjs) use a desktop keyboard and emulated touch. They play the shared puzzle, check downloads, try a broken template and recover from unavailable model art. The separate [engine checks](../tests/yard-export.gd) exercise all four recordings, interrupt playback, confirm undo, change the language and measure seven window sizes. For graphical checks, supply a fresh screenshot directory as the first user argument.

```powershell
$shots = (New-Item -ItemType Directory -Path 'yard-renders').FullName
godot --path $game --fixed-fps 30 --audio-driver Dummy --script $check -- $shots
```

The camera and key events in the film are automated. [Record the first 25 seconds](../scripts/record-level-kit.cjs) with `node scripts/record-level-kit.cjs yard-film`. Extract `yard-film/project.zip` and import it as above. [Record the last nine seconds](../scripts/record-yard.gd) with the following command. The engine writes a numbered PNG sequence and a WAV. The browser section is silent.

```powershell
$take = (New-Item -ItemType Directory -Path 'yard-native').FullName
$script = (Resolve-Path scripts/record-yard.gd).Path
$clip = (Resolve-Path yard-film).Path
Expand-Archive -LiteralPath (Join-Path $clip 'project.zip') -DestinationPath (Join-Path $clip 'game')
godot --headless --path (Join-Path $clip 'game') --import
godot --path (Join-Path $clip 'game') --fixed-fps 24 --write-movie (Join-Path $take 'game.png') --quit-after 216 --script $script
```

The capture uses the starting size of 1120 × 772. The worker makes all three deliveries in 24 arrow-key presses in the loaded scene. The tests cover emulated phone dimensions and input in Edge and desktop rendering in Godot. They do not establish native Android or iOS support.

## Design and source notes · 28 December 2026

* [JSoko on deadlocks](https://jsokoapplet.sourceforge.io/sokoban/deadlocks.html) and [solver objectives](https://jsokoapplet.sourceforge.io/help/help/solver.html) informed the distinction between counting walks and counting pushes.
* [The University of Alberta’s Rolling Stone project](https://webdocs.cs.ualberta.ca/`games/Sokoban/program.html) explains minimum-cost matching and deadlock pruning. Level Kit bounds the room to keep exact comparisons practical.
* [Tiled on tile placement](https://doc.mapeditor.org/en/stable/manual/editing-tile-layers/) and [W3C on alternatives to dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements) informed the palette and single-target controls.
* [Godot project import](https://docs.godotengine.org/en/stable/tutorials/editor/project_manager.html), [custom drawing](https://docs.godotengine.org/en/stable/tutorials/2d/custom_drawing_in_2d.html), [multiple resolutions](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html), [movie capture](https://docs.godotengine.org/en/stable/tutorials/animation/creating_movies.html) and [licence notices](https://docs.godotengine.org/en/stable/about/complying_with_licenses.html) cover the exported game and recording.
* The in-browser archive writer implements a small subset of the [ZIP specification](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT). It stores files without recompressing the WebP art.
* The [Blender models and sprites](TIMBER-LINE.md) were made for Crate Trail. Codex assisted with the art, editor, algorithms, Godot source, sound effects, capture, tests and documentation.

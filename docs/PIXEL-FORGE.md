# Pixel Forge · From wingbeat to playable character

[Draw in the browser](https://ivan-beneda.vezen.chatgpt.site/?p=pixels&lang=en) · [Watch the 28-second session](https://ivan-beneda.vezen.chatgpt.site/?watch=pixels&lang=en) · [Ember Run](https://ivan-beneda.vezen.chatgpt.site/?p=ember&lang=en)

![Six wing poses in the working editor](../public/pixels.webp)

## Try it in under a minute

1. Choose **Kingfisher**, select frame 2 and extend it twice. At 10 FPS it now stays visible for 300 ms. A full loop takes 1.2 seconds.
2. Switch on **Previous** and **Next**. The orange and blue impressions make it easier to follow the wing tip. Draw a highlight with the line tool. They disappear from your export.
3. Choose **Ember Run** in the monitor. The renderer uses the same fixed cadence as the running game. Save the frames here, follow the link below the editor, toggle **Custom character** and start a run.
4. For further editing, download the **APNG** first. The game slot retains poses only.

## Which output to use

| Output | Contains | How to use it |
| --- | --- | --- |
| Save | One strip on this device using the existing `ib.pixels` key | Load reopens the most recent strip. The game advances a pose every eight 60 Hz simulation ticks. |
| PNG | One horizontal strip, up to 128 × 16 | Slice every 16 pixels or import back into the editor. |
| APNG | 2 to 8 complete RGBA frames with individual durations | Select Import to reopen one from Pixel Forge. |
| Godot | One 4.x `sprite.tres` with textures, speed and holds | In an `AnimatedSprite2D` node choose this resource for **Sprite Frames** and play **default**. For sharp edges set texture filtering to Nearest. |

Import handles up to 512 KiB. A normal PNG is mapped to the nearest opaque swatch, with alpha below 128 turned transparent. For a timed import the decoder deliberately supports the full-frame, filter-zero, non-interlaced RGBA subset produced here. It checks lengths, CRCs, sequence numbers and the maximum inflated size of every frame. Unsupported animations are rejected instead of silently turning into one still. No drawing or imported file is uploaded.

## Editing

The board accepts a pen, touch, a mouse or a keyboard. A gesture has a single place in history. Escape or a cancelled pointer discards the preview. Shape previews come from the original pixels at the beginning of the gesture, so an ellipse can shrink without leaving marks.

| While the canvas has focus | Action |
| --- | --- |
| B, E, G, I | Pencil, eraser, bucket, eyedropper |
| L, R, O | Line, rectangle, ellipse. Mark the endpoints using Space twice. |
| M | Select opposite corners. Drag the selection to move it. Holding Alt while starting a drag leaves a copy behind. |
| Ctrl+C, Ctrl+V | Copy pixels between frames. The destination shows through transparent areas. |
| Arrows, Home, End | Move the cursor or reach opposite corners |
| Shift + arrow | Draw as you move or nudge a selected region |
| [ and ] | Select the previous or next frame |
| Ctrl+Z, Ctrl+Shift+Z | Undo and redo |

The tools and palette each have one Tab stop. Use the arrow keys to visit buttons within a group. Space activates the focused control. Opening an example, flipping, rotating, changing a hold and importing a file all pass through the same bounded history.

## Reproduce the checks

Use Node 24, Playwright and Edge with the [local production worker](../README.md) serving port 8793. The first command works without a browser. The second test group also exercises a separate character save and a real game launch.

```powershell
node --test tests/pixels.test.mjs tests/cels.test.mjs
$env:QA_BASE = 'http://127.0.0.1:8793/'
node --test --test-concurrency=1 tests/creation.cjs tests/paint.cjs tests/arcade.cjs
```

Set `QA_CELS` to an empty existing directory to keep the three exports from the browser test. The changed kingfisher loop in the test uses 11 FPS with holds of 2, 1, 1, 3, 2, 1, 1 and 1. This is separate from the 10 FPS example in the recording. The December 28 check compared all 2,048 decoded pixels and all eight durations in Godot 4.7.2 against the source poses. Pillow independently checked the PNG strip and APNG. Browser QA used an emulated phone including a cancelled touch, a short stroke immediately followed by Save, rotation, copying and pasting. It did not use physical mobile hardware.

[Recording script](../scripts/record-pixels.cjs) uses Playwright, a paused browser clock and 672 captures from the running editor and game at 24 FPS. Give it a fresh output directory. It drives actual controls without injecting game or drawing state. The silent recording has [Slovak](../public/pixels.sk.vtt) and [English](../public/pixels.en.vtt) captions.

## Design and sources

The light drawing surface, edge ticks and exposure strip keep the sprite separate from the game scene. Orange marks the preceding pose, blue the next. The timeline shows the actual hold factor rather than duplicating frames. The existing Ember sprite is reused from [the game renderer](../app/draw.js). The three new loops are [original layers of palette indices](../app/cels.js). Code, art direction, frame design, capture and documentation used AI assistance. Icons use the project's Lucide dependency. No artwork from the reference applications was copied.

The design research on 28 December 2026 covered [Aseprite’s timeline](https://aseprite.org/docs/timeline/), [onion skinning](https://aseprite.org/docs/onion-skinning/), [Godot sprite animation](https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html), [SpriteFrames relative durations](https://docs.godotengine.org/en/stable/classes/class_spriteframes.html), [PNG 3 frame controls](https://www.w3.org/TR/png-3/#11fcTL) and [keyboard navigation in toolbars](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/).

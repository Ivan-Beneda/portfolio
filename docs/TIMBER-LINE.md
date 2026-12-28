# Lesná dráha · Crate Trail

[Play in Slovak](https://ivan-beneda.vezen.chatgpt.site/?p=crates) · [Play in English](https://ivan-beneda.vezen.chatgpt.site/?p=crates&lang=en)

Two routes share one freight book. The first 16 yards teach pushing and preserve the original input format and opt-in score check. The next 16 cross a river without a bridge. Ring a bell to move a waiting porter or one crate to the other bank. Two occupied ends block that line. A second cable changes where the porter can get behind a load.

## What to try

* In the first crossing, take the cable yourself. Watch the platform at the far end before committing a crate.
* On a two-load board, match the triangle and circle to the same marks on the docks. Colour is redundant. Use a bookmark before a risky push, then compare the move count after restoring it.
* Use the arrow keys to walk or push. Keys 1 and 2 operate the bells. On touch screens, tap a reachable square to walk there without pushing. The review controls replay a finished run one press at a time.
* The local book keeps progress in this browser. The cableway does not submit scores. Blocked storage leaves the game playable for the current visit.

## Route verification

[The game model](../lib/funicular.ts) counts one press for a step, a push or a bell. Search retains the precise porter square and the two distinct load positions. Marking each visited state once in breadth-first order yields a shortest route in button presses. A backwards pass from each dock excludes cells where a push would lack a standing square. Cable links are considered in both directions. This test is intentionally optimistic about the other crate. A positive reachability result alone does not prove a solution.

The independent test search in [freight.test.mjs](../tests/freight.test.mjs) establishes the following lengths in level order.

```text
6  12   6  11   8  16  15  23
25 28  22  26  52  43  59  58
```

[The browser tests](../tests/freight.cjs) play every cableway via the public controls. They check a restored book, damaged data, a disabled store, a bookmark, modal focus and a 320 CSS pixel touch layout. The [older yard tests](../tests/boards.cjs) still exercise the first line and the editor. Tested on Edge for Windows with emulated touch. No physical phone was used.

## Making the miniature

The timber depot, cabins, banks, winches, numbered tickets and red-capped porter were built for this game. The two landscapes and transparent pieces are pre-rendered. Input, paths, replay and sound cues are live. The run shown in the film is a keyboard solution of the ninth cableway. Codex assisted with game code, modelling, layout, sound effects, capture and checks.

To regenerate artwork, use Blender 5.3.1 with factory startup and two new output directories. The scripts do not need a saved scene. Install the repository dependencies for Sharp.

```sh
blender --background --factory-startup --python scripts/depot.py -- new-render
node scripts/depot-art.cjs new-render new-output
```

The converter checks tile borders and dimensions before encoding. The two type families are [Bitter](https://fontsource.org/fonts/bitter) and [Oswald](https://fontsource.org/fonts/oswald), distributed under the SIL Open Font License. License texts are in [public/freight](../public/freight).

## Design references consulted on 27 December 2026

* [Kysuce Museum, historical forest railway](https://www.kysuckemuzeum.sk/sk/historicka-lesna-uvratova-zeleznica-hluz/). The railway setting inspired the waybill and the sense of a journey. The yards are fictional.
* [Ernest Adams on tuning puzzles](https://www.gamedeveloper.com/design/the-designer-s-notebook-tuning-puzzle-games-for-non-puzzle-gamers) informed undo, restore and optional assistance.
* [An explorable puzzle design explanation](https://www.gamedeveloper.com/design/how-to-make-a-good-puzzle---an-explorable-explanation) informed the progression from single loads to competing crossings.
* [Game Accessibility Guidelines on colour](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/) informed silhouettes on the cargo and matching dock markings.

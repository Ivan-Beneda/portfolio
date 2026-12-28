# One loop, four layers

[Otvoriť Loop Deck](https://ivan-beneda.vezen.chatgpt.site/?p=tune) · [Watch 53 seconds](https://ivan-beneda.vezen.chatgpt.site/?watch=tune&lang=en) · [Download the players · 24 kB](https://github.com/Ivan-Beneda/portfolio/releases/download/loop-deck-players-v1.0.0/Loop-Deck-Players-1.0.0.zip) · [Browse the source](../tools/LoopDeck)

![Four levels selected on the real Loop Deck instrument](../public/tune-en.webp)

## Ako to vyskúšať

1. V [editore](https://ivan-beneda.vezen.chatgpt.site/?p=tune) zvoľ **Ostrovy** a stlač **Prehrať**. V skúške vrstiev vyber prvú úroveň. Zapamätaj si, ako znie samotný podklad.
2. Pridaj bubon, potom melódiu a nakoniec činel. Zníž počet vrstiev uprostred taktu. Ostatné nástroje držia rytmus. Ak niektorú stopu v mriežke stíšiš, stíchne v každom takte aj pri exporte.
3. Klikni na **Uložiť**. V tom istom prehliadači otvor [Ember Run](https://ivan-beneda.vezen.chatgpt.site/?p=ember). Zapni **Vlastnú hudbu** a **Vrstvy podľa hry**. V kampani rozsvieť prvý lampáš. Presne vtedy sa pridá bubon.
4. V [Luna Drift](https://ivan-beneda.vezen.chatgpt.site/?p=luna) zapni rovnaké dve voľby. Zachyť obidva signály v prvom lete a dostaň sa k pristávacej ploche. Posledná vrstva zaznie až pri zostupe.

**Na prenos do vlastnej hry potrebuješ dva rozdielne balíky.** V editore zvoľ **Štyri vrstvy · ZIP**. Tento súbor nechaj zabalený. Potom stiahni [zdrojový kód prehrávačov](https://github.com/Ivan-Beneda/portfolio/releases/download/loop-deck-players-v1.0.0/Loop-Deck-Players-1.0.0.zip) a rozbaľ ho. Podľa [slovenského návodu](../tools/LoopDeck/README.md#po-slovensky) si vyber priečinok pre svoj engine. Pôvodný ZIP so slučkou ostáva v zariadení. Na ďalšiu úpravu si z neho odlož `pattern.json`.

## Try the same beat at three different points in a game

[Open Loop Deck](https://ivan-beneda.vezen.chatgpt.site/?p=tune&lang=en). Choose **Islands**, start playback, then select only the first layer. Add the other three without stopping. Save the loop. Enable **Custom music** and **Adaptive layers** in either game in this browser.

| What changes | [Ember Run](https://ivan-beneda.vezen.chatgpt.site/?p=ember&lang=en) campaign | [Luna Drift](https://ivan-beneda.vezen.chatgpt.site/?p=luna&lang=en) first survey |
| --- | --- | --- |
| The lower three notes play | Start running | Start the descent |
| The kick joins | Light one lantern | Pick up one signal |
| The upper three notes join | Light a second lantern | Collect both signals |
| The hat completes the arrangement | Light the last lantern | Approach the surface with both samples |

The score modes use elapsed quarters of a run or the lander's height. The layer selector changes which parts you hear. A speaker control mutes a track across the whole song. Only the mute is part of the arrangement saved or exported.

| Two lanterns | Final approach |
| --- | --- |
| ![Two lights active in Ember Run](../public/screens/tune-en/lanterns.webp) | ![Luna Drift approaching the landing site](../public/screens/tune-en/approach.webp) |

- Arrow keys move through the eight rows and sixteen steps. Home and End reach the edges of a row. Space toggles a step. Shift + Space starts or stops from the grid.
- **Tap** estimates the tempo. Row tools shift or reverse just that row in this bar. Undo and redo retain up to 50 edits. On a small screen, page through the same sixteen steps.
- To carry a pattern to a different browser, export JSON and import it there. No account is involved. Keep a file copy before clearing local storage.

## Make the sum audible

The [renderer](../lib/music.ts) uses one sample count for all four stems. Before rounding, it finds the largest positive and negative subtotal at each sample. This bounds every combination of active stems. A single scale factor leaves 1 dB of headroom and an allowance for rounding. The reference mix is then the integer sum of the four quantised PCM streams. Adding a separately limited or normalised drum track would break the equality.

The [browser player](../lib/loop-mix.ts) starts all four sources on the same audio clock at the same offset. A change targets gain on the affected channels with a 38 ms time constant. Within about 114 ms the gain has covered 95 percent of the distance. The source position keeps advancing even on a silent part. The new linear sum changes the sound slightly compared with the earlier soft-clipped mix. Existing saved patterns use the same local format.

| Inside [the export](../lib/loop-export.ts) | Use |
| --- | --- |
| `bed.wav`, `kick.wav`, `lead.wav`, `hat.wav` | Four aligned mono tracks, 44.1 kHz, signed 16-bit. Keep the leading and trailing silence. |
| `mix.wav` | Reference or standalone playback. Playing this over the four stems doubles the level. |
| `pattern.mid` | Pitched and drum events with timing. A MIDI instrument supplies its own sound. |
| `pattern.json` | Load back into the editor to continue editing. |
| `README.md` | Track order, sample count and duration for this export. |

A bank is a stored ZIP containing these eight members in a fixed order. The [engine readers](../tools/LoopDeck) check both headers, member names, byte ranges, CRC and PCM layout before accepting a bank. They read samples in memory. Keep the original ZIP as downloaded. Repacking or changing the audio format can prevent loading. A source folder for each engine is in the [player kit](https://github.com/Ivan-Beneda/portfolio/releases/download/loop-deck-players-v1.0.0/Loop-Deck-Players-1.0.0.zip). Its SHA-256 is `b743e2c54b5ac12b278430eee51e9fe27dfbff48e2c6d632b77af9afcc021523`.

## Repeat the engine checks

The [quick start in Slovak and English](../tools/LoopDeck/README.md) shows how to add a player to an existing game. The following steps reproduce the separate test projects. Work on a copy of the kit and use a bank you created in the editor.

From the folder with `Checks`, `Godot`, `Unity` and `Unreal`, choose an unused output path. The Python script checks the reference mix, builds four independent raw PCM sums and writes nine negative tests. The damaged fixtures are only for these checks.

~~~sh
python Checks/fixtures.py Loop-Deck-92.zip Fixtures
~~~

### Godot 4.7.2

~~~sh
godot --headless --path Godot --script check.gd -- "/absolute/path/to/Fixtures"
~~~

The [test](../tools/LoopDeck/Godot/check.gd) mixes actual synchronized playback in blocks of 479 frames. Each reference repeats the source in a single uninterrupted stream. The comparison caught an error on the sample at a wrap. Each WAV in the player now has one copy of its first sample just past the loop boundary. The repeat interval still has the original length. For the second rate, use another copy of this test project with `driver/mix_rate=48000`.

### Unity 6000.7.1f1

Create an empty, dedicated Windows test project with the built-in audio module. Leave the game project closed for this check.

1. Copy `Unity/LoopDeckPlayer.cs` and `Checks/Unity/LoopDeckCheck.cs` into Assets. Copy `Fixtures/Loop.zip` to `Assets/Resources/Loop.bytes`. Set the output to stereo at 48 kHz.
2. Save an empty scene with one GameObject holding an AudioListener and a LoopDeckCheck. The [optional editor script](../tools/LoopDeck/Checks/Unity/PrepareLoop.cs) does this in a fresh project using Unity Pipeline. For that path, put it in `AgentScripts` outside Assets and run `PrepareLoop.Create` through `unity command script run` after recompiling.
3. Build the scene as a 64-bit Windows player. Run the program with its full fixture path.

~~~text
LoopCheck.exe -batchmode -nographics -Fixtures="C:/Example/Fixtures" -Bank=Loop
~~~

The [check](../tools/LoopDeck/Checks/Unity/LoopDeckCheck.cs) renders the four sources on the left and a reference on the right. It compares AudioClip readback before listening to the rendered channels. The four sources share one scheduled start. Changes follow the audio DSP clock, which can run at a different speed to the editor's visual frames. Two initial wraps are followed by changes from four layers to one, three, two and four. The steady-state tolerance is 0.0002.

### Unreal Engine 5.9.0

Put the valid bank in `Unreal/Content/LoopDeck/Loop.zip`. Use the included `LoopMonitor.uproject` in a clean folder and build the `LoopMonitorEditor` target in Development for Win64. The [commandlet](../tools/LoopDeck/Unreal/Source/LoopMonitor/LoopDeckCheckCommandlet.cpp) drives the runtime component with a rendered block size that changes between 1 and 1,024 samples.

~~~text
UnrealEditor-Cmd.exe "C:/Example/Unreal/LoopMonitor.uproject" -run=LoopDeckCheck -Fixtures="C:/Example/Fixtures" -unattended -NullRHI -NoSound -NoAnalytics -NoLiveCoding
~~~

The commandlet requests buffers directly from the sound generator. It compares stable levels to an independent clock based on the absolute output frame. The fade checks require finite samples within range. Only the [runtime plugin](../tools/LoopDeck/Unreal/Plugins/LoopDeck) belongs in a game project.

## Recorded checks on 28 December 2026

All three readers received the same four exports. Two came from desktop and phone-sized Edge sessions at 92 BPM. The other two exercised the duration limits, one bar at 180 BPM and four bars at 60 BPM. Each accepted bank was also used to generate nine invalid cases, including a bad checksum and valid checksums over invalid WAV headers.

| Path | Observed result on Windows |
| --- | --- |
| Python, independent WAV decoding | The four stems summed to the reference exactly for all 7,577,516 positions in 30 exports. The peak over all 15 non-empty subsets was 20,186 on a signed 16-bit scale. |
| Godot, headless | 9,798,400 frames at 44.1 kHz and 10,664,928 at 48 kHz. Largest difference at a stable level was below 0.00000012. |
| Unreal, editor commandlet | 49,315,504 mono samples at 44.1, 48 and 96 kHz. Maximum observed difference at a stable level was below 0.00000008. |
| Unity, standalone 64-bit player | 8,178,688 stereo frames rendered at 48 kHz. Sample sums in the source clips were exact. Maximum measured channel difference after settling was 0.0001918674. |

These figures come from offline renderers and engine test code. They do not measure loudspeaker output, Bluetooth latency, console performance or a packaged Unreal game. The mobile cases used Edge emulation. No physical phone or screen reader was involved. Browser layout checks covered 726 combinations, with 30 separate automated accessibility scans. A manual accessibility review remains useful.

In a running local copy of the portfolio, [the browser tests](../tests/stems.cjs) exercise transport, export, the original storage format, keyboard and touch, and both games. Run `node --test tests/stems.cjs` with `QA_BASE` set to the local URL and `CHANNEL=msedge`. The [recording script](../scripts/record-loop.cjs) also has a `check` mode for the actions used in the film. Use an unused output directory.

## Design notes and sources

The interface, player code, tests and edit were developed with AI assistance. This update kept the existing editor patterns and synthesis workflow. The test bank is supplied by the user of the editor. The player source ZIP contains no music. No interface art or audio was taken from the references.

- [Apple’s live loop guide](https://support.apple.com/en-gb/102117) and the [Ableton MIDI editor manual](https://www.ableton.com/en/manual/editing-midi/) informed track selection, preview and transport. A speaker switch acts across bars while a row edit stays in the visible bar.
- The [W3C grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) and [target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) informed one tab stop inside the grid, directional keys and paging on narrow screens.
- The [Web Audio specification](https://www.w3.org/TR/webaudio/) and [audio scheduling guide](https://web.dev/articles/audio-scheduling) informed the common audio clock. The [MIDI Association](https://midi.org/standard-midi-files) and [McGill WAVE reference](https://www.mmsp.ece.mcgill.ca/Documents/AudioFormats/WAVE/WAVE.html) cover the exported formats.
- The implementation uses [Unity PlayScheduled](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.PlayScheduled.html), [Godot AudioStreamSynchronized](https://docs.godotengine.org/en/stable/classes/class_audiostreamsynchronized.html) and [AudioStreamWAV](https://docs.godotengine.org/en/stable/classes/class_audiostreamwav.html), plus [Unreal CreateSoundGenerator](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/AudioMixer/USynthComponent/CreateSoundGenerator). The engine versions and limits of the tests are listed above.

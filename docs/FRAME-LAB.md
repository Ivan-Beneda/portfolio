# Frame Lab · At the mirror and on the lakeshore

[Compare two Medzník surveys](#medzník--po-dlhej-snímke) · [Read the bearing study in English](#comparing-observations-under-a-frame-cap)
[Ukladanie a odchod z hry](#dve-verzie-medzníka) · [Saving and closing the game](#two-releases-and-two-different-clocks)

[Open the first spike](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=protisvit&lang=en) · [Watch the walkthrough](https://ivan-beneda.vezen.chatgpt.site/?watch=frame&lang=en) · [The October Nanite series](../BENCHMARK.md) · [The December capture protocol](https://github.com/Ivan-Beneda/protisvit/blob/23afa49036d13189280e8fc2516803df6c098594/Docs/FrameTime.md)

![A 75-step window at the first mirror. Three spikes coincide with screenshot requests.](../public/frame.webp)

### Čo sa stalo v kroku 248?

V átriu Protisvitu si testovací ovládač vyžiadal obrázok pri zrkadle. Záznam pre tento krok ukazuje 188,20 ms. Ten istý krok druhého behu bez uloženia obrázka trval 9,23 ms. Čas GPU sa medzi nimi zmenil o približne 0,05 ms. Keby sme sa pozerali len na GPU, veľký rozdiel by sme prehliadli.

V [slovenskej verzii](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=protisvit) prejdi na ďalšie dva zábery. Preklikni oba behy a zmeň dvojicu z A na B. Pri prechode do zimnej záhrady najprv vidno plán a potom dianie v sále. Obrázok označuje miesto požiadavky v simulácii. Z pohľadu do grafu nemožno určiť, koľko času trvalo samotné čítanie z GPU, kompresia alebo zápis na disk.

Pôvodné merania bakalárskeho projektu NaniteBench sú z 9. októbra 2026. Aplikácia ich ukazuje oddelene od pokusu s Protisvitom z 28. decembra 2026. Vlastné CSV sa spracuje v prehliadači.

### Ako čítať tabuľku

Otvor [druhý beh pre S1 pri 1080p](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=nanite&point=S1.1080.gpu.2) a rozbaľ **Jednotlivé behy a metodika**. V každom stĺpci nájdi podčiarknutú hodnotu. Pri plnom modeli ju nájdeš v druhom riadku, pri Nanite a LOD v treťom. Čas GPU aj čas snímky porovnávame cez medián priemerov jednotlivých behov. Pri prechode z LOD na Nanite klesol čas GPU z 1,551 na 1,274 ms a čas celej snímky vzrástol z 2,290 na 3,257 ms. Na vytlačenom liste sa dá kliknúť na názvy metrík. QR kód obnoví zvolený pohľad.

### Reading the two experiments

The October series compares geometry in UE 5.7.4. [Highlight run two](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=nanite&point=S1.1080.gpu.2&lang=en) and expand the ledger. Its underlined times come from three independently sorted columns. In S1 at 1080p, the median of the five GPU averages decreases while the median of the five frame averages increases. [Measurement notes](../BENCHMARK.md) describe the source, aggregation and machine.

The December study uses UE 5.9.0 in editor game mode. Three pairs follow a scripted route through six halls. Each file spans 3,178 steps. The simulation advances by a fixed amount per step. The CSV Profiler measures elapsed host frame time separately. Match runs by step, because their elapsed times diverge.

| Atrium step | Pair A with a PNG request | Same step without a PNG request |
| ---: | ---: | ---: |
| 248 | 188.2040 ms | 9.2337 ms |
| 251 | 191.8427 ms | 8.7888 ms |
| 267 | 184.2998 ms | 5.0395 ms |

Across all three pairs, all 123 marked frames exceeded the 60 FPS budget with screenshot requests. One corresponding frame exceeded it without them. The comparison includes menus and transitions. It describes these runs on this computer. The regular Windows game does not request these automatic screenshots.

[Six numeric traces](../public/timings) contain 19,068 rows. Each of the 123 images comes from a matching request in a capture-enabled run. The same image serves as a positional reference for the comparison run. [Image generation script](../scripts/frame-shots.cjs) accepts three reviewed directories of actual screenshots. [The walkthrough](../scripts/record-frame-lab.cjs) uses browser controls and viewport crops of the built app. No raw profiling metadata is shipped.

### Select a range

- Drag horizontally over the chart or use the slider. On the focused slider, the arrow keys move one sample, the square brackets visit markers, plus and minus zoom and zero restores the full run.
- Choose a frame budget. An episode groups consecutive frames strictly longer than 1,000 divided by the target FPS. The list sorts episodes by the sum of milliseconds beyond the budget. A single high spike and a long stutter can rank differently.
- The plot keeps minima and maxima in each horizontal bin. Statistics and exported values use every sample in the selection. P95 and P99 use the nearest rank, the median averages the centre pair for even counts, and FPS is 1,000 divided by the mean duration in milliseconds.
- CSV preserves the selected frame numbers and target. SVG saves a chart. The Perfetto option exports a local [Chrome Trace JSON file](https://perfetto.dev/docs/getting-started/other-formats) with one sequential track for each selected run. Each track starts at zero. Frame arguments carry the source row and available timing values. The CSV files cannot locate overlapping GPU or CPU events on an absolute timeline.

### Check the first window independently

Keep pair A at the initial 212–286 window and export to Perfetto. Run this query with [Trace Processor](https://perfetto.dev/docs/analysis/trace-processor) on the downloaded JSON.

```sql
SELECT p.name AS capture, COUNT(*) AS frames, SUM(s.dur) / 1000000.0 AS total_ms
FROM slice AS s
JOIN thread_track AS t ON s.track_id = t.id
JOIN thread AS th USING (utid)
JOIN process AS p USING (upid)
WHERE s.category = 'FrameLab'
GROUP BY p.name
ORDER BY p.name
```

With Trace Processor v60, the browser export returned 75 frames per track. Capture A spanned 1,054.2488 ms and Capture B spanned 500.5678 ms. To identify a single frame, use `extract_arg(s.arg_set_id, 'args.frame')`. Time values in JSON use microseconds. The SQL result converts from nanoseconds.

### Inspect a local recording

Open **My data** and select one or two files. The browser reads up to 24 MiB per file, with 2 to 100,000 rows of positive durations no longer than 60,000 ms each. A worker handles parsing when available. Imported data stays in memory. Exported numeric files omit executable names, file paths, process IDs and free text. For a minimal example, save these rows as UTF-8 CSV.

```csv
FrameTime,GPUTime,GameThreadTime
9.50,6.40,3.10
19.25,8.10,5.50
22.75,9.20,7.00
10.00,6.90,3.80
```

At 60 FPS, the middle two samples form one incident. The [parser](../lib/trace-data.ts) also accepts one duration per line, [PresentMon](https://github.com/GameTechDev/PresentMon/blob/main/README-ConsoleApplication.md) intervals for one process and swap chain, [Unity CPU frame durations](https://docs.unity3d.com/ja/6000.0/ScriptReference/FrameTiming-cpuFrameTime.html) and compatible CSV Profiler tables including expanded trailing headers. Compare like metrics. A CPU duration and the time between presents measure different things. For actual event ordering use a native capture such as [Timing Insights](https://dev.epicgames.com/documentation/unreal-engine/timing-insights-in-unreal-engine).

Run `npm test` and `node --test tests/trace-tools.cjs` with `QA_BASE` set to the running site. The latter exercises keyboard and emulated touch, files with invalid values, local-only import and real downloads.

The analysis tool, Protisvit experiment, automated checks and documentation were made with AI assistance. The October data retains its [original attribution](../BENCHMARK.md).

## Medzník · po dlhej snímke

[Spustiť porovnanie](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=medznik) · [28-sekundová ukážka](https://ivan-beneda.vezen.chatgpt.site/?watch=frame-pacing) · [Hra pre Windows](https://github.com/Ivan-Beneda/medznik/releases/tag/v1.0.0)

Stlač **Maximum A**. Pri prvom zápise smeru na západnom brehu sa čas medzi snímkami predĺžil na 52,66 ms. Prejdi o jeden krok doprava. Ďalší interval trval len 14,16 ms. Za tieto dva kroky uplynulo spolu 66,82 ms, približne toľko, koľko by pri pravidelných 30 snímkach za sekundu trvali dva kroky po 33,33 ms. Priemer za celý beh preto výkyv neukáže.

V prvom behu presiahlo 40 ms šesť intervalov, v druhom desať. Šípky pod grafmi prechádzajú miesta, na ktorých hranicu prekročili oba behy. Pri 40 ms ich je šesť. Pri 50 ms ostane len prvé zameranie. Všetkých šesť spoločných miest sa zhoduje s použitím klávesu E. Z týchto dvoch tabuliek sa nedá zistiť, koľko času zabral zápis na disk.

V [šiestich ďalších behoch](https://github.com/Ivan-Beneda/medznik/blob/dadf07440f63d25df6179f734f99d9cade651643/Docs/Checkpoint.md) sme preto sledovali aj samotné ukladanie. Tri z nich používali pôvodnú hru. V troch meracia kópia zaznamenala čas osemnástich zápisov. Ich medián bol 5,22 ms. V najdlhšom intervale série pritom hra vôbec nezapisovala.

![The first bearing from A, selected on both traces.](../public/screens/frame/single.webp)

### Comparing observations under a frame cap

[Open Medzník in Frame Lab](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=medznik&lang=en) · [Game source and measurements](https://github.com/Ivan-Beneda/medznik/blob/v1.0.0/Docs/Timing.md) · [Download A](../public/timings/pacing-1024x576-q1.csv) · [Download B](../public/timings/pacing-1440x810-q2.csv)

On **29 December 2026**, two scripted runs in the Windows release replayed the same sixteen autumn shots on one PC with DX12, once per setting. The two files each contain 1,679 game-thread intervals. A shot starts with four unreported frames after settling. The first retained frame has index 4. No pixels were read back for these timings. Loading, fast travel between shots and the later winter sequence are outside this comparison. The related game stills come from a different recording.

| Reading | A · Medium, 1024 × 576 | B · High, 1440 × 810 |
| --- | ---: | ---: |
| Median | 33.33 ms | 33.33 ms |
| P95 | 33.53 ms | 33.55 ms |
| P99 | 33.75 ms | 34.16 ms |
| Maximum | 52.66 ms | 51.88 ms |
| Strictly over 40 ms | 6 | 10 |
| Strictly over 50 ms | 3 | 2 |

Both clocks include waiting at a 30 fps cap. The engine can compensate for one late interval by shortening the next. At station A, the two successive values measured in run A are 52.65850 and 14.16370 ms. Resolution and quality changed together, so neither effect can be isolated. The data cannot establish uncapped throughput, GPU time or what reached the display. [Epic’s profiling guide](https://dev.epicgames.com/documentation/unreal-engine/introduction-to-performance-profiling-and-configuration-in-unreal-engine) and the [PresentMon capture guide](https://github.com/GameTechDev/PresentMon/blob/main/README-CaptureApplication.md) describe other measurement points.

The [follow-up study](https://github.com/Ivan-Beneda/medznik/blob/dadf07440f63d25df6179f734f99d9cade651643/Docs/Checkpoint.md) covers six separate launches at 1024 × 576. Three ran the released build. Three timed file operations in a separate build. Those three logged 18 completed saves, with a median of 5.219 ms. The longest interval across all six runs took 63.972 ms with no write and no scripted interaction. This limits what the original timing coincidence can tell us. The [tables and reproducible checks](https://github.com/Ivan-Beneda/medznik/blob/dadf07440f63d25df6179f734f99d9cade651643/Docs/Checkpoint.md#dáta--data) stay separate from the two input files above.

**How to read the graphs**

The axes use the same vertical limits, with the actual endpoints labelled. Time is in milliseconds. Observation order runs from left to right. A gap separates shots, so a change of scene never draws a line between two unrelated samples. A matching pair uses both `take_id` and `frame`. Move by a sample with the arrow keys or the **−1** and **+1** buttons. Select one shot for a closer look. Changing the count threshold leaves both traces intact.

The median averages the two central values for even sample counts. P95 and P99 use the observation at one-based rank `ceil(n × p / 100)`. With fewer than 100 values P99 therefore returns the maximum. [NIST outlines alternative percentile conventions](https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm). The numeric table, labelled slider and matching text values are alternative paths through the visual comparison. See the [WAI notes on complex images](https://www.w3.org/WAI/tutorials/images/complex/) and [tables](https://www.w3.org/WAI/tutorials/tables/).

**Check the example**

Run `node --test tests/survey-timing.test.mjs`. With `QA_BASE` set to the running site, `node --test tests/survey-timing.cjs` also checks both interface languages, the downloads, a deliberately edited response, offline export and the link back from the film. The chart verifies the published SHA-256 digests and rejects missing or reordered observations before pairing. The combined CSV has columns `take_id,frame,medium_ms,high_ms`. Use the two original files for the single-trace importer.

The [28-second recording](../public/frame-pacing.mp4) comes from an automated Edge session against a local production build. [The recorder](../scripts/record-pacing.cjs) works at 24 fps and keeps the plots, controls and table in the same crop. The clip has no audio. The [Slovak](../public/frame-pacing.sk.vtt) and [English](../public/frame-pacing.en.vtt) descriptions explain the two consecutive readings and the threshold change. The new comparison and tests were developed with Codex assistance. The game uses modified [DMR 5.0 © ÚGKK SR](https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Dve verzie Medzníka

[Ukladanie](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=checkpoint) · [Nasledujúci krok](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=checkpoint&point=1.9.1) · [Menu](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=pipeline&point=B1.140) · [36-sekundová ukážka](https://ivan-beneda.vezen.chatgpt.site/?watch=frame-saving)

V zábere 9 odčítaj trvanie kroku so stlačením E a posuň výber o jeden krok. V prvej dvojici meraní kleslo trvanie intervalu z 52,19 na 33,15 ms. Nasledujúci interval sa predĺžil zo 14,68 na 33,28 ms. Pri porovnaní len jedného stĺpca sa druhá zmena ľahko prehliadne.

Pri všetkých 12 porovnaniach so zápisom bol krok so stlačením E kratší. Súčet deviatich krokov v každej dvojici sa však zmenil o menej ako štvrť milisekundy. Čísla zahŕňajú aj čakanie pri limite 30 snímok za sekundu. V záberoch 6 a 14 sa dá rovnaké tlačidlo skúsiť bez zápisu. [Údaje a postup](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Saves.md) opisujú aj overenie starej pozície.

V časti **Menu** vyber A1 a potom A2. Pri rovnakom nastavení trvalo ukončenie procesu po uzavretí záznamu 67,141 s a 1,228 s. Pod grafom sú aj počty zostávajúcich požiadaviek na prípravu grafických stavov. [Podrobné meranie](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Pipeline.md) vysvetľuje poradie behov a neistotu pri prvom spustení.

## Two releases and two different clocks

**1. What changes around a save?** The [release comparison](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=checkpoint&lang=en) pairs A1 with B1, then A2 with B2. The Windows builds ran in A1, B1, B2, A2 order on one PC. A is version 1.0.0, B is 1.0.1. Both ran offscreen with DX12, medium settings, 1024 × 576, a 30 fps cap and no frame capture. More than one implementation detail changed. The timings include waits.

Four runs of 1,679 observations provide 3,358 pairs at matching positions in the same 16 shots. The closer view follows six saves and two controls in both pairs of runs. Each window starts two steps before E and ends six steps after it. Download all 144 matched rows from the view. [The release notes and raw traces](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Saves.md) document the checkpoints.

| Median across the twelve saves | 1.0.0 | 1.0.1 |
| --- | ---: | ---: |
| Interval with the input | 48.54 ms | 33.35 ms |
| Next interval | 18.22 ms | 33.32 ms |
| Total for all nine intervals | 300.00 ms | 300.03 ms |

The median of the twelve paired reductions at E is 15.18 ms. Computing the change within each pair before taking the median matters. Each nine-step total changed by less than 0.25 ms. Compare with [a phone interaction without a write](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=checkpoint&point=2.6.0&lang=en).

**2. How long did the program remain open?** [Inspect the second run of A](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=pipeline&point=A2.exit.zoom&lang=en). The menu experiment uses two separate instrumented builds of the 1.0.1 code. A and B here select the earlier and later global shader precaching settings. The second series adds internal timers. Treat run names as local to each experiment.

The exit measurement starts when the diagnostic journal closes and ends when the launcher detects process exit. It includes polling delay. A1 still had 3,824 active graphics requests at the last reading. A2 had none. Their measured tails were 67.141 and 1.228 seconds. The tests did not restore identical cache states between launches. See [Epic’s notes on PSO precaching](https://dev.epicgames.com/documentation/unreal-engine/pso-precaching-for-unreal-engine) and the [exact run order and clocks](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Pipeline.md).

At [step 140 of B1](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=pipeline&point=B1.140&lang=en) the gap reached 159.73 ms. B2 recorded 33.30 ms there. Two more gaps appeared at steps 153 and 155 in B1. The later instrumented runs did not reproduce them. Their cause remains open. Use the menu CSV for the seven selected intervals in each of eight runs, with the exit value repeated for each run.

**Check an observation.** The save links encode the pair, shot and relative step. The menu links encode the run, measurement and optional exit zoom. Arrow keys move within the selected group. Exact values remain available in text. See [WAI guidance for radio groups](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) and [complex images](https://www.w3.org/WAI/tutorials/images/complex/).

Run `node --test tests/save-timing.test.mjs tests/menu-timings.test.mjs`, then `node --test tests/survey-timing.cjs` with `QA_BASE` set to the preview. [The loader](../lib/survey-load.js) checks the source bytes before [the save comparison](../lib/save-timing.ts) and [menu analysis](../lib/menu-timings.ts) use them. The browser test replaces an input to check that an edited series leaves no mixed chart. The interactive views, recording and tests were built with Codex assistance.

# Frame Lab · At the mirror

[Open the first spike](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=protisvit&lang=en) · [Watch the walkthrough](https://ivan-beneda.vezen.chatgpt.site/?watch=frame&lang=en) · [The October Nanite series](../BENCHMARK.md) · [The December capture protocol](https://github.com/Ivan-Beneda/protisvit/blob/23afa49036d13189280e8fc2516803df6c098594/Docs/FrameTime.md)

![A 75-step window at the first mirror. Three spikes coincide with screenshot requests.](../public/frame.webp)

### Čo sa stalo v kroku 248?

V átriu Protisvitu si testovací ovládač vyžiadal obrázok pri zrkadle. Záznam pre tento krok ukazuje 188,20 ms. Ten istý krok druhého behu bez uloženia obrázka trval 9,23 ms. Čas GPU sa medzi nimi zmenil o približne 0,05 ms. Keby sme sa pozerali len na GPU, veľký rozdiel by sme prehliadli.

V [slovenskej verzii](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=protisvit) prejdi na ďalšie dva zábery. Preklikni oba behy a zmeň dvojicu z A na B. Pri prechode do zimnej záhrady najprv vidno plán a potom dianie v sále. Obrázok označuje miesto požiadavky v simulácii. Z pohľadu do grafu nemožno určiť, koľko času trvalo samotné čítanie z GPU, kompresia alebo zápis na disk.

Pôvodné merania bakalárskeho projektu NaniteBench sú z 9. októbra 2026. Aplikácia ich ukazuje oddelene od pokusu s Protisvitom z 28. decembra 2026. Vlastné CSV sa spracuje v prehliadači.

### Reading the two experiments

The October series compares geometry in UE 5.7.4. Every dot represents a run. S1 at 1080p shows a shorter median GPU time for Nanite and a longer median frame time. Select an individual run to see how much it differs from the median. [Measurement notes](../BENCHMARK.md) describe the source, aggregation and machine.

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

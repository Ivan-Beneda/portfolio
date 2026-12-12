# Frame Lab data notes

[Explore the measurements](https://ivan-beneda.vezen.chatgpt.site/?p=frame&lang=en)

The data comes from the main visible-window series of Ivan Beneda’s NaniteBench project, captured on **9 October 2026**. The project is related to his bachelor’s work at UCM in Trnava. This release contains rounded aggregate measurements only. It excludes machine paths, capture IDs, full traces and draft academic documents.

## Measurement design

The source comprises 120 distinct process runs. Four scenes × three geometry variants × two display resolutions × five repetitions. Each run captured 12,000 frames. The first 6,000 warmed up the scene and the next 6,000 form the measured window. The separate pilot and diagnostic runs are excluded.

The machine used an Intel Core Ultra 9 275HX and an NVIDIA GeForce RTX 5090 Laptop GPU with driver 617.42. Unreal Engine 5.7.4 ran in Direct3D 12 using the GeometryVisibleHUDLightGridHZBOff profile, TAA at 100% resolution, VSync and Lumen disabled. The comparison measures engine throughput under those conditions. It does not measure end-to-end display latency or predict the performance of other games.

## Reading the data

[measurements.json](lib/measurements.json) contains the selected columns of the original per-run summary. Times are in milliseconds, rounded to six decimal places.

| Field | Meaning |
| --- | --- |
| s | S1 high detail, S2 low poly, S3 occlusion, S4 leaf cards |
| v | N Nanite, L conventional LODs, R full source geometry |
| w | 1920 × 1080 or 2560 × 1440, identified by width |
| i | Repetition within a configuration, from 1 to 5 |
| f | Mean engine frame time in one run |
| g | Mean GPU time in one run |
| p | 99th percentile of frame times in one run |

[Frame Lab](app/FrameLab.jsx) filters by scene and resolution, then takes the median of the five selected per-run values. Each comparison uses conventional LODs as the denominator. The P99 view is a median of run-level percentiles. Local imports use nearest-rank P99 on the supplied trace and calculate average FPS as 1,000 divided by mean frame duration.

## One result worth checking

In S1 at 1920 × 1080 the median of mean GPU times falls from 1.551 ms for LODs to 1.274 ms for Nanite. The median of mean frame times increases from 2.290 ms to 3.257 ms. These measurements show why GPU time alone cannot establish overall throughput. Isolating the cause would require additional CPU, render-thread and GPU profiling on the same workload.

See also Epic’s [Nanite technical details](https://dev.epicgames.com/documentation/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) and [performance profiling guide](https://dev.epicgames.com/documentation/unreal-engine/introduction-to-performance-profiling-and-configuration-in-unreal-engine).

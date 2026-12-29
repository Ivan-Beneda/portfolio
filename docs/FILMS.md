# Two cuts for two questions

Updated 29 December 2026.

The [studio screening](https://ivan-beneda.vezen.chatgpt.site/studio/en/) answers “how does it play?”. Select a game to see its input and result, then follow the project link to the playable edition or Windows build. The [home page](https://ivan-beneda.vezen.chatgpt.site/?lang=en) pairs games with practical tools. Its **Showreel** button opens a 60-second film. Under **Chapters**, the timestamp seeks and the adjacent arrow opens the corresponding project.

## What appears in the studio film

| Start | Game and recorded action | Source recording |
| --- | --- | --- |
| 0:00 | Copperwake. Pip banks left towards the second lantern. | [The Whale Trail](../public/copperwake-whale.mp4) |
| 0:06 | Tideglass. Preview and water all 25 tiles. | [Orchid Court](../public/tideglass.mp4) |
| 0:12 | Vetrisko. A cut from the village to an encounter in the pass. | [Wind and brass](https://github.com/Ivan-Beneda/portfolio/blob/fe1bc59af9a4045f883b5552b9cb108431a25622/public/vetrisko.mp4) |
| 0:18 | Snowline 47. The last bridge before Dolinky. | [Dawn](../public/snowline-dawn.mp4) |
| 0:24 | Šachta. Ride the cart and stop the guard. | [The fourth voice](../public/sachta.mp4) |
| 0:30 | Priehrada. The escorts shield the core. | [Night Watch](../public/priehrada-night.mp4) |
| 0:36 | Bellwood. Collect stars and change the light. | [Paper theatre](../public/bellwood.mp4) |
| 0:40 | Solstice Drift. Break through under an eclipse. | [Meridian](../public/solstice-drift.mp4) |

These are excerpts of automated gameplay sessions. The editor discards the original game soundtracks. Chapter labels and the progress rule sit below the frame to preserve the HUD. At 44.5 seconds a separately drawn cableway animation replaces the final clip. Neither the closing animation nor the QR is part of a game.

## The one-minute edit

| Start | Source | Action |
| --- | --- | --- |
| 0:00 | [Amber Circuit](../public/amber-circuit.mp4) | Overtake on the opening straight. |
| 0:06 | [Atlas Forge](../public/atlas-forge.mp4) | Hold a spark for one extra tick and switch to a walk. |
| 0:12 | [Star Atlas](STAR-ATLAS.md) | Three angle measurements reveal Cygnus. The file is keyed to the Numerion project page. It shows the separate web game. |
| 0:18 | [Trnky](../public/Trnky.mp4) | A fictional city shift ends with an award of 30 tokens. |
| 0:24 | [Šachta](../public/sachta.mp4) | Align the lock and raise the cabin. |
| 0:30 | [Montio simulation](https://github.com/Ivan-Beneda/portfolio/blob/fe1bc59af9a4045f883b5552b9cb108431a25622/public/montio-workflow.mp4) | A sample claim, a review and a simulated payout. |
| 0:36 | [Výjazd](../public/vyjazd.mp4) | The crew leaves for the underpass. |
| 0:42 | [Réžia](../public/rezia.mp4) | Four departments confirm and the clock starts. |
| 0:48 | [Skyweave](../public/skyweave.mp4) | The plane descends from the snowline to a lake. |
| 0:52 | [Copperwake](../public/copperwake-whale.mp4) | Pip lights the third lantern. |
| 0:56 | Portfolio | Animated closing credits and link. |

The browser sessions use only sample data, with no real customers, children, payments or registration codes. The application recordings are silent. Their caption tracks describe state changes. The longer films use a new instrumental score generated with Sound, edited to 48 and 60 seconds. The titles, final illustration, gameplay, tools and production code were developed with AI assistance. Historical project credits remain on the respective project pages.

The two edits use the [source set at the screening release](https://github.com/Ivan-Beneda/portfolio/tree/fe1bc59af9a4045f883b5552b9cb108431a25622/public). For a frame-accurate rebuild point `REEL_INPUT` at that revision’s public directory. The longer in-game recording on the [Vetrisko project](https://ivan-beneda.vezen.chatgpt.site/?watch=vetrisko&lang=en) was updated for [1.1.0](https://github.com/Ivan-Beneda/portfolio/blob/f04b8c92bb1c1271cb536dd517a2699871fa376f/public/vetrisko.mp4) and again for [1.2.0](../public/vetrisko.mp4), after the studio edit. The demonstration in that edit comes from 1.0.0. The [expanded Montio recording](../public/montio-workflow.mp4) follows the receipt checks added after this edit.

The [Kurzovňa day-map recording](https://ivan-beneda.vezen.chatgpt.site/?watch=kurzovna&lang=en) is a silent 28-second UI session. Prices are historical. The [live browser test](../tests/day-map.cjs) verifies that the six-hour window on a 390 px phone and the full 24-hour desktop view both export 192 hourly slots.

Nine project-card clips were re-encoded as silent H.264 loops at their original frame rates and durations. FFmpeg resizes each video using Lanczos scaling. Those loops are small hover previews. The gallery and the videos on the screening page use separate assets.

## Reproduce the checks

1. Serve the production build on loopback with the local migrations applied. Run `node --test tests/reels.cjs` and `node tests/studio.cjs`. Set `PORT=8793` for the screening test if that is the server port. The catalogue test checks all ten chapter links and both caption tracks at 320, 390, 844 and 1440 CSS pixels. Use `CHANNEL=msedge` with an installed Edge browser. A simulated touch viewport does not establish physical-device support.
2. Run `node scripts/record-workflows.cjs NEW_FOLDER` against the local production server on port 8793 to capture fresh workflow sessions in Edge. The tool refuses nonlocal HTTP requests. It uses ordinary controls, logs their timing and reads state from the interface. Atlas Forge uses a 30 Hz browser clock. For the server-backed demos a wall clock and 12 Hz capture avoid accelerating the browser relative to the server. Export the sequential JPEGs with the frame rate in each capture log, convert to 30 fps and discard audio. Keep captures and working files outside version control.
3. For an optional recut use FFmpeg with libx264, Node 24, and the optional package `@napi-rs/canvas` 1.2.1. From this repository, run `node scripts/film-edit.cjs studio NEW_FOLDER SCORE.wav` or change `studio` to `portfolio`. Supply a 60-second WAV you have permission to use. The original source WAV and generation metadata are excluded from this repository. The films use [Manrope and IBM Plex Mono](../public/fonts) under their included OFL terms, the portfolio mark, and [uqr](../public/play/minitrnava-lab/uqr-LICENSE.txt) for the public URLs. Each render goes into an empty output folder. The optional fourth argument `proof` renders only the titles and closing artwork.
4. To inspect the two render folders, install optional `jsqr` and run `node scripts/inspect-films.cjs STUDIO_FOLDER PORTFOLIO_FOLDER`. It locates chapter changes from consecutive pictures and decodes each QR at several sizes. The reviewed versions passed at widths from 320 to 1280 pixels. This check uses decoded video frames, not a physical camera.
5. The screening page is bilingual HTML built by [studio.mjs](../scripts/studio.mjs). Both language pages and their caption tracks share the same edit points. The mobile cut uses the same 1,440 frames as the main cut. The offline archive embeds both caption tracks so they can be opened from disk.

## Watch a project without starting its engine

[Open the video library](https://ivan-beneda.vezen.chatgpt.site/?watch=vetrisko-light&lang=en) or link to a single take, such as [The Whale Trail](https://ivan-beneda.vezen.chatgpt.site/?watch=copperwake-whale&lang=en) or [a dispatch run](https://ivan-beneda.vezen.chatgpt.site/?watch=vyjazd&lang=en). Each `watch` link has server-rendered metadata. The player starts paused. A programme entry opens the recording first. **Open project** goes to the working build or its release page. Filter the list without interrupting playback. Within the programme use Up, Down, Home or End to move between titles and Enter to select one. The video itself keeps its native keyboard controls.

The language switch keeps the take. Both caption files are available and the page language selects the default. Changing the take cancels a pending download, pauses any loaded video and releases its blob URL. The complete file is requested on **Play recording** to make seeking work on a host without range support. Where a smaller first-party copy exists the original is optional. GitHub-only recordings are marked with their size before playback. The client requests those files without credentials or a referrer and checks them against the digest stored in [films.js](../lib/films.js). The programme shows the two separate browser games Star Atlas and SWITCHBOARD 07 under their own names. Neither recording is footage of the archived Unity game.

The implementation follows [W3C guidance on media player controls](https://www.w3.org/WAI/media/av/player/) and [web.dev on video loading](https://web.dev/articles/lazy-loading-video). We checked [reflow at 320 CSS pixels](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and the [size and spacing of interactive targets](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Those checks and automated scans do not replace testing with a physical phone or assistive technology.

### Catalogue images

The title cards use a smaller WebP made from the corresponding capture. Large high-density displays can request the original. The detail gallery is unchanged. The introductory landscape still loads first. This applies [responsive image selection](https://web.dev/articles/serve-responsive-images) and [browser lazy loading](https://web.dev/articles/browser-level-image-lazy-loading). Run the following after any cover change with Node 24 and sharp 0.35.4 available.

```sh
node scripts/catalogue-cards.cjs --write
node scripts/catalogue-cards.cjs
node --test tests/collection-media.test.mjs
```

On 28 December 2026 the 46-project set had 30 recordings across 24 project pages. At 390 × 844 CSS pixels in fresh Edge profiles with a scale factor of one and reduced motion, reported resource transfers through 740 ms after initial fonts and eager images were ready changed from 2,528,394 to 817,999 bytes. The local 1440 × 940 run went from 2,707,886 to 1,140,915 bytes. These measurements omit the HTML document and cover the initial view only. They are snapshots of a local production build. Different devices, cache state, hosting and the browser's prefetch distance will change the result.

Run `node --test tests/cinema.cjs` with `QA_BASE` set to the preview URL. Set `CINEMA_ALL=1` for the network pass. It plays every recording, compares runtime with its programme entry, checks the active caption language and seeks into an actual cue. The regular pass follows the keyboard, changes filters and orientation, tests cancellation and checks that browsing never loads the game or downloads a movie. [The workbench test](../tests/workbench.cjs) separately exercises the SWITCHBOARD 07 repair loop and storage in isolated profiles.

## Three more recorded workflows

- [Pixel Forge](../public/pixels.mp4) runs for 28 seconds. [The capture script](../scripts/record-pixels.cjs) draws on the second pose, exports a timed animation and launches Ember Run with that character. A clean browser profile starts with the original palette.
- [Meshledger](../public/meshledger.mp4) runs for 33.25 seconds. The web inspector moves from the wheels of Rook 06 to the printed labels and channel previews on Relay R18. The two GLB pairs ship with the project.
- [Montio](../public/montio-workflow.mp4) runs for 35 seconds. It starts at the receipt desk and ends with a corrected statement copy. All device codes, actions and amounts belong to the simulation.

These are silent Edge captures with separate Slovak and English captions. The updated per-project recordings are pinned to [their source commit](https://github.com/Ivan-Beneda/portfolio/commit/a38c779cb5b5a24eec2da46015c1d3d5a40a5fa2). The player verifies each file before using it. The game and tools work independently of the recordings.

## An appointment, a quote and a translation

Three [silent recordings](https://github.com/Ivan-Beneda/portfolio/tree/bd9bf0867cb5b209aefbcdcde74420590159b170/public) follow an action to its result. [Dvorná](../public/dvorna.mp4) moves an active reservation and keeps its countdown. [Dielňa](../public/dielna.mp4) compares two materials before changing the time and discount on a separate draft. [Ink Trail](../public/ink-trail.mp4) carries two story editions from the browser into the Windows reader. The studio, client details and quotes are fictional. All three have Slovak and English subtitle tracks.

## Four experiments with time and cost

These silent recordings follow real browser controls. Open the corresponding lesson from the project page to change the inputs. The [integration tests](../tests/crossings.cjs) try all four experiments in Slovak and English.

| Film | Duration | What to look for |
| --- | --- | --- |
| [Prestup BK](../public/prestup-bk.mp4) | 29 s | How a missed bus changes the time of arrival. The regional examples use timetables for 4 January 2027, including adapted Bratislava schedules from DPB, a. s. under CC BY 4.0. Delays are simulated. [Data and terms](https://github.com/Ivan-Beneda/prestup-bk) |
| [Rozpočet Trnavy](../public/rozpocet-trnavy.mp4) | 29 s | Eight groups explain the difference between the revised transport budget and actual spending in a [City of Trnava export](https://github.com/Ivan-Beneda/rozpocet-trnavy) from 12 December 2026, adapted under CC BY 4.0. The export covers one organisation. |
| [Pathsmith](../public/pathsmith.mp4) | 39 s | Opening a bridge eight ticks sooner reduces the convoy’s terrain cost. The last arrival stays at tick 45. [Replay the C++ experiment](https://github.com/Ivan-Beneda/pathsmith). |
| [Orbit Workshop](../public/orbit-workshop.mp4) | 36 s | Timing the launch can close the gap at arrival. A second burn also matches velocity. [Model and numerical checks](https://github.com/Ivan-Beneda/orbit-workshop/blob/main/docs/transfer.md). |

## A student equipment desk

[The 29-second recording](../public/vydajna.mp4) follows a partial return at the counter. A camera with intermittent signal also has a later booking. The desk locates a replacement and keeps the existing appointment. The browser edition has no soundtrack. [Open the exercise](https://ivan-beneda.vezen.chatgpt.site/play/vydajna/?lang=en&demo=return) and [compare the two builds](https://github.com/Ivan-Beneda/vydajna/blob/main/docs/VERIFICATION.md).

The standalone project uses synthetic records and an in-memory shift. The QR in the gallery opens the exercise from its starting point. The original PožičajMi coursework retains its own credits and files.

## One beat on the ground, two flights above it

[Loop Deck](https://ivan-beneda.vezen.chatgpt.site/?watch=tune&lang=en) follows the same two bars through 18 seconds in the editor, 25 in Ember Run and 10 in Luna Drift. Watch the second lantern light up, then listen for the upper voices. The jump and landing sequences complete their opening missions. The [capture script](../scripts/record-loop.cjs) uses Playwright, a controlled frame clock and the actual editor and game controls. It renders the browser's audio graph into a mono offline context. The 1,325 picture frames run at 25 fps. The edit adds 4.5 dB of uniform gain to the captured audio before AAC encoding. It contains no added score. For the exported files and engine players, see the [Loop Deck notes](LOOP-DECK.md).

From the repository root with Edge available, set `QA_BASE` to the URL of a local build. Use a fresh output directory for each run. Run `node scripts/record-loop.cjs Take check` to exercise the action sequence, `node scripts/record-loop.cjs Frames record` for the JPEG sequence and signed 16-bit 48 kHz mono stream, or `node scripts/record-loop.cjs Stills photos` for both gallery languages.

[Vetrisko 1.2](https://ivan-beneda.vezen.chatgpt.site/?watch=vetrisko&lang=en) cuts from the market to the pass, then follows Ada back into the valley. [Over the mill](https://ivan-beneda.vezen.chatgpt.site/?watch=vetrisko-landing&lang=en) shows a continuous final approach. Both use frames and stereo sound from the Windows game with scripted input. See the [editing and flight checks](https://github.com/Ivan-Beneda/vetrisko/blob/v1.2.0/docs/FLIGHT.md#files-and-recordings). The original films are 1,440 × 810 and 1,600 × 900. Playback on the site starts at 960 × 540 and can switch to the [pinned source files](https://github.com/Ivan-Beneda/portfolio/tree/ae1a95b14a12e277cdc61efd1deb469df2b03039/public).

## A second light · Vetrisko 1.3.0

A glassblower and a ferry operator each have half of a clasp. In [the new recording](../public/vetrisko-light.mp4), Ada fits both pieces together and goes to the kiln. The light bends across three panes. During the third stage of the fight the camera stays with the action for 291 consecutive frames. The last shot hints at one possible outcome.

The [edit](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/Checks/Footage.py) uses 1,162 frames from the Windows 1.3.0 build at 30 fps with scripted input and its original stereo audio. [Slovak](../public/vetrisko-light.sk.vtt) and [English](../public/vetrisko-light.en.vtt) each have thirteen captions. Eight in each track specify a height to keep the controls legible. The [smaller copy](../public/editions/vetrisko-light.mp4) runs at 960 × 540 and the source at 1440 × 810. A separate [five-second preview](../public/vetrisko-light-loop.mp4) has no audio.

[Play notes and tests](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/docs/LIGHT.md) explain the lamp choice, the earlier saves and both versions of the encounter controls. [Credits](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/CREDITS.md) cover the extensive assistance of OpenAI Codex and the existing OpenAI Sound score. The two flight recordings above retain their original 1.2 footage.

## Two design decisions

[Economy Lab](../public/economy-lab.mp4) takes 36 seconds. The browser compares upgrade policies on matched bonus rolls. With two upgrades allowed and round 60 as the deadline, 959 of 1,200 simulated players reach the goal in the first sample. One additional success would meet the chosen 80% target. Change the round or repeat the experiment with the [independent Python runner](https://github.com/Ivan-Beneda/economy-lab). A result depends on the selected seed.

[Level Kit](../public/editor.mp4) takes 34 seconds. The first 25 follow the editor as the playback switches between a floor plan and a model. After downloading the project, the last nine show the same three crates in Godot 4.7.2. The worker takes 24 steps and pushes once per crate. The closing footsteps, wooden slides and single brass strike come from the game. [Recreate both takes](LEVEL-KIT.md#reproduce-the-checks) with the browser and engine scripts.

## Two evenings at the cottage

[Blue Hour](https://ivan-beneda.vezen.chatgpt.site/?watch=cabin&lang=en) follows a winter walk from the path to the window. The [33-second recording](../public/cabin.mp4) comes from the running browser scene at 1280 × 720, 24 frames per second. It has no audio. At 19 seconds the viewfinder closes to a 3:2 crop. The guide lines and menus stay out of the downloaded picture. [Scene files and checks](../projects/blue-hour/VERIFICATION.md) describe the separate still-image fallback. The original October sunset remains available by selecting **Golden evening** in [Mountain Cottage](https://ivan-beneda.vezen.chatgpt.site/?p=cabin&lang=en).

## The Last Mailboat and a dispatch shift

[The Last Mailboat](https://ivan-beneda.vezen.chatgpt.site/?watch=priehrada-mail&lang=en) follows the patrol from the mail depot to the upper lake. The 38-second edit contains the choice at the lift, the fight against the crane and one of the two endings. Both the [1080p recording](../public/priehrada-mail.mp4) and its [540p edition](../public/editions/priehrada-mail.mp4) run at 30 fps with in-game sound. [Capture notes](https://github.com/Ivan-Beneda/priehrada/blob/main/docs/MEDIA.md) cover scripted input in Godot and the separate SK and EN tracks. The old links for [day patrol](https://ivan-beneda.vezen.chatgpt.site/?watch=priehrada) and [Night Watch](https://ivan-beneda.vezen.chatgpt.site/?watch=priehrada-night) still open those recordings.

[The shift planner](https://ivan-beneda.vezen.chatgpt.site/?watch=vyjazd&lang=en) is a silent 36.6-second recording from Výjazd 1.1 at 1280 × 720, 30 fps. The dispatcher compares four jobs against three and increases the driving cap to 76 minutes. The resulting stock hold is visible at the end. [Reproduce the example](https://github.com/Ivan-Beneda/vyjazd/blob/v1.1.0/docs/PLANNER.md) in the fictional Javorov shift. The older 60-second showreel uses the [original single-job sequence](https://github.com/Ivan-Beneda/portfolio/blob/da8827db55c87612d0695cfed52c9b70bdfc8f74/public/vyjazd.mp4).

## A study group finds a spare day

[Kolobeh](https://ivan-beneda.vezen.chatgpt.site/?watch=kolobeh&lang=en) shows a 36-second keyboard session at 1280 × 950. Follow B from the waiting list through three proposals to a fixed Sunday booking and a six-entry calendar download. After undoing two steps, the recording restores one of them and switches to a second example with two textbooks. The [capture script](../scripts/record-kolobeh.cjs) uses the running app with scripted input. The [original silent video](../public/kolobeh.mp4) comes with [Slovak](../public/kolobeh.sk.vtt) and [English](../public/kolobeh.en.vtt) captions. The [planner notes](KOLOBEH.md) cover the scheduling rules, the handover sheet and a separate calendar readback.

## Six laps into night

[The 41.7-second cut](https://ivan-beneda.vezen.chatgpt.site/?watch=amber-endurance&lang=en) follows A79 from third on the grid to the finish. At 12 seconds the pit wall estimates fuel left at the flag. At 22 seconds the crew adds 16 litres. The wheel guns start after refuelling, and the dashboard takes over again as the car leaves its bay.

The race ran with timed input in the web build of [Amber Circuit 2.1](https://github.com/Ivan-Beneda/amber-circuit/commit/f51220a37ee9d9eb0921f4559034c9a960abe8f6). The [original](../public/amber-endurance.mp4) has 1,251 frames at 1280 × 720 and 30 fps. The [960 × 540 copy](../public/editions/amber-endurance.mp4) shares the timing of both caption tracks. The 48 kHz stereo mix comes from the game’s Web Audio graph rendered offline and cut with the picture. The film and some stills precede a change to the temporary graphics quality message outside the recorded area. The six-second preview is silent. The earlier [cup recording](https://ivan-beneda.vezen.chatgpt.site/?watch=amber-circuit&lang=en) remains available.

## Compact editions and direct links

Twenty-two MP4 files use the [public playback mirror](https://github.com/Ivan-Beneda/portfolio/tree/86b419a0812ce235eb45b3d5ec3e84a270b7a7d1/public/editions). Twenty-one have a separate, higher-resolution option. The original Amber Circuit film has one edition. The list is deliberately exact. [File checks](../tests/films.test.mjs) compare content lengths and SHA-256 digests, and the production build stops on a mismatch. A hover preview never fetches these files. Existing releases retain their pinned URLs when a new one is added.

The [player](../app/Film.jsx) loads these editions only after a click or a keyboard action, requests no cookies and sends no referral URL. The original MP4 paths remain accessible through an exact-match redirect in the Worker. Neither the gallery nor a visit to a project page starts one of these downloads.

## Two visits to the Solstice Gallery

The [Slovak](../public/protisvit.mp4) and [English](../public/protisvit-en.mp4) cuts are separate 35.2-second recordings. Each begins at the atrium and passes through the six halls of Protisvit. The HUD, tickets and menus come from the running game. The two sets of nine stills were captured separately too.

Both films start from the [1.0 Windows release](https://github.com/Ivan-Beneda/protisvit/releases/tag/v1.0.0) and use scripted player input with the engine’s stereo mix. The edit uses the same cuts in the two runs. Story cards are optional WebVTT tracks in both languages and the player warns about bright flashes before playback. The original-resolution option fetches a 1920 × 1080 copy pinned to [this commit](https://github.com/Ivan-Beneda/portfolio/commit/f9144b01e59f10d281aadbcee3ec68449379c638). The site starts with a 960 × 540 copy. The recording menu lets the viewer change the language inside the recorded game independently of the caption language.

[Verification and limits](https://github.com/Ivan-Beneda/protisvit/blob/main/Docs/Verification.md) cover the normal launcher, scripted controls, settings, end states and input devices still requiring a physical check. The camera movements were automated. Sound is from the game, with no added music.

## Medzník · before the snow

Two scripted runs through the Windows build show the same investigation with the in-game interface in [Slovak](../public/medznik.mp4) and [English](../public/medznik-en.mp4). In 46.7 seconds, the camera follows the trail to the lodge, takes two bearings on the orange signal and checks a plan against their intersection. The final cut returns to a new survey after snowfall. The 1,401 frames in each cut come from the game. The camera, actions and edits are automated. The film gives away neither the report nor its consequences.

Each language has a 1440 × 810 recording, a [960 × 540 copy](../public/editions/) and a 4.6-second muted preview. Both recordings have 17 timed captions in each language. The 30 fps export rate describes the edit. It does not measure performance. The sound comes from the game, including four ambient recordings generated with OpenAI Sound. OpenAI Codex assisted with the game, tools, capture and editing.

The fictional Sklená valley adapts [DMR 5.0 © ÚGKK SR](https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The terrain tools crop and resample the relief, change the scale and add trails, a lake basin and rock formations. The two skies derive from [Qwantani](https://polyhaven.com/a/qwantani_late_afternoon_puresky) and [Kloofendal](https://polyhaven.com/a/kloofendal_misty_morning_puresky) by Poly Haven.

## A pair of observations

In [Frame Lab](https://ivan-beneda.vezen.chatgpt.site/?watch=frame-pacing&lang=en), the first bearing from the west bank takes 52.66 ms in run A. Step forward. The next interval takes 14.16 ms. The player returns directly to [the same study](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=medznik&lang=en). The [measurement notes](FRAME-LAB.md) explain why two runs with a 30 fps cap cannot tell us the speed of a GPU.

The [recorder](../scripts/record-pacing.cjs) drove Edge against a production build. The 28-second film contains 672 frames at 1080 × 890 with Slovak and English captions. The other Frame Lab recording, [Nanite and Protisvit](https://ivan-beneda.vezen.chatgpt.site/?watch=frame&lang=en), shows the interface before Medzník was added. Both remain available.

## Design references

The short selection and immediate gameplay follow the portfolio advice from [ScreenSkills](https://www.screenskills.com/starting-your-career/building-your-portfolio/build-your-games-portfolio/) and [Riot Games](https://www.riotgames.com/en/portfolio-and-reel-suggestions). Each project links on to implementation details, following [Epic’s advice for programming candidates](https://www.epicgames.com/site/earlycareers/career-paths?lang=en). These are editorial references. No artwork or game footage from those sources appears in the films.

The player keeps its keyboard focus inside the modal and returns focus on close, following the [WAI dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). [W3C guidance on visual description](https://www.w3.org/WAI/media/av/description/) informed the scene text. The player uses a poster and waits for an explicit play action before downloading a clip, consistent with [web.dev on video loading](https://web.dev/articles/lazy-loading-video).

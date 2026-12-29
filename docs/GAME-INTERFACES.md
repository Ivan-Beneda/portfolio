# What should stay on screen?

Design notes for the game collection · 27 December 2026

A player should recognise the game from a crop without its title. The common portfolio frame stays outside the play area. A row of status lozenges in each corner left unrelated games looking alike. In particular, the first route in Copperwake and a fight in Priehrada shared a rectangular goal panel, a score clock and a dark instruction strip. Different paint on those three pieces would keep the same problem.

This is a set of design decisions and review criteria. Versioned screenshots and release notes are the evidence for what shipped. Older downloads can differ. The references describe principles or real-world tasks. They supply no artwork, audio or copied layouts.

## Information during play

| Experience | Keep in the player's line of sight | Put elsewhere or reveal on demand |
| --- | --- | --- |
| [Priehrada](https://github.com/Ivan-Beneda/priehrada) | Weapon charge on the tool, clear warnings with direction and timing. Weathered industrial finishes distinguish active machinery from the background. | Route briefing and full combat instruction belong at the start or at a safe checkpoint. |
| [Copperwake](https://github.com/Ivan-Beneda/copperwake) | The next landing, distance, updrafts and a small postal stamp impression. Let the sky frame the flight path. | The atlas keeps route records. Show time when a race calls for it. |
| [Harbor Shift](https://github.com/Ivan-Beneda/harbor-shift) | Crane controls, a graduated balance scale and the lift destination. Caution paint relates to actual restrictions. | Compare routes after a shift. A blocked lift explains which limit prevents it. |
| [Tideglass](https://github.com/Ivan-Beneda/tideglass) | A continuous water path, the orientation of a channel and the effect of one move. Read the coast like a navigator. | The pilot book keeps the routes. The herbarium marks each garden with a botanical drawing. A player can preview a move before accepting it. |
| [Linka 47](https://github.com/Ivan-Beneda/snowline-47) | A readable speed instrument, approach distance, a mark for the next stop. A punched ticket records promises and goods. | Meet passengers and consider repercussions on the platform. Keep text away from the track on the move. |
| Vetrisko | The compass points to a job on foot. The [flight chart](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/docs/FLIGHT.md) introduces three lanes. At the kiln, three directions bend the beam. A hatched strip warns where the newt will strike. | A story item opens its page in the journal. Both sisters appear with a distance. Selecting a route leaves the choice of lamp open until the conversation. |
| [Medzník](https://github.com/Ivan-Beneda/medznik) | A worn trail, the lodge roof and the cable car guide a surveyor around a lake. Through the T-7 the bearing and magnification sit against the optical mask. | The paper map can overlay the old sketch, the permit and the sight lines. The field journal and equipment list open separately. H calls up a clue. [Field notes](https://github.com/Ivan-Beneda/medznik/blob/v1.0.0/Docs/FieldNotes.md) |
| [Protisvit](https://github.com/Ivan-Beneda/protisvit) | A floor ring gives the player a fixed viewpoint. The mirror cross and a projected line locate the reflection, while the V‑6 carries its own heat gauge and six battery windows. | Entrance tickets introduce each room. A paper floor plan marks negatives. Sound captions, high contrast, larger type and a toggle for focus give different ways to follow the exhibits. [Design notes](https://github.com/Ivan-Beneda/protisvit/blob/main/Docs/Research.md) |
| [Šachta](https://github.com/Ivan-Beneda/sachta) | The player carries the receiver. In the wagon a physical instrument panel takes its place. The drone points down the next tunnel. | A journal keeps numeric echoes and the exit route. Story mode slows the Warden and makes moving rings stationary. |
| Amber Circuit | Read gear, speed and fuel on the A79 dash. A numbered gantry and lane arrows mark the pit entry. | Pause to change tyre and fuel orders. A crew log sits beside the six lap times. Time trials retain their speed comparison. |
| Skyweave | Hang the gate and wind direction in space. Keep the centre line unobstructed. | Use a soaring chart for route selection and debriefing. |
| Solstice Drift | A brief reflection cue appears over the approaching shot. Meridian has a separate hull indicator. | When the graphics context returns, a deliberate resume keeps the score, drone count and timer. |
| Meadowline | Load, capacity and transfer problems live on the stops that need attention. | Use a service diagram for branching and the timetable for planning. |
| Echo Crossing | Current position, recording length and the moment when the echo closes the switch. | Put the previous loop on a scrub strip. |
| Bellwood | Faces, promises and the sound source, with an equivalent visual clue for each bell. | Return to a storybook for past choices. |
| Ember Run | Ground, the next safe landing and the available extra jump. Each lit lantern can bring in a [new layer of music](LOOP-DECK.md). | A strip of split times and the jump arc belong to practice and replay. |
| Luna Drift | Vertical speed sits by the altitude tape. The last optional music layer follows the final approach after both signals. | Keep an arrival report with surface velocity, fuel and touchdown outcome. |
| Crate Trail | The crate, push direction, blockers and clear floor marks. | Preserve undo and an optional next push in the plan. |
| Flux Four | A move belongs to a column. Mark the winning line by shape, even in a two-colour print. | Replay the consequence of a tactical mistake step by step. |
| Numerion study | Show the reason for an answer or reward at the step that earned it. | Explain progression separately from the external game. Preserve its original credits. |
| CLOCKWORK study | Keep the socket and the matching part adjacent. A cable must terminate at its connector. | Show the assembly checklist and incompatibilities in a service manual. |
| [SWITCHBOARD 07](../projects/switchboard/RESEARCH.md) | Track startup through the labeled test lamps and inspect the socket on a 3D board or a flat wiring diagram. | A printed ticket specifies the repair. A load trace and stamped receipt record whether the board meets it. |
| miniTrnava simulation | A child needs the next stop, the ticket and the balance after a purchase. | Give station staff and the event desk different views. Sample identities only. |

## Why

- [Accessibility options in an action RPG](https://www.playstation.com/en-us/games/god-of-war-ragnarok/accessibility/) separate navigation, camera response and what stays on the HUD. A reduced-motion switch should not also disable help with direction. [Dino Ignacio’s account of interfaces inside the world](https://inventinginteractive.com/2013/07/10/interview-dino-ignacio-dead-space/index.html) makes a useful test for an instrument. If the tool leaves view in a critical moment, keep a second, unobtrusive warning.
- [Driving assists and non-visual cues](https://support.forza.net/hc/en-us/articles/20964254277267-Forza-Motorsport-Accessibility-Support) informed the distinction between an early cue and a recap. [Flight display field-of-view and grouping guidance](https://hfcc.dot.gov/publications/docs/GeneralGuidance/zz_FAA_GeneralGuidanceDoc_Chapter_03_Section_02.html) gives a useful way to decide what belongs together during a short approach. The flight games are fictional. They have no training or real-world operational use.
- [A puzzle designer’s worked examples](https://www.gamedeveloper.com/design/how-to-make-a-good-puzzle---an-explorable-explanation) separate solving a puzzle from the cost of entering the answer. [The transit game postmortem](https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-) describes iterative testing of a diagram as the play space. Keep undo, the selected object and the impact of the next edit near the board. In [game review](https://www.chess.com/news/view/chesscom-releases-new-mobile-game-review), moving from a result to the position in question makes cause and effect visible.
- [Platformer jump timing](https://www.gamedeveloper.com/design/gamemaker-platformer-jumping-tips) and [level readability](https://www.gamedeveloper.com/design/6-musts-for-a-perfect-platformer-from-the-i-yooka-laylee-i-team) suggest checking frame-by-frame movement in addition to still images. The point of a practice overlay is to teach the next input. It can disappear on a clean run.
- [Interactive fiction and legibility](https://www.gdcvault.com/play/1021774/) and [the use of recurring objects in a narrative interface](https://www.vice.com/en/article/the-makers-of-mobile-hit-80-days-on-the-importance-of-amazing-ui-852/) informed the travel book, conversations and ticket. The object has to remember something the player cares about.
- [The city’s description of miniTrnava](https://www.trnava.sk/stranka/minitrnava) informs the roles. The portfolio simulation is unofficial, does not verify identities, and does not send anything to the city. [W3C guidance on cognitive accessibility](https://www.w3.org/TR/coga-usable/) supports short instructions, visible outcomes, error recovery and a clear next action.
- [Unreal material inputs](https://dev.epicgames.com/documentation/en-us/unreal-engine/material-inputs-in-unreal-engine) explain why reflected light and the variation in roughness matter on painted metal. [Nanite documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) is relevant to geometry density. A renderer feature belongs in a release note only after checking the project and the running build. HDR lighting, geometry and materials cannot be evaluated from feature names alone.

### Amber Circuit · a stop before the rain

[Start Night Six](https://ivan-beneda.vezen.chatgpt.site/play/amber-circuit/?lang=en&mode=endurance) on the first forecast. Hold W and Shift with assistance on. Press P in lap three, then Space. The projected fuel margin shows whether the order is enough. Select 12 litres and compare the shortfall with **To flag**. Once the service is booked, number 79 lights above the lane. The arrows identify it even when the windscreen is wet.

On the same scripted run, a move to wets produced 4:36.03 in first place. Intermediates yielded 4:43.15 in second. Slicks took 5:12.48 in third. Those are simulation results for one set of inputs. See the [rules and racing references](https://github.com/Ivan-Beneda/amber-circuit/blob/main/docs/night-six.md), [model and sound credits](https://github.com/Ivan-Beneda/amber-circuit/blob/main/assets/SOURCES.md) and [host checks](../tests/night-six.cjs).

### Medzník · reading a landscape twice

First find the red roof across the lake. On the way back it becomes a reference point for the opposite bank. The track to the door does the work of a signpost. When the door is behind you, a pool of lamplight leads to the green case.

The [Windows game](https://github.com/Ivan-Beneda/medznik/releases/tag/v1.0.1) gives each tool a different job. At A, press E to plant the tripod, zoom towards the orange signal, hold Shift for fine adjustment and press E again. An accepted reading has to hit the panel with a clear line of sight. A single bearing leaves a whole line on the chart. Sight the signal from B, open the map with M and press F to compare the intersection with the two plans. The search circle is an aid for the fictional survey.

| Looking through the eyepiece | Reading the plotted bearings |
| --- | --- |
| ![Scope on the orange panel](../public/screens/medznik-en/optics.webp) | ![Lines from two stations meet on the shore](../public/screens/medznik-en/map.webp) |

The Unreal Canvas pass scales text with the smaller of the two screen factors and measures advances before laying out a page. The field phone, control dial, sample tubes and removable marker have separate controls. A report can lead to any of four outcomes depending on the evidence. The following winter changes the target and requires a third reading.

[See the change of season](https://ivan-beneda.vezen.chatgpt.site/?watch=medznik-en&lang=en) or [compare the timing of the first measurement](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=medznik&lang=en). The survey uses modified [DMR 5.0 © ÚGKK SR](https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Sources and design decisions](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/FieldNotes.md) document the terrain changes, the reference instruments and the use of AI. [Test notes](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Tests.md) distinguish scripted runs from inspections of the game image.

In [1.0.1](https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Saves.md) a pending save has a visible indicator. The player can retry a failed write before leaving. Follow the [blue winch](../public/screens/medznik-en/winch.webp) from the sight to the [intersection on the map](../public/screens/medznik-en/inset.webp). The [release comparison](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=checkpoint&lang=en) shows why the time of one input is only part of the story.

### When the newt opens a rib

In [A second light](https://ivan-beneda.vezen.chatgpt.site/?watch=vetrisko-light&lang=en), watch what happens when the last pane catches the light. The angular scale and dodge countdown clear. Time to hit the rib and health remaining take their place. On touchscreens the direction keys disappear and the movement stick and weapon buttons return. The last hit needs to come from a weapon.

A standard opening lasts eight seconds. Story mode gives thirteen. It also lengthens the warning and widens the window for a dodge. The [encounter guide](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/docs/LIGHT.md) explains how attempts work, including what happens if a rib closes. Three new jobs can be played from a 1.2 save without repeating the tower.

The [portfolio integration test](../tests/glassworks.cjs) compares the delivered Unity files with the repository, starts a new journey with the keyboard in the Slovak frame and opens the English story shortcut from the same project. In a separate touch context it checks inventory filtering, journal access, rotation and a local save after reload. The [game tests](https://github.com/Ivan-Beneda/vetrisko/blob/v1.3.0/Web/play.cjs) also cover a conversation with Mila, cross-input saves and an embedded fullscreen session. The guide records separate playthroughs of the kiln fight.

### Giving input back to the player

On the web, [Priehrada](https://github.com/Ivan-Beneda/priehrada/commit/60739b79fb9754799be433a9b2835f97fe04d36a) and [Snowline 47](https://github.com/Ivan-Beneda/snowline-47/commit/64cc01ab94d0938d5167b66c921fa6cbae8072bc) both wait until the game has focus and the controller has returned to neutral. Holding a button in another tab cannot confirm a choice on return. Keyboard and touch stay available when the gamepad API is absent or blocked. The checks used a virtual controller and Edge. The downloadable Windows editions did not change in this web update.

In [Solstice Drift](https://github.com/Ivan-Beneda/solstice-drift/commit/ee83b6ec6b8f077df3f862eb6a6372e95f32c315) losing the graphics context pauses the action and gives a recovery message in the page itself. Restoring the context still leaves time to read before continuing. During the check a scripted interruption occurred with 46 seconds remaining, 1,240 points and seven of seventeen drones. The flight was resumed and finished with 10,740 points. The interruption used the browser’s WebGL loss extension. It does not measure a driver crash or frame rate.

### The first action that changes something

On 29 December 2026 the [opening guides](../lib/first-steps.js) were checked against playable routes in Slovak and English. Each guide separates the input, the visible result and the optional next move. Four examples from the web builds in Edge, with keyboard and emulated touch, are below.

| Route | Action | What confirms it |
| --- | --- | --- |
| [Priehrada](https://ivan-beneda.vezen.chatgpt.site/?lang=en&p=priehrada) · The Last Mailboat | Keep the starting aim. Hold F or the orange crosshair for **three** hits. Then aim a little up and left and use the hook. | The gate opens. A hook prompt replaces the lock target. Crossing the gap brings up P2, Sorting room. |
| [Amber Circuit](https://ivan-beneda.vezen.chatgpt.site/?lang=en&p=amber-circuit) · Night Six | Start on slicks with 44 L and steering assist. Apply throttle before pausing. Switch the planned refill from To flag to +12 L. | On the opening lap the projection falls from +5.7 to −1.3 L and returns to +5.7 L when the previous plan is restored. These values describe that start. They change as the car moves. Wait until lap three to call BOX. |
| [Vetrisko](https://ivan-beneda.vezen.chatgpt.site/?lang=en&p=vetrisko) · the miller | Walk through the gate to Mila, use F or Talk to Mila and take the first reply. | The task on the left changes to Clear the sentries · Broken spindle. It stays there after the brief save indicator fades. |
| [Tideglass](https://ivan-beneda.vezen.chatgpt.site/?lang=en&p=tideglass) · Gardens | Use Enter to place the keyboard cursor on B2, then Enter to turn the flower. A single tap also turns it. | The counter jumps from 1/9 to 9/9. Shore poppy appears in the collection. |

Two Windows details were also checked against the actual captures. In [Medzník](../public/screens/medznik-en/optics.webp) the angle on the left updates while aiming. The dash next to A on the right is where the recorded bearing goes. In [Copperwake](../public/screens/copperwake-en/vela.webp) 1/7 confirms a landing even with all three lanterns empty. Neither observation requires a new Windows build.

The [tests](../tests/first-steps.test.mjs) check that every game has three steps per language and keep important prompts in the right mode. They do not play through a route.

## Playback checks

Use a fresh device profile and one with saved progress. Launch via the public entry point or extracted executable. Select a language, start, pause, adjust settings, trigger a mistake, continue to a real outcome and replay. Repeat important interactions without a pointer when the game supports keys. Check both bright and shadowed backdrops, a small viewport, a wide viewport and the longest translated strings. Capture the same action before and after the change. A recording driven by scripted inputs still comes from a working build and should be identified as such.

Check [text sizing](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), [contrast](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), [redundant cues](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) and [input options](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) separately. Browser touch emulation is not a physical phone test. A scripted win does not establish that a first-time player knows what to do.

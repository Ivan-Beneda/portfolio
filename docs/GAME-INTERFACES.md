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
| Vetrisko | A wind needle, distance to a tracked objective, health and a readable attack tell. The drawing of a vane should teach how the actual wheel moves. | A bound field journal contains accounts, equipment, map, letters and decisions. Dialogue waits for a reply. |
| [Šachta](https://github.com/Ivan-Beneda/sachta) | The player carries the receiver. In the wagon a physical instrument panel takes its place. The drone points down the next tunnel. | A journal keeps numeric echoes and the exit route. Story mode slows the Warden and makes moving rings stationary. |
| Amber Circuit | Brake cue, car attitude and a signed gap to the comparison lap. Use light and surface response to convey the road. | A sector tape explains where time was gained. |
| Skyweave | Hang the gate and wind direction in space. Keep the centre line unobstructed. | Use a soaring chart for route selection and debriefing. |
| Solstice Drift | The next obstacle and boost window. A vehicle cockpit can relay energy without covering the canyon. | Compare ghosts in a flight log. |
| Meadowline | Load, capacity and transfer problems live on the stops that need attention. | Use a service diagram for branching and the timetable for planning. |
| Echo Crossing | Current position, recording length and the moment when the echo closes the switch. | Put the previous loop on a scrub strip. |
| Bellwood | Faces, promises and the sound source, with an equivalent visual clue for each bell. | Return to a storybook for past choices. |
| Ember Run | Ground, the next safe landing and the available extra jump. | A strip of split times and the jump arc belong to practice and replay. |
| Luna Drift | Vertical speed belongs by the altitude tape. Align drift with the landing target. | Keep an arrival report with surface velocity, fuel and touchdown outcome. |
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

## Playback checks

Use a fresh device profile and one with saved progress. Launch via the public entry point or extracted executable. Select a language, start, pause, adjust settings, trigger a mistake, continue to a real outcome and replay. Repeat important interactions without a pointer when the game supports keys. Check both bright and shadowed backdrops, a small viewport, a wide viewport and the longest translated strings. Capture the same action before and after the change. A recording driven by scripted inputs still comes from a working build and should be identified as such.

Check [text sizing](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), [contrast](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), [redundant cues](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) and [input options](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) separately. Browser touch emulation is not a physical phone test. A scripted win does not establish that a first-time player knows what to do.

# A patrol at dusk and a lunar survey

27 December 2026 · Ember Run and Luna Drift

[First patrol, SK video](../public/ember.mp4) · [English captions](../public/ember.en.vtt) · [Slovenské titulky](../public/ember.sk.vtt)

[Two landings, SK video](../public/luna.mp4) · [English captions](../public/luna.en.vtt) · [Slovenské titulky](../public/luna.sk.vtt)

## Reading the next move

In Ember Run, low shutters carry downward arrows. Spikes point up. A lamp sits on the path through a hazard, so its placement teaches whether to slide or double jump. The stitched starting flag retreats entirely once the patrol sets off. A checkpoint keeps the lamps already carried and lets the runner finish a difficult leg for up to two stars. Three stars require one uninterrupted leg with all three lamps.

The design was informed by [Sandro Maglione on foreground and scenery](https://www.sandromaglione.com/articles/pixel-art-platformer-level-design-full-guide) and [jump timing and buffered input in Game Developer](https://www.gamedeveloper.com/design/gamemaker-platformer-jumping-tips). The seven-tick input buffer belongs to this project. A ranked run records the tick of the accepted jump, so an input during a landing can wait for a valid moment without changing the existing verification protocol.

In Luna Drift, the lander can be directly over its target and still be descending too fast. The right column separates remaining clearance, descent speed, lateral velocity, offset from the landing site and fuel. On a small screen, the heading and small meter strip replace the dial. A marker at the edge of the viewport points to the next target. Reduced motion keeps the whole valley in view. In Survey mode, a pilot can ask the automatic brake to manage vertical thrust and steer sideways manually. That assistance is unavailable in ranked play.

The [lunar landing experience report](https://www.nasa.gov/wp-content/uploads/2023/06/eppler-slides-apollo-lunar-landing-experience-report-20070-r4.pdf) and [lunar module handbook](https://www.nasa.gov/wp-content/uploads/static/history/alsj/LM10HandbookVol1.pdf#page=30) informed the distinction between descent, lateral drift and contact. Ornis is an original vehicle. The game uses simplified two-dimensional physics and its own units. It is not a training simulator.

## Building the images

The Ember background is retained from the earlier portfolio game. The foreground, viaduct, animated bridge traffic, trees, gates, fire and lamps are drawn at run time. In the lunar game the details of the lander and five distant landscapes are baked from original Blender models. Terrain contact, plume, instruments, flight prediction and signal rings are computed in the browser.

Run Blender from the repository root in an isolated background process. Use empty output folders. Install the project's Node dependencies to get Sharp before converting the renders.

```sh
blender -b --factory-startup --python scripts/luna.py -- /absolute/render-directory
node scripts/luna-art.mjs /absolute/render-directory /absolute/texture-directory
```

[Blender material reference](https://docs.blender.org/manual/en/5.0/render/shader_nodes/shader/principled.html) · [Playwright clock](https://playwright.dev/docs/clock)

## Recording and checks

Both films use the built portfolio through its normal project URL in Edge. [Playwright clock](https://playwright.dev/docs/clock) advanced rendering and timed keyboard events. The first film follows Birch gate through all three lamps. The second cuts between Uplink and Relay. The effects run through the game’s Web Audio graph with an offline audio destination for synchronized capture. The recordings contain no added music. The 30 fps encodes contain 772 and 717 frames respectively, including holds on the initial and final states.

The browser checks used timed input through all seven patrols and all six survey flights. After reloading the page, the route selectors showed the saved grades. A separate touch-emulated run resumed from a flag and earned two stars before a fresh run earned three. These are automated playthroughs. They do not measure difficulty for a new player. Physical phones and gamepads were not used for these tests.

Codex assisted with the campaign rules, artwork, Blender scripts, sound effects, HUD design, automated tests, recordings and documentation. No third-party game interface or screenshot was copied into either game.

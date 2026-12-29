# First steps in a game

If you have 48 seconds, start with the [studio film](https://ivan-beneda.vezen.chatgpt.site/studio/en/). If you want to test the controls, open a game from the [collection](https://ivan-beneda.vezen.chatgpt.site/?lang=en&view=games#projekty). The first line tells you what to try. **First steps** opens a short route and closes without restarting the game. The [Slovak collection](https://ivan-beneda.vezen.chatgpt.site/?view=games#projekty) uses **Prvé kroky**.

## What to look for

| Open | Try | Check the result |
| --- | --- | --- |
| [Priehrada](https://ivan-beneda.vezen.chatgpt.site/?p=priehrada&lang=en) | In *The Last Mailboat*, shoot the lock and grapple the yellow anchor. | Ema arrives at the sorting room. Five lights on the weapon show that the hook is ready again. |
| [Copperwake](https://ivan-beneda.vezen.chatgpt.site/?p=copperwake&lang=en) | At Wheat Quay, run, glide and release Space over the next deck. | The compass records 1/7. Returning to the landing gives a second chance to practise the jump. |
| [Harbor Shift](https://ivan-beneda.vezen.chatgpt.site/?p=harbor-shift&lang=en) | Try *Counterweight*. Use bays 3 and 1, then 3 and 2. | Read the stripes on the two loads. The counterweight falls first to 4, then to 2. |
| [Amber Circuit](https://ivan-beneda.vezen.chatgpt.site/?p=amber-circuit&lang=en) | In *Night Six*, open the pit wall on lap three and confirm the suggested stop once. | The approximate marker disappears on the order. The car enters through gate 79. |
| [Medzník](https://ivan-beneda.vezen.chatgpt.site/?p=medznik&lang=en) | Sight the orange vane from station A with the case from the lodge. | A bearing appears in row A. See the [matching timing study](https://ivan-beneda.vezen.chatgpt.site/?p=frame&study=medznik&lang=en). Choose **Continue** to keep an existing expedition. |

The five routes illustrate different kinds of feedback. Every one of the 22 game pages has an objective and three steps per language. Some projects include a separate browser game. For example, on the Numerion page the instructions refer to **Star Atlas**. The gallery and links for Numerion keep their own credits. The catalogue labels the game visible in the capture.

## How the guide works

The [hints](../lib/first-steps.js) use the names from the running game. The [component](../app/FirstSteps.jsx) renders text, key names and emphasized labels. A native [details element](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element) holds the steps. The objective remains visible while collapsed. Starting a Windows build, switching the language or preserving progress can require an extra instruction. Full controls remain available for embedded games.

The [studio selection](https://ivan-beneda.vezen.chatgpt.site/?lang=en&view=gamedev#projekty) groups work by what a reviewer might want to test. Its totals differ in meaning from the **Games** filter. The opening examples each offer code, a recording and the relevant way to play. The link to the film takes its accessible name from the displayed words, followed by its purpose. The first version inserted words in the middle of the name in English and extra punctuation in Slovak. Both broke the label check.

[Microsoft’s objective guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109) informed the visible goal and the example of successful input. The [W3C disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [label in name guidance](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) informed the keyboard and spoken-label checks. The selection follows [ScreenSkills guidance on presenting games work](https://www.screenskills.com/starting-your-career/building-your-portfolio/build-your-games-portfolio/). See [film notes](FILMS.md) for recording methods, previews and warnings about flashes.

### When a button moves or the game loses focus

On an English phone layout, tapping the guide for Crate Trail used to be a race with the font download. A line wrapped as the finger landed. The [mobile layout](../app/labs.css) keeps the control in its own space. [A regression test](../tests/first-steps.cjs) holds back the font, measures the target once, releases the font and taps the original coordinates. It checks Crate Trail and Skyweave at 390 px, then miniTrnava and Medzník at 320 px.

A player may reach the guide with a gamepad button already held. [Priehrada](https://github.com/Ivan-Beneda/priehrada/blob/60739b79fb9754799be433a9b2835f97fe04d36a/tests/web-focus.test.mjs) and [Snowline 47](https://github.com/Ivan-Beneda/snowline-47/blob/64cc01ab94d0938d5167b66c921fa6cbae8072bc/tests/web-focus.test.mjs) wait for the game canvas to regain focus and for the controller to return to neutral. Tests used simulated gamepads, keyboard, touch emulation and a real Edge response with the gamepad permission disabled. Their Windows downloads are unchanged.

[Solstice Drift](https://github.com/Ivan-Beneda/solstice-drift/blob/ee83b6ec6b8f077df3f862eb6a6372e95f32c315/docs/testing.md) keeps the guide usable if WebGL 2 cannot start. In the embedded copy the visitor can reach the flight recording. Opening the recording leaves the play decision to the visitor. If graphics return during a flight, the game waits for the pilot to resume.

## Reproduce the review

Start the [local site](../README.md#running-locally). Set `QA_BASE` to `http://127.0.0.1:5173/` for development or `http://127.0.0.1:8793/` for the built Worker. Use Node 24, Playwright and Edge. Install `axe-core` in the test environment for the last command. Pass a new directory outside the repository.

```sh
node --test --test-concurrency=1 tests/first-steps.cjs tests/showcase.cjs
node --test tests/embeds.cjs
node scripts/check-entry-layout.cjs ../entry-review
```

- [First steps](../tests/first-steps.cjs) opens every game detail in a real browser, using a keyboard in Slovak and touch emulation in English. It compares all 66 steps per language, checks the controls and confirms that the frame, address and browser history survive opening and closing the guide.
- [Showcase](../tests/showcase.cjs) checks the selected projects, film and source links, keyboard return, caption loading, preview delays, reduced motion and English cards. [Embeds](../tests/embeds.cjs) checks the playable frames through the site.
- [Layout](../scripts/check-entry-layout.cjs) varies the available width from 288 to 1920 CSS pixels, opens the instructions, checks bounds and overlaps, and repeats selected widths in forced colors. It runs scoped axe checks at 320 and 1440 pixels. It substitutes a blank document for embedded game canvases to isolate the surrounding controls. Inspect the saved images as well as `results.json`.

These browser checks establish that the instructions are reachable and displayed as written. Check playability separately in each game, particularly after changing a control, translation or save format. Screen reader output and physical touch devices require separate evaluation.

# Flux Four · Six-Hall Cup

[Slovak](https://ivan-beneda.vezen.chatgpt.site/?p=flux) · [English](https://ivan-beneda.vezen.chatgpt.site/?p=flux&lang=en)

A good first visit is to play the Kites and then the Swifts. Each club has its own badge, opening and policy. A win opens the next hall. Finishing within the home club's target earns gold. Opening counters are neutral for the target. For a shorter challenge, choose Combinations and try puzzle nine. A correct answer must still work if the other player makes the strongest possible reply.

## Play and review

The game uses seven native column buttons. Press 1 to 7 to drop a counter, or use the arrow keys to reach another open column and Enter to play. Touch users can press anywhere in a column. Z takes back a turn and R restarts the match. The replay tape can be scrubbed and played automatically. Try a variation to take over both colours at the selected point. Return to the game to restore the untouched line.

The large figures on the split scoreboard have a different role in each mode. They show counters by team in a quick match, completed halls and the gold target in the cup, or completion against the set size in practice. A ring and a sun identify the teams even without colour. The short drop, landing sound, winning stroke, text and highlighted counters all carry game state. Movement can be reduced independently of muting the court.

## Rules and persistence

- [flux.ts](../lib/flux.ts) keeps classic minimax levels and the 12 single-move exercises stable. A verified solo win still sends only the player's column sequence to the existing check.
- [podium.ts](../lib/podium.ts) adds six league strategies and 12 positions with a forced win in two or three of the player's own turns. If two threats exist and the defender cannot immediately win, one reply cannot cancel both. If a single threat requires a block, only that blocking move can postpone defeat. A draw must never count as a forced win.
- The [independent test](../tests/podium.test.mjs) enumerates legal replies without these shortcuts. Each opening has one winning first move within its advertised horizon, and none within a shorter horizon. It also checks gold routes for all six clubs.
- Progress is a local book of moves, completed training flags and settings. Loading a record replays its actions from the corresponding opening, checks each CPU response and rejects illegal tails. Disabled storage leaves a session playable. The cup, branch mode and exercises do not post results.

## Verification on 28 December 2026

[Browser checks](../tests/podium.cjs) reached the last cup by keyboard, interrupted and resumed a match, tapped all 12 combinations in a 320 CSS pixel viewport, and exercised review, settings and blocked storage. The [board regression suite](../tests/boards.cjs) still covers the three existing Flux modes as well as Crate Trail. Edge automation used emulated touch. A separate accessibility and overflow pass inspected six states at twelve widths from 320 to 1600 CSS pixels. This does not constitute a physical phone, screen reader or gamepad test.

The 22-second recording follows all 23 drops of the last match after five earlier wins. The running game rendered the frames with a controlled browser clock. Its Web Audio effects were rendered on the same timeline. No score was submitted.

## Sources and credits

The original marks, grid, crests and CSS surfaces in [Arena](../app/Arena.jsx) and [Podium](../app/Podium.jsx) were prepared with Codex assistance, as were the game logic, recordings, verification and these notes. No historical poster or third-party game artwork is included. [Barlow Condensed](https://github.com/jpt/barlow) was sourced from Fontsource 6.0.1. The [OFL notice](../public/podium/Barlow-OFL.txt) is included.

Design references consulted 28 December 2026 include the [SFMOMA exhibition on sports graphics](https://www.sfmoma.org/exhibition/otl-aicher/), [ScoreTronics' mechanical digit description](https://www.scoretronics.com/components/flip_digits.htm), [W3C guidance on keyboard navigation](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) and [Game Accessibility Guidelines on colour](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/). Pascal Pons' explanations of [column order](https://blog.gamesolver.org/solving-connect-four/05-move-exploration-order/) and [immediate losing moves](https://blog.gamesolver.org/solving-connect-four/09-anticipate-losing-moves/) informed the tactical tests. The opponents use bounded lookahead and are beatable.

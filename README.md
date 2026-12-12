# Ivan Beneda · Gameplay and tools

[Portfolio in Slovak](https://ivan-beneda.vezen.chatgpt.site/) · [English portfolio](https://ivan-beneda.vezen.chatgpt.site/?lang=en) · [44-second showreel](https://ivan-beneda.vezen.chatgpt.site/showreel.mp4)

![A pixel-art campsite in the mountains](public/hero.webp)

I study Applied Computer Science at UCM in Trnava, Slovakia. My interests are gameplay programming, tools for designers and real-time graphics.

Download a one-page selection of projects in [Slovak](https://ivan-beneda.vezen.chatgpt.site/Ivan-Beneda-Portfolio-sk.pdf) or [English](https://ivan-beneda.vezen.chatgpt.site/Ivan-Beneda-Portfolio-en.pdf).

## Where to start

- [Numerion](https://ivan-beneda.vezen.chatgpt.site/?p=numerion&lang=en) is a team project. [My C# change from 30 November 2026](https://github.com/UCM-MS/Amogus67-Numerion/commit/b837448bc91d2d6e1741629cbfbd188fbbc2d052) covers guide steps, field journal rules and tests. The public web edition evolves separately.
- [Level Kit](https://ivan-beneda.vezen.chatgpt.site/?p=editor&lang=en) can check and share a custom [Crate Trail](https://ivan-beneda.vezen.chatgpt.site/?p=crates&lang=en) map. [Open this blocked puzzle](https://ivan-beneda.vezen.chatgpt.site/?p=editor&lang=en&map=XXXXXXXX___XoXX____XXX___b_XXp____XX_____XXXXXXXX). Select **Validate map**, replace the wall just below the target with **Floor**, then validate again. The shortest solution takes eight moves.
- [Frame Lab](https://ivan-beneda.vezen.chatgpt.site/?p=frame&lang=en) compares 120 Unreal Engine runs. With S1 at 1080p selected, switch from frame time to GPU time. The order of Nanite and traditional LODs reverses.

## Projects and implementation

The new browser prototypes, portfolio implementation and illustrations were built with AI assistance in December 2026. The earlier team, school and personal work is identified separately. Project dates describe the underlying work. The Git history records when this portfolio was built.

| Browser demo | What to try | Source |
| --- | --- | --- |
| [Ember Run](https://ivan-beneda.vezen.chatgpt.site/?p=ember&lang=en) | Double-jump through a deterministic 55-second course | [Fixed-step simulation](lib/arcade.ts) |
| [Luna Drift](https://ivan-beneda.vezen.chatgpt.site/?p=luna&lang=en) | Manage fuel, lateral and vertical speed over five missions | [Landing physics](lib/arcade.ts) |
| [Crate Trail](https://ivan-beneda.vezen.chatgpt.site/?p=crates&lang=en) | Solve eight levels, undo moves and request hints | [Board rules and shortest paths](lib/crates.ts) |
| [Flux Four](https://ivan-beneda.vezen.chatgpt.site/?p=flux&lang=en) | Play locally with a friend or against a computer | [Minimax and line evaluation](lib/flux.ts) |
| [Level Kit](https://ivan-beneda.vezen.chatgpt.site/?p=editor&lang=en) | Create a level, check it and share a playable URL | [Editor](app/Boards.jsx) |
| [Pixel Forge](https://ivan-beneda.vezen.chatgpt.site/?p=pixels&lang=en) | Draw and preview up to eight 16 × 16 frames, export a PNG strip | [Sprite editor](app/Studio.jsx) |
| [Loop Deck](https://ivan-beneda.vezen.chatgpt.site/?p=tune&lang=en) | Sequence notes and percussion, export one bar as WAV | [PCM synthesis and encoding](lib/music.ts) |
| [Frame Lab](https://ivan-beneda.vezen.chatgpt.site/?p=frame&lang=en) | Compare runs, export CSV, analyse a local trace | [Analysis](app/FrameLab.jsx) · [Data notes](BENCHMARK.md) |

The catalogue also contains [CLOCKWORK](https://ivan-beneda.vezen.chatgpt.site/?p=clockwork&lang=en) (Unity Windows screenshots, builds 0.16 and 0.24), [PožičajMi](https://ivan-beneda.vezen.chatgpt.site/?p=loans&lang=en) (Flutter and SQLite prototype screenshots), [Mountain Cottage](https://horska-chalupa-zlaty-vecer.nimblerook.chatgpt.site) (WebGL) and [Numerion](https://lumen-kroniky-poznania.vezen.chatgpt.site). Their original source trees are separate from this repository.

## Running locally

Use Node.js 24 and npm. The same React application, TypeScript game rules and HTTP routes run locally and on the deployed Cloudflare Worker. This public checkout includes a local D1 configuration and omits the private deployment identifier. No account or API keys are needed for development.

```sh
npm ci
npm run db:local
npm run dev
```

Open [localhost on port 5173](http://127.0.0.1:5173/). To run a production bundle instead, stop the development server and run `npm run build` followed by `npm start`. On Windows, stop the production preview before rebuilding so it releases the output directory.

## Verification

```sh
npm run check
npm test
```

With the local development server running, open a second terminal and run the integration checks. They use the local database and never submit scores to the public site.

```sh
npm run test:api
npx playwright install chromium
npm run test:browser
```

Use `CHANNEL=msedge` when testing with an installed Microsoft Edge browser. The browser test checks game interactions, keyboard controls, level sharing, the language switch, imports, audio, downloads and layout at four viewport widths. Set `PORT` to test a different loopback port.

## Server and storage

- [Arcade API](app/api/arcade/route.ts) accepts same-origin JSON requests with a 4,608-byte body limit. `GET /api/arcade?game=crates&stage=0` reads a record. Levels are zero-based in the API.
- `POST /api/arcade` with `{"action":"score","game":"crates","stage":0,"inputs":"11"}` proposes a two-step solution for the first puzzle. The server [replays the inputs](lib/replay.ts) instead of accepting a score field. This verifies consistency with game rules. It does not prove a human played.
- The [D1 migration](drizzle/0000_records.sql) stores the highest verified score and update time per game and stage. A conditional upsert prevents a lower result from overwriting a higher one. The application stores no names or input histories in D1.
- The solver receives only a 49-character board. The browser can fall back to the same search if the network is down. Identical crates are interchangeable. With up to two boxes on a 5 × 5 interior, at most 6,900 states need to be considered.
- Personal bests, saved maps, loops and sprites stay in browser storage. Frame traces selected on the CSV import screen are processed locally. The deployed service may apply its own access logs.

## Assets

Gameplay images and project screenshots illustrate the cited projects. The hero, Ember Run and Luna Drift environments were generated for this portfolio. The showreel uses recorded gameplay, engine replays, interface captures and original synthesized music. Font files include their licenses in [public/fonts](public/fonts). The GitHub mark is from [Octicons](public/octicons-license.txt). No reuse license is granted for third-party projects or their branding.

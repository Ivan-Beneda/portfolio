# Printable portfolio

Use a one-page sheet for an introduction. For a technical discussion choose a two-page guide and follow the links from each example. Each page has a QR code leading back to the site. No contact details are embedded in these public sheets.

| Subject | Pages | Slovak | English |
| --- | ---: | --- | --- |
| Game programming, tools and profiling | 1 | [Herné portfólio](../public/Ivan-Beneda-Portfolio-sk.pdf) | [Game portfolio](../public/Ivan-Beneda-Portfolio-en.pdf) |
| Testing five games | 2 | [Ako fungujú hry](../public/Ivan-Beneda-Game-Dev-sk.pdf) | [Inside five games](../public/Ivan-Beneda-Game-Dev-en.pdf) |
| Operations, stock and bookings | 1 | [Aplikácie](../public/Ivan-Beneda-Apps-sk.pdf) | [Applications](../public/Ivan-Beneda-Apps-en.pdf) |
| A children's city, maintenance and spending | 1 | [Trnava](../public/Ivan-Beneda-Trnava-sk.pdf) | [Trnava](../public/Ivan-Beneda-Trnava-en.pdf) |
| Public data and university tools | 2 | [Slovensko a UCM](../public/Ivan-Beneda-Slovensko-sk.pdf) | [Slovakia and UCM](../public/Ivan-Beneda-Slovensko-en.pdf) |

## Reading the evidence

- The [one-page guides](../scripts/print/briefs.cjs) link to releases, tests and original project records. For the performance figures compare the scene, hardware and sampling method before drawing conclusions. In [Frame Lab](FRAME-LAB.md) the measured GPU cost and the full frame interval answer different questions.
- The [game guide](../scripts/print/games.cjs) links actions to visible outcomes. The pictures come from running games with scripted input. Medzník adapts [DMR 5.0 elevation data](https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/) © ÚGKK SR under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The valley and buildings are fictional.
- The [civic guides](../scripts/print/civic.cjs) carry links to the data providers and terms beside the examples. Trnky is an independent simulation with fictional records. The Trnava expenditure comparison leaves a €48,467.07 difference unexplained. Compare the city-only figure on [page 35 of the 2025 report](https://www.trnava.sk/content/files/transparentnost/zaverecnyucet2025_hodnotiaca%20sprava2025.pdf#page=35) with the matching export before reusing it. The transport example uses a timetable snapshot and a model delay. Campus and municipal projects are independent studies.

The sheets and supporting software were prepared with AI assistance. The links preserve project-specific credits, measurements and source dates. The [gallery notes](galleries.md) distinguish translated captures from shared footage. The [film notes](FILMS.md) describe the two edits. [ScreenSkills](https://www.screenskills.com/starting-your-career/building-your-portfolio/build-your-games-portfolio/) and [Epic Games](https://www.epicgames.com/site/earlycareers/career-paths?lang=en) informed the emphasis on playable examples and inspectable work.

## Rebuild and check

From the repository root, use Node 24 with `sharp` and `playwright`, an installed Microsoft Edge or a matching Playwright browser channel, and Python 3 with ReportLab. The verifier also needs Python packages `pypdf`, `pdfplumber`, `pdf2image`, the Poppler utilities on PATH and Node's `jsqr` package. Keep these review dependencies outside the website deployment.

```sh
node scripts/print/make.cjs ../print-review Portfolio Game-Dev Apps Trnava Slovensko
python scripts/print/check.py ../print-review
```

Choose a fresh output directory with an existing parent. For a partial run give both commands the same topic names, for example `Apps Trnava`. The generator defaults to the current checkout. Set `GUIDE_ROOT` for a separate source tree, `GUIDE_PYTHON` for a Python executable or `CHANNEL` for a Playwright browser channel. The verifier uses `node` by default and accepts its executable path in `NODE`.

1. The [builder](../scripts/print/make.cjs) reads the [gallery](../lib/screens.js), embeds the original capture at print size and uses the bundled [Manrope and Newsreader fonts](../public/play/blue-hour/type/). The [QR encoder](../scripts/print/qr.py) accepts the public portfolio host. Each topic produces an HTML proof, a review record and a tagged A4 PDF in each language.
2. The browser checks that the fonts loaded, no outside requests occurred and all content fit within the page. A small or negative gap above the footer fails the build. Follow the [W3C link annotation guidance](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF11) when editing text or labels.
3. The [independent readback](../scripts/print/check.py) reads text, language, title, page size, tag tree presence and the position and destination of each PDF link. The [QR reader](../scripts/print/read-qr.cjs) checks the actual page rendered at 146 dpi against both the intended address and the clickable links. Neither tool follows those links.
4. Review the rendered pages visually, inspect screenshots for private data and open the intended destinations separately. Publish only approved PDFs. Browser and font versions may affect line breaks. Tag presence alone cannot establish reading order, screen reader usability or physical print quality.

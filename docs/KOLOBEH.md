# Kolobeh

[Otvoriť rozpis](https://ivan-beneda.vezen.chatgpt.site/?p=kolobeh) · [Try the calculator example](https://ivan-beneda.vezen.chatgpt.site/?p=kolobeh&lang=en) · [Watch 36 seconds](https://ivan-beneda.vezen.chatgpt.site/?watch=kolobeh&lang=en) · [Source](../public/play/kolobeh/)

## Dohoda na skúšku

A má sľúbenú kalkulačku na pondelok. B sa prihlásil na rovnaký deň. C si ju potrebuje nechať dva dni. V rozpise pri B vyber **Porovnať** a skús všetky tri možnosti. Pri presune A sa zmení šesť riadkov. Ak B vyhovuje aj nedeľa, ostatní sa nemusia prispôsobiť. Druhý kus by obom umožnil prísť už v pondelok.

Až po dohode stlač **Použiť návrh**. Zámok pod tabuľkou potvrdí konkrétne dni. Ak si chceš pripraviť vlastný týždeň, začni cez **Nový hárok**. Písmená si rozdeľte v skupine. Pred zatvorením si rozpis vytlač alebo ulož do kalendára. Na telefóne máš voľné dni a výsledný rozpis na dvoch samostatných kartách.

![A comparison where B takes Sunday and the other five loans do not move](../public/screens/kolobeh-en/sunday.webp)

## What changes when someone says yes?

The calendar covers seven local dates from the chosen first day. Each of two to eight people can request a calculator, a textbook or a charger for one, two or three consecutive days. The group has one to three copies of the chosen item. All requests in one sheet refer to that item. Return a copy by the end of the last marked day.

| Offer to discuss | Who gets Monday? | What else changes? |
| --- | --- | --- |
| Move the promise | B | A takes Tuesday. C moves to Wednesday and Thursday. D, E and F move one day later. |
| Ask B about Sunday | A | Only B gains a new date. |
| Find another calculator | A and B | The second copy covers B on Monday. |

The comparison keeps the current rota intact until **Use proposal**. No one with a place can lose that place in a suggested change. A lock promises dates. A physical copy number can change when a different loan is added. An item change or a new start date warns about releasing locks. A sample or a new sheet is a separate step that can be undone.

Use the [seminar](https://ivan-beneda.vezen.chatgpt.site/play/kolobeh/?lang=en&week=seminar) to try a harder week. Eight people use two books for a total of thirteen copy-days. B keeps copy one from Thursday through Saturday. Confirm the condition of both copies on the [printed sheet](../public/screens/kolobeh-en/handover.webp).

## How the dates are chosen

[plan.mjs](../public/play/kolobeh/plan.mjs) validates the dates and promises first. It considers every allowed consecutive start and the option of waiting. Each of the seven base-four digits records how many copies are in use on a day. The remaining requests and these digits determine which subproblem is left. At most 4⁷ load patterns are possible per step.

Four rules break ties in order.

1. Serve as many people as possible while honouring every fixed date.
2. If the total is tied, give the next place to the first person in the selected queue. The queue wraps after the final letter.
3. For the same people, maximise the sum of each person's share of preferred days. A single preferred day out of one and all three out of three each count as six sixths. A longer request carries no extra weight.
4. Choose earlier start days in queue order.

A second pass orders the selected intervals by their start date. Each new loan takes the first free copy until it ends, even when it crosses a month or year boundary. A free copy must exist at each start because the schedule has already bounded the number of simultaneous loans. The [tests](../tests/kolobeh.test.mjs) also check every occupied copy and day separately.

The comparison offers at most one suggestion per strategy. It can release one lock or, where needed, review all locks, open a few more days for the person waiting, or add a copy. It can report that no proposal works. It does not search for every possible negotiation. Try changing the length of a request or the queue after discussing that change.

## Controls and exports

- Use arrows in the availability grid. Home and End reach row edges. Ctrl with Home or End reaches the first or last cell of the grid. Space cycles a date. The number keys 0, 1 and 2 mean busy, free and preferred. Tab exits the grid.
- Choose a letter or a loan to edit its duration. Ctrl + Z undoes an edit. Ctrl + Y or Ctrl + Shift + Z repeats it. The page retains up to 90 steps.
- The [calendar writer](../public/play/kolobeh/calendar.mjs) encodes whole days with an exclusive end. The promised 18–20 March loan ends at the beginning of 21 March. Repeated downloads of the same revision in one language have the same bytes. Each edit gets a new revision. Undo restores the previous one.
- Import the final file once. Imports can create duplicates after a change. The file has no reminders, attendees or invitation method. There is no live calendar connection. Printing uses a separate A4 layout with space for condition notes.
- All edits stay in this tab's memory. A reload starts the chosen example again. Neither the independent app nor its built-in examples record a name, send a request to a university or create a booking in a library. The downloads contain the dates and letters chosen on the sheet.

## Evidence from 29 December 2026

The numerical test compares 1,100 small weeks and 1,280 proposals with independent enumeration. It exercises 738 fixed starts in the generated cases, then tests all eight queue positions against the nine copy and duration combinations. Eight Edge tests operate the actual controls, in the standalone page and in the portfolio. They include cancelled and accepted proposals, a new tab, a simulated phone rotation, keyboard focus, a leap day, both clock changes in Los Angeles and the end of 2099.

The independent iCalendar check parsed 17 downloads containing 102 events and 127 copy-days with ical.js 2.2.1. Eight browser print exports each fit one A4 page. A separate pass checked 472 layout states between 288 and 1,920 CSS pixels and ran 60 axe-core 4.14.1 checks. The first run exposed a clipped month and a collision between the edit icon and the loan duration. The second pass found neither. No physical phone, screen reader, printer or external calendar account was used.

From the repository root, use Node 24, Microsoft Edge and a running local build. The default browser target is `http://127.0.0.1:8793/`. Set `QA_BASE` for a different loopback port. Use a new directory each time.

```sh
node --test tests/kolobeh.test.mjs
node --test tests/kolobeh.cjs
```

Set `KO_DIR` to an existing empty directory before the browser tests to keep the 17 calendar files and eight PDFs. The optional checks use locally installed `ical.js@2.2.1` and `axe-core@4.14.1`. Their dependencies stay out of the application bundle. Pass that same directory as the argument to the calendar check. Set `KO_DIR` to a different, empty folder for the layout check.

```sh
node scripts/check-kolobeh-calendar.cjs CalendarExports
node scripts/check-kolobeh-widths.cjs
node scripts/record-kolobeh.cjs NewTake both
```

The [recording script](../scripts/record-kolobeh.cjs) uses Playwright, Microsoft Edge and FFmpeg with libx264. It follows the active keyboard focus. The recording starts with the waiting list, compares all three strategies, confirms Sunday, downloads the file and tests undo before opening the seminar. It captures the actual page at 12 frames per second and outputs a silent 24 fps MP4 with separate Slovak and English captions. The gallery uses original captures in both languages and a rendering of each actual print PDF.

## Sources and credits

The seven-day limit, example dates, group sizes, labels and priority rules are design choices for small study groups. [UCM describes the services of its university library](https://www.ucm.sk/sk/veda-vyskum/publikacna-cinnost-ucm/centrum-informacnych-zdrojov-ucm-trnave/sk/referat-kniznicnych-sluzieb/sk/sluzby-ciz/sluzby.html). This personal planning exercise has no institutional affiliation.

[Google's interval scheduling example](https://developers.google.com/optimization/scheduling/job_shop) informed the uninterrupted loans. The planner uses its own small integer search. The view separates editing from comparison, following the [GOV.UK review pattern](https://design-system.service.gov.uk/patterns/check-answers/). The [WAI grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), [two-header tables](https://www.w3.org/WAI/tutorials/tables/two-headers/) and [target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) informed navigation and layout.

The calendar format follows [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) for folding UTF-8 lines, dates and event identifiers. The distinction between importing and syncing follows [Google Calendar's import guide](https://support.google.com/calendar/answer/37118?hl=en). Sources checked 28–29 December 2026.

The code, bilingual interface, [original SVG illustrations](../public/play/kolobeh/ink.mjs), tests and documentation were developed with Codex assistance. The portfolio supplies the existing Bitter and Manrope typefaces.

import { useEffect, useId, useState } from 'react';
import { ArrowDownToLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { download } from './ui.jsx';
import { shots } from '../lib/survey-shots.js';
import { readBank } from '../lib/survey-load.js';
import { paceCeiling } from '../lib/survey-timing.ts';
import { saveBanks, saveActions, compareVersions, actionsCsv } from '../lib/save-timing.ts';
import { thumbnailUrl } from '../lib/screens.js';
import './save-timing.css';

const number = (ms, t, digits = 2) => (ms + 1e-10).toFixed(digits).replace('.', t(',', '.'));
const tick = (n) => (n === 0 ? 'E' : (n > 0 ? '+' : '−') + Math.abs(n));
const here = (n, t) =>
  n === 0
    ? t('Stlačenie E', 'Press E')
    : n < 0
      ? t('Pred E', 'Before E') + ' · ' + tick(n)
      : t('Po E', 'After E') + ' · ' + tick(n);
const stamp = (take, t) => t(shots[take - 1][1], shots[take - 1][2]);
const id = (n) => String(n).padStart(2, '0');
const limits = ['a', 'b'];
const label = (key) => (key === 'a' ? '1.0.0' : '1.0.1');
const version = (key, pair) => key.toUpperCase() + pair;
const method = 'https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Saves.md';

function CompareStep({ record, spot, move, t }) {
  const round = useId(),
    cursor = spot.offset + 2;
  const choose = (offset) => move({ ...spot, offset });
  const read = (n) =>
    here(n - 2, t) +
    ', ' +
    limits.map((key) => label(key) + ' · ' + number(record[key].values[n], t) + ' ms').join(', ');
  const action = record.change
    ? t('Nová revízia', 'New revision')
    : t('Bez novej revízie', 'No new revision');
  const top = Math.max(60, 10 * Math.ceil(Math.max(record.a.peak, record.b.peak) / 10));
  const pct = (n) => (100 * n) / top + '%';
  return (
    <div className="cpInstrument">
      <div className="cpHead">
        <div>
          <small>
            {t('Záber', 'Shot')} {id(record.take)} · {action}
          </small>
          <h5>{stamp(record.take, t)}</h5>
        </div>
        <dl aria-live="polite" aria-atomic="true">
          <div className="cpPoint">
            <dt>{here(spot.offset, t)}</dt>
            <dd>
              {t('Krok', 'Step')} {record.frame + spot.offset}
            </dd>
          </div>
          {limits.map((key) => (
            <div key={key} className={'cp' + key}>
              <dt>
                <i aria-hidden="true" />
                {version(key, record.pair)} · {label(key)}
              </dt>
              <dd>
                {number(record[key].values[cursor], t)} <span>ms</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div
        className="cpPlot"
        role="radiogroup"
        aria-label={t('Krok pri stlačení E', 'Step around the E input')}
        aria-describedby={round + '-caption'}
      >
        <span className="cpAxis" aria-hidden="true">
          {[top, paceCeiling, 0].map((ms) => (
            <span key={ms} style={{ bottom: pct(ms) }}>
              {ms === 0 ? '0' : ms === top ? top : number(ms, t, 1)}
            </span>
          ))}
        </span>
        <div className="cpField">
          <span className="cpLines" aria-hidden="true">
            {[0, 15, 45, top, paceCeiling].map((ms) => (
              <i
                key={ms}
                className={ms === paceCeiling ? 'cpRate' : ''}
                style={{ bottom: pct(ms) }}
              />
            ))}
          </span>
          {record.a.values.map((ms, n) => (
            <label key={n} className="cpBar" data-key={n === 2 ? 'use' : undefined}>
              <input
                type="radio"
                name={round}
                value={n - 2}
                checked={cursor === n}
                onChange={() => choose(n - 2)}
                aria-label={read(n)}
              />
              <span className="cpInk" aria-hidden="true">
                <i className="cpa" style={{ height: pct(ms) }} />
                <i className="cpb" style={{ height: pct(record.b.values[n]) }} />
              </span>
              <b aria-hidden="true">{tick(n - 2)}</b>
            </label>
          ))}
        </div>
      </div>
      <div className="cpControl">
        <button
          type="button"
          disabled={cursor === 0}
          aria-label={t('Predchádzajúci krok', 'Previous step')}
          onClick={() => choose(spot.offset - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <p id={round + '-caption'}>
          {t(
            'Výška ukazuje trvanie v ms. Čiarkovaná čiara je jedna tridsatina sekundy. Vyber dvojicu stĺpcov alebo použi šípky.',
            'Height shows duration in ms. The dashed line marks 1/30 of a second. Choose a pair of bars or use the arrow keys.',
          )}
        </p>
        <button
          type="button"
          disabled={cursor === 8}
          aria-label={t('Nasledujúci krok', 'Next step')}
          onClick={() => choose(spot.offset + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

// The ticks sit on the same elapsed-time axis in both strips. Never stretch a
// run to fill its track. A single slow step can be followed by a short one.
function Elapsed({ record, spot, t }) {
  const max = Math.max(300, Math.ceil(Math.max(record.a.total, record.b.total) / 5) * 5);
  const width = (ms) => (100 * ms) / max + '%';
  return (
    <figure className="cpElapsed">
      <figcaption>
        {t('Tých istých deväť krokov na časovej osi', 'The same nine steps, laid out in time')}
      </figcaption>
      {limits.map((key) => (
        <div className={'cpTimeline cp' + key} key={key}>
          <b>{version(key, record.pair)}</b>
          <div aria-hidden="true">
            {record[key].values.map((ms, n) => (
              <i
                key={n}
                data-current={n === spot.offset + 2 ? 'yes' : undefined}
                style={{ width: width(ms) }}
              />
            ))}
          </div>
          <span>{number(record[key].total, t)} ms</span>
        </div>
      ))}
      <p>
        {t(
          'Šírka každého poľa je jeho čas. Tmavá značka patrí vybranému kroku. Porovnaj polohu hraníc hneď po E a o krok neskôr.',
          'Each block is as wide as its duration. The dark mark follows your selection. Compare the boundaries just after E and one step later.',
        )}
      </p>
    </figure>
  );
}

function ObservationTable({ record, t }) {
  return (
    <details className="cpFold">
      <summary>{t('Presné časy vybranej dvojice', 'Exact times for this pair')}</summary>
      <table className="cpTable">
        <caption>
          {t('Krok v zábere', 'Step within shot')} {id(record.take)} · ms
        </caption>
        <thead>
          <tr>
            <th scope="col">{t('Krok', 'Step')}</th>
            {limits.map((key) => (
              <th key={key} scope="col">
                {version(key, record.pair)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {record.a.values.map((v, n) => (
            <tr key={n} data-pressed={n === 2 ? 'yes' : undefined}>
              <th scope="row">
                {record.frame + n - 2} <small>{tick(n - 2)}</small>
              </th>
              <td>{number(v, t, 5)}</td>
              <td>{number(record.b.values[n], t, 5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function Totals({ data, t }) {
  const { saves, controls, all } = data;
  const rows = [
    [t('Pri stlačení E', 'At the E input'), 'at'],
    [t('O krok neskôr', 'One step later'), 'next'],
    [t('Najdlhší z deviatich krokov', 'Longest of nine steps'), 'peak'],
    [t('Spolu za deväť krokov', 'Total for nine steps'), 'total'],
    [t('Súčet odchýlok od rytmu', 'Total absolute timing error'), 'error'],
  ];
  return (
    <section className="cpSummary" aria-labelledby="cpTotals">
      <h5 id="cpTotals">{t('Zopakoval sa rozdiel aj inde?', 'Did it happen elsewhere?')}</h5>
      <p>
        {t(
          'Vo všetkých 12 dvojiciach bol krok s uložením vo verzii 1.0.1 kratší. Medián rozdielov v dvojiciach je ',
          'Every one of the 12 matched saves has a shorter interval in 1.0.1. The median paired difference is ',
        )}
        <strong>{number(saves.medianDelta, t)} ms</strong>
        {t('. Najmenší rozdiel je ', '. The smallest difference is ')}
        {number(saves.minDelta, t)} ms{t(', najväčší ', ', the largest ')}
        {number(saves.maxDelta, t)} ms.
      </p>
      <table className="cpTable">
        <caption>{t('Mediány v milisekundách', 'Medians in milliseconds')}</caption>
        <thead>
          <tr>
            <th scope="col">
              {saves.count} {t('zápisov', 'saves')}
            </th>
            <th scope="col">1.0.0</th>
            <th scope="col">1.0.1</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([title, metric]) => (
            <tr key={metric}>
              <th scope="row">{title}</th>
              {limits.map((key) => (
                <td key={key}>{number(saves[key][metric], t)}</td>
              ))}
            </tr>
          ))}
        </tbody>
        <tbody>
          <tr>
            <th scope="row">{t('E bez zápisu · 4 prípady', 'E without saving · 4 cases')}</th>
            {limits.map((key) => (
              <td key={key}>{number(controls[key].at, t)}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p>
        {t(
          'Pri štyroch stlačeniach E bez zápisu zostali obe hodnoty blízko 33,33 ms. Z 3 358 krokov v staršej verzii prekročilo hranicu 1/24 sekundy ',
          'The four E inputs without a save kept both medians near 33.33 ms. Of 3,358 steps per build, the number over 1/24 of a second was ',
        )}
        {all.slowA}
        {t(
          ' krokov. V novšej verzii ju neprekročil ani jeden. Dva dlhé kroky v staršej verzii pripadli na iné miesta než stlačenie E.',
          ' in the old release and zero in the new one. Two of those long intervals fell outside the E inputs.',
        )}
      </p>
    </section>
  );
}

function Notes({ t }) {
  return (
    <details className="expMethod cpNotes">
      <summary>
        {t('Postup merania a štyri zdrojové súbory', 'Method and four source files')}
      </summary>
      <p>
        {t(
          '29. 12. 2026 · Dve verzie hry pre Windows na tom istom počítači. Štyri spustenia v poradí A1, B1, B2, A2. Dvojice porovnávame podľa čísla pokusu. Vždy sme začínali s čistým profilom a prehrali rovnakú trasu s rovnakými vstupmi.',
          '29 Dec 2026 · Two Windows releases on one PC. The order was A1, B1, B2, A2. Pairs match by run number. Each run used a fresh profile and replayed the same route with identical inputs.',
        )}
      </p>
      <p>
        {t(
          'Hra bežala mimo obrazovky pri 30 fps, 1024 × 576, na úrovni kvality 1 v DX12. Zo 16 záberov v každom behu pochádza 1 679 časov. Prvé štyri kroky záberu a prechody medzi zábermi chýbajú zámerne. Počas merania sa neukladali obrázky.',
          'Offscreen at 30 fps, 1024 × 576, quality level 1 in DX12. Each run contains 1,679 intervals across 16 shots. The first four steps of each shot and transitions between shots were excluded. No screenshots were taken during timing.',
        )}
      </p>
      <p>
        {t(
          'Meranie sleduje čas medzi dvoma odčítaniami v hernom vlákne vrátane čakania. Krok E sa končí po spracovaní vstupu. Jeho dĺžka zahŕňa aj ďalšiu prácu hry. Samotné trvanie zápisu skúma samostatný test.',
          'Each reading measures elapsed time between game-thread observations, including waiting. The E interval closes after the input. It includes other work in the game. A separate experiment times the writes themselves.',
        )}
      </p>
      <p>
        {t(
          'Na každú dvojicu pripadá šesť zápisov a dve kontrolné stlačenia E. Pri každom sledujeme dva predošlé kroky, krok E a šesť nasledujúcich. Odchýlky od 1 000/30 ms sčítame v absolútnej hodnote, aby sa dlhý a krátky krok nevyrušili. Pri párnom počte hodnôt je medián priemer dvoch prostredných po zoradení.',
          'Each pair contains six saves and two other E inputs. Each window holds the previous two steps, E and the next six. We sum absolute deviations from 1,000/30 ms to avoid a long step cancelling a short one. With an even sample size the median is the mean of the middle two sorted values.',
        )}
      </p>
      <p>
        {t(
          'Spolu s ukladaním sa zmenil aj indikátor zápisu a príprava grafických stavov. Stav vyrovnávacej pamäte ovládača sme nekontrolovali. Meranie preto porovnáva celé vydania. Nemožno z neho určiť čas GPU, oneskorenie displeja ani výkon bez limitu fps.',
          'The save indicator and the scheduling of graphics work changed too. Driver caches were uncontrolled. The comparison covers whole releases. It cannot establish GPU time, display latency or uncapped frame rate.',
        )}
      </p>
      <div>
        <a href={method} target="_blank" rel="noreferrer">
          {t('Zostava a opakovanie testu', 'Setup and reproduction')}
        </a>
        <a
          href="https://github.com/Ivan-Beneda/medznik/blob/dadf07440f63d25df6179f734f99d9cade651643/Docs/Checkpoint.md"
          target="_blank"
          rel="noreferrer"
        >
          {t('Trvanie samotného zápisu', 'Time spent writing')}
        </a>
        {saveBanks.map(({ run, url }) => (
          <a key={run} href={url} download>
            {run} · CSV
          </a>
        ))}
      </div>
    </details>
  );
}

function Desk({ data, t, spot, move }) {
  const row = data.windows.find((w) => w.take === spot.take && w.pair === spot.pair);
  const en = t(false, true);
  const update = (patch) => move({ ...spot, offset: 0, ...patch });
  return (
    <>
      <div className="cpTools">
        <label>
          {t('Miesto na trase', 'Location on route')}
          <select
            value={spot.take}
            onChange={(e) => update({ take: Number(e.currentTarget.value) })}
            className="cpTake"
          >
            {saveActions.map((item) => (
              <option key={item.take} value={item.take}>
                {id(item.take)} · {stamp(item.take, t)}
                {item.change ? '' : t(' · bez zápisu', ' · no save')}
              </option>
            ))}
          </select>
        </label>
        <div className="cpPairs" role="group" aria-label={t('Porovnávané behy', 'Runs to compare')}>
          {[1, 2].map((pair) => (
            <button
              type="button"
              key={pair}
              aria-pressed={pair === spot.pair}
              onClick={() => move({ ...spot, pair })}
            >
              A{pair} / B{pair}
            </button>
          ))}
        </div>
        <button
          className="expCsv cpDownload"
          type="button"
          onClick={() => download(actionsCsv(data.windows), 'medznik-1.0.0-1.0.1.csv', 'text/csv')}
        >
          <ArrowDownToLine aria-hidden="true" />
          {t('Všetky okná · CSV', 'All windows · CSV')}
        </button>
      </div>
      <div className="cpDesk">
        <div>
          <CompareStep record={row} spot={spot} move={move} t={t} />
          <Elapsed record={row} spot={spot} t={t} />
          <ObservationTable record={row} t={t} />
        </div>
        <aside className="cpLook">
          <figure>
            <img
              src={thumbnailUrl('medznik', shots[row.take - 1][3], en)}
              width="368"
              height="207"
              alt=""
            />
            <figcaption>
              {t('Ilustračný záber z hry', 'Related gameplay still')} ·{' '}
              {t('mimo merania', 'separate run')}
            </figcaption>
          </figure>
          <h5>
            {row.change
              ? t('Hra ukladá postup', 'The game saves progress')
              : t('Stlačenie bez zápisu', 'Same key, no save')}
          </h5>
          <p>
            {row.change
              ? t(
                  'Staršia verzia čakala na zápis. V novej verzii môže hra pokračovať, kým sa stránka denníka ukladá na pozadí. Až po opätovnom prečítaní sa zobrazí značka úspechu.',
                  'The old release waited for a write. The new one can keep running while a background worker saves the page. A tick appears only after a successful readback.',
                )
              : t(
                  'Pri tomto stlačení E sa stav denníka nemení. Pomáha oddeliť vplyv samotného vstupu od úkonov, ktoré ukladajú postup.',
                  'This E input leaves the journal unchanged. It helps distinguish pressing the key itself from actions that save progress.',
                )}
          </p>
          <div
            className="cpShortcuts"
            role="group"
            aria-label={t('Porovnať dva kroky', 'Compare two steps')}
          >
            <button
              type="button"
              onClick={() => move({ ...spot, offset: 0 })}
              aria-pressed={spot.offset === 0}
            >
              {t('Stlačenie E', 'Press E')}
            </button>
            <button
              type="button"
              onClick={() => move({ ...spot, offset: 1 })}
              aria-pressed={spot.offset === 1}
            >
              {t('Krok +1', 'Step +1')}
            </button>
          </div>
          <p className="cpTry">
            {row.change
              ? t(
                  'Na kontrolu skús telefón, kde sa postup neukladá.',
                  'For a control, try the telephone. It does not save progress.',
                )
              : t(
                  'Porovnaj s meraním z bodu A. Tam sa už postup ukladá.',
                  'Compare this with station A, where the game saves progress.',
                )}
          </p>
          <button
            type="button"
            className="cpJump"
            onClick={() => update({ take: row.change ? 6 : 9 })}
          >
            {row.change
              ? t('06 · Poľný telefón', '06 · Field telephone')
              : t('09 · Meranie z bodu A', '09 · Bearing from A')}{' '}
            <ChevronRight aria-hidden="true" />
          </button>
        </aside>
      </div>
      <Totals data={data} t={t} />
      <Notes t={t} />
    </>
  );
}

export default function SaveTiming({ t, active, spot, move }) {
  const [report, setReport] = useState(null),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (!active || report) return;
    const controller = new AbortController();
    fail(false);
    Promise.all(saveBanks.map(async (bank) => [bank.run, await readBank(bank, controller.signal)]))
      .then((pairs) => {
        if (!controller.signal.aborted) setReport(compareVersions(Object.fromEntries(pairs)));
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [active, report, attempt]);
  if (!active) return null;
  return (
    <section className="expedition cpStudy" aria-labelledby="cpTitle">
      <div className="expHead">
        <div>
          <small>MEDZNÍK · Windows · 1.0.0 / 1.0.1</small>
          <h4 id="cpTitle">{t('Čo sa deje pri ukladaní?', 'What happens during a save?')}</h4>
        </div>
        {report && (
          <p>
            {t(
              'Pri 12 zápisoch klesol medián trvania kroku zo ',
              'Across 12 saves the median step fell from ',
            )}
            <strong>{number(report.saves.a.at, t)} ms</strong>
            {t(' na ', ' to ')}
            <strong>{number(report.saves.b.at, t)} ms</strong>.{' '}
            {t(
              'Porovnaj aj krok hneď po ňom. Hra bežala s limitom 30 fps.',
              'Check the following step too. Both builds were capped at 30 fps.',
            )}
          </p>
        )}
      </div>
      {report ? (
        <Desk data={report} t={t} spot={spot} move={move} />
      ) : failed ? (
        <div className="expPending" role="alert">
          {t('Nepodarilo sa overiť všetky štyri behy.', 'Could not verify all four runs.')}
          <button
            type="button"
            onClick={() => {
              fail(false);
              retry((i) => i + 1);
            }}
          >
            {t('Skúsiť znova', 'Try again')}
          </button>
        </div>
      ) : (
        <p className="expPending" role="status">
          {t('Overujem štyri behy…', 'Verifying four runs…')}
        </p>
      )}
    </section>
  );
}

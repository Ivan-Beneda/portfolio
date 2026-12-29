import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownToLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { download } from './ui.jsx';
import {
  paceSummary,
  paceScale,
  paceCeiling,
  readSurvey,
  pairSurvey,
  compareCsv,
  sharedSpikes,
  otherSpike,
} from '../lib/survey-timing.ts';
import { banks, shots } from '../lib/survey-shots.js';
import { thumbnailUrl } from '../lib/screens.js';
import './survey.css';

const counts = shots.map((s) => s[0]);
const labels = (take, t) =>
  take
    ? String(take).padStart(2, '0') + '  ' + t(shots[take - 1][1], shots[take - 1][2])
    : t('Celá trasa · 16 záberov', 'All 16 shots');
const fixed = (n, t, places = 2) => (n + 1e-10).toFixed(places).replace('.', t(',', '.'));
const names = (i, t) => (i ? t('Vysoká', 'High') : t('Stredná', 'Medium'));
const sizes = ['1024 × 576', '1440 × 810'];
const purpose = 'https://github.com/Ivan-Beneda/medznik/blob/main/Docs/Timing.md';

async function readBank({ url, sha }, signal) {
  const res = await fetch(url, { signal, credentials: 'omit', redirect: 'error' });
  if (!res.ok) throw new Error('Missing local asset');
  const bytes = await res.arrayBuffer();
  if (bytes.byteLength > 96000) throw new Error('Unexpected survey length');
  const id = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
  if (id !== sha) throw new Error('Unexpected survey revision');
  return readSurvey(new TextDecoder().decode(bytes), counts);
}

// Two small multiples. Match by take and observation and break the line at every cut.
function lines(rows, { bottom, top }) {
  const x = (i) => ((1000 * i) / (rows.length - 1)).toFixed(2);
  const y = (ms) => (104 - (100 * (ms - bottom)) / (top - bottom)).toFixed(3);
  const series = (key) =>
    rows
      .map((r, i) => (r.take !== rows[i - 1]?.take ? 'M' : 'L') + x(i) + ' ' + y(r[key]))
      .join(' ');
  return {
    a: series('a'),
    b: series('b'),
    base: y(paceCeiling),
    cuts: rows.flatMap((r, i) => (i && rows[i - 1].take !== r.take ? [x(i - 0.5)] : [])),
  };
}
function Axis({ rows, cursor, move, t }) {
  function find(e) {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - left) / width));
    move(Math.round(p * (rows.length - 1)));
  }
  const chart = useMemo(() => {
    const bounds = paceScale(rows);
    return { ...bounds, ...lines(rows, bounds) };
  }, [rows]);
  const r = rows[cursor];
  const pct = cursor / (rows.length - 1);
  const mark = (value) => String(value).replace('.', t(',', '.'));
  const top = mark(chart.top),
    bottom = mark(chart.bottom);
  return (
    <div className="expPlot" style={{ '--pick': pct * 100 + '%' }}>
      {['a', 'b'].map((key, i) => (
        <div className="expStrip" data-run={key} key={key}>
          <div className="expStripLabel">
            <span>
              <b>{key.toUpperCase()}</b> {names(i, t)}
            </span>
            <small>{sizes[i]}</small>
            <strong>{fixed(r[key], t)} ms</strong>
          </div>
          <div className="expScale" aria-hidden="true">
            <span>{top}</span>
            <span>{bottom}</span>
          </div>
          <div className="expPaper" onClick={find} aria-hidden="true">
            <svg
              viewBox="0 0 1000 108"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              {chart.cuts.map((x) => (
                <line className="expBreak" key={x} x1={x} x2={x} y1="0" y2="108" />
              ))}
              <line className="expBase" x1="0" x2="1000" y1={chart.base} y2={chart.base} />
              <path className="expLine" d={chart[key]} />
            </svg>
            <span
              className="expCursor"
              aria-hidden="true"
              style={{
                '--ms':
                  ((104 - (100 * (r[key] - chart.bottom)) / (chart.top - chart.bottom)) * 100) /
                    108 +
                  '%',
              }}
            />
          </div>
        </div>
      ))}
      <div className="expSlider">
        <input
          type="range"
          min="0"
          max={rows.length - 1}
          value={cursor}
          aria-label={t('Poradie merania v úseku', 'Reading within the selection')}
          aria-valuetext={`${cursor + 1} / ${rows.length} · ${labels(r.take, t)} · ${t('snímka', 'frame')} ${r.frame} · A ${fixed(r.a, t)} ms · B ${fixed(r.b, t)} ms`}
          onChange={(e) => move(Number(e.currentTarget.value))}
        />
        <div className="expRangeEnds">
          <button
            type="button"
            disabled={cursor === 0}
            aria-label={t('−1 · O jedno meranie späť', '−1 · Previous reading')}
            onClick={() => move(cursor - 1)}
          >
            −1
          </button>
          <strong>
            {cursor + 1} / {rows.length}
          </strong>
          <button
            type="button"
            disabled={cursor === rows.length - 1}
            aria-label={t('+1 · O jedno meranie vpred', '+1 · Next reading')}
            onClick={() => move(cursor + 1)}
          >
            +1
          </button>
        </div>
      </div>
    </div>
  );
}

function Comparison({ data, t }) {
  const [cut, setCut] = useState(0),
    [limit, change] = useState(40),
    [idx, move] = useState(() => paceSummary(data, 'b', 40).peak);
  const rows = useMemo(() => (cut ? data.filter((row) => row.take === cut) : data), [cut, data]);
  const stats = useMemo(() => ['a', 'b'].map((k) => paceSummary(rows, k, limit)), [rows, limit]);
  const cursor = Math.min(idx, rows.length - 1),
    row = rows[cursor];
  function choose(id) {
    if (id === cut) return;
    const next = id ? data.filter((r) => r.take === id) : data;
    const current = next.indexOf(row);
    setCut(id);
    move(current >= 0 ? current : paceSummary(next, 'b', limit).peak);
  }
  const en = t(false, true);
  const showGrade = (i) => t('Maximum ', 'Longest ') + (i ? 'B' : 'A');
  const limitLabel = t('Dlhšie ako', 'Longer than') + ' ' + limit + ' ms';
  const hits = useMemo(() => sharedSpikes(rows, limit), [rows, limit]);
  const anomaly = hits.indexOf(cursor);
  const refShot = shots[row.take - 1][3];
  const plot = useRef(null);
  function focusPlot() {
    const dial = plot.current?.querySelector('input[type="range"]');
    if (!dial) return;
    dial.focus({ preventScroll: true });
    const { top, bottom } = plot.current.getBoundingClientRect();
    if (top < 76 || bottom > window.innerHeight)
      dial.closest('.expPlot')?.scrollIntoView({ block: 'center' });
  }
  return (
    <>
      <div className="expTools">
        <div className="expScenes">
          <button
            aria-label={t('Predchádzajúci záber', 'Previous shot')}
            disabled={!cut}
            onClick={() => choose(cut - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <label>
            <span>{t('Porovnať zábery', 'Compare shots')}</span>
            <select value={cut} onChange={(e) => choose(Number(e.currentTarget.value))}>
              {Array.from({ length: shots.length + 1 }, (_, id) => (
                <option value={id} key={id}>
                  {labels(id, t)}
                </option>
              ))}
            </select>
          </label>
          <button
            aria-label={t('Ďalší záber', 'Next shot')}
            disabled={cut === shots.length}
            onClick={() => choose(cut + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
        <button
          className="expCsv"
          onClick={() =>
            download(
              compareCsv(rows),
              'medznik-' + (cut ? 'take-' + cut : 'all') + '.csv',
              'text/csv',
            )
          }
        >
          <ArrowDownToLine aria-hidden="true" />
          {t('Vybraný úsek', 'Selection')} · CSV
        </button>
      </div>
      <div className="expCompare">
        <div className="expGraph" ref={plot}>
          <figure>
            <figcaption className="expCaption">
              <span>{t('Čas medzi meraniami', 'Time between readings')} · ms</span>
              <span>
                {t('Limit', 'Cap')} {fixed(paceCeiling, t)} ms
              </span>
            </figcaption>
            <Axis rows={rows} cursor={cursor} move={move} t={t} />
          </figure>
          <div className="expJumps">
            <button
              aria-label={t('Predchádzajúca spoločná odchýlka', 'Previous shared spike')}
              disabled={!hits.length}
              onClick={() => move(otherSpike(hits, cursor, -1))}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <div>
              <b>
                {t('V oboch nad', 'Both over')} {limit} ms
              </b>
              <strong>
                {anomaly < 0
                  ? t('Spolu', 'Total') + ' ' + hits.length
                  : anomaly + 1 + ' / ' + hits.length}
              </strong>
            </div>
            <button
              aria-label={t('Ďalšia spoločná odchýlka', 'Next shared spike')}
              disabled={!hits.length}
              onClick={() => move(otherSpike(hits, cursor, 1))}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
          <div className="expAt">
            <img width="174" height="98" src={thumbnailUrl('medznik', refShot, en)} alt="" />
            <div>
              <small>{t('Ilustračný záber z hry', 'Related gameplay still')}</small>
              <strong>{labels(row.take, t)}</strong>
              <span>
                {t('Snímka', 'Frame')} {row.frame} · A {fixed(row.a, t)} ms · B {fixed(row.b, t)} ms
              </span>
            </div>
            <button onClick={() => choose(cut ? 0 : row.take)}>
              {cut ? t('Celá trasa', 'All shots') : t('Len tento záber', 'Isolate shot')}
            </button>
          </div>
        </div>
        <div className="expRead">
          <table>
            <caption>
              {t('Vybraný úsek', 'Selection summary')} · {rows.length} {t('dvojíc', 'pairs')}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t('Intervaly', 'Intervals')}</th>
                <th scope="col">A</th>
                <th scope="col">B</th>
              </tr>
            </thead>
            <tbody>
              {[
                [t('Medián', 'Median'), 'median'],
                ['P95', 'p95'],
                ['P99', 'p99'],
                [t('Maximum', 'Longest'), 'max'],
              ].map(([label, key]) => (
                <tr key={key}>
                  <th scope="row">
                    {label} <small>ms</small>
                  </th>
                  {stats.map((s, i) => (
                    <td key={i}>{fixed(s[key], t)}</td>
                  ))}
                </tr>
              ))}
              <tr className="expCount">
                <th scope="row">{limitLabel}</th>
                {stats.map((s, i) => (
                  <td key={i}>{s.above}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <label>
            {t('Počítať intervaly nad', 'Count intervals over')}
            <select value={limit} onChange={(e) => change(Number(e.currentTarget.value))}>
              {[34, 35, 40, 50].map((n) => (
                <option key={n} value={n}>
                  {n} ms
                </option>
              ))}
            </select>
          </label>
          <div className="expGo">
            {stats.map((s, i) => (
              <button
                key={i}
                aria-label={
                  showGrade(i) + ' · ' + t('Nájsť najdlhší interval', 'Find longest interval')
                }
                onClick={() => {
                  move(s.peak);
                  focusPlot();
                }}
              >
                {showGrade(i)}
              </button>
            ))}
          </div>
          <p className="expResult" role="status">
            {labels(cut, t)} · {limitLabel} · A {stats[0].above}/{rows.length} · B {stats[1].above}/
            {rows.length} · {t('Spolu v oboch', 'Shared')} {hits.length}
          </p>
          <p className="expNote">
            {t(
              'Hranica mení len počet odchýlok. Obe krivky ukazujú všetky intervaly v úseku.',
              'Changing the threshold only affects counts. Both plots keep every reading in the selection.',
            )}
          </p>
        </div>
      </div>
      <div className="expFinding">
        <strong>{t('Prečo si všímať aj ďalšiu snímku?', 'Why check the following frame?')}</strong>
        <p>
          {t(
            'Na šiestich miestach trval interval v oboch behoch vyše 40 ms. Vždy sa to stalo pri stlačení E. Pri prvom zameraní v behu A nasledovalo po 52,66 ms iba 14,16 ms. Priemer tento výkyv skryje. Zo samotného načasovania sa nedá určiť príčina.',
            'Six positions in the full route exceeded 40 ms in both runs. Each coincided with an E interaction. For the first bearing in run A, a 52.66 ms interval was followed by just 14.16 ms. The average hides this swing. Timing alone does not establish a cause.',
          )}
        </p>
        <button
          onClick={() => {
            setCut(9);
            move(158 - 4);
            change(40);
            focusPlot();
          }}
        >
          {t('Pozrieť bod A · snímka 158', 'Inspect station A · frame 158')}
        </button>
      </div>
    </>
  );
}

export default function SurveyTiming({ t, active }) {
  const [data, store] = useState(null),
    [failed, fail] = useState(false),
    [attempt, again] = useState(0);
  useEffect(() => {
    if (!active || data) return;
    const controller = new AbortController();
    fail(false);
    Promise.all(banks.map((b) => readBank(b, controller.signal)))
      .then(([a, b]) => {
        if (!controller.signal.aborted) store(pairSurvey(a, b));
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [active, data, attempt]);
  if (!active) return null;
  return (
    <section className="expedition" aria-labelledby="expeditionTitle">
      <div className="expHead">
        <div>
          <small>MEDZNÍK · Windows · 30 fps</small>
          <h4 id="expeditionTitle">{t('Ako pravidelne beží hra?', 'How even is the pace?')}</h4>
        </div>
        <p>
          {t(
            'Rovnakých 16 záberov pri dvoch nastaveniach. Posuň značku alebo nájdi najdlhší interval. Grafy používajú spoločnú mierku.',
            'Same 16 shots, two settings. Move the marker or jump to the longest interval. The plots share a scale.',
          )}
        </p>
      </div>
      {data ? (
        <Comparison data={data} t={t} />
      ) : failed ? (
        <div className="expPending" role="alert">
          {t('Nepodarilo sa overiť oba záznamy.', 'Could not verify both recordings.')}
          <button
            onClick={() => {
              fail(false);
              again((i) => i + 1);
            }}
          >
            {t('Skúsiť znova', 'Try again')}
          </button>
        </div>
      ) : (
        <p className="expPending" role="status">
          {t('Načítavam merania oboch behov…', 'Loading both runs…')}
        </p>
      )}
      <details className="expMethod">
        <summary>{t('Ako vznikli merania', 'How the runs were measured')}</summary>
        <p>
          {t(
            'Oba behy prebehli na rovnakom počítači s limitom 30 snímok za sekundu. Čas na hernom vlákne zahŕňa aj čakanie. Nevyjadruje čas samotnej grafickej karty ani odozvu displeja. Pri druhom behu sa súčasne zmenili detaily aj rozlíšenie.',
            'The same PC replayed both runs with a 30 fps cap. Intervals on the game thread include waiting. They do not measure GPU work or display latency. Resolution and quality both changed for the second run.',
          )}
        </p>
        <p>
          {t(
            'Načítanie, presuny medzi zábermi a prvé štyri snímky každého záberu sú vynechané. Hra pri meraní neukladala obrázky. Pozície v grafoch zodpovedajú poradiu meraní. Prerušovaná čiara je 1/30 sekundy. Prah na počítanie si zvolíš sám.',
            'Loading, travel between shots and the first four frames of each shot are excluded. The game wrote no images during timing. Horizontal positions indicate observation order. The dashed rule is 1/30 second. The count threshold is adjustable.',
          )}
        </p>
        <p>
          {t(
            'P95 je hodnota na pozícii 0,95 × počet meraní po zoradení od najkratšieho intervalu. Pozíciu zaokrúhľujeme nahor a počítame od 1. Pri krátkych záberoch sa P99 často rovná maximu. Z každého nastavenia pochádza jeden beh.',
            'P95 is the interval at rank 0.95 × sample size after sorting from shortest to longest. Round the rank up and count from one. With small samples, P99 often equals the maximum. Each setting has a single run.',
          )}
        </p>
        <p>
          <strong>{t('Koľko trvalo uloženie?', 'How long did a save take?')}</strong>{' '}
          {t(
            'V ďalších šiestich behoch pri 1024 × 576 mala polovica behov časovače aj v kóde ukladania. V nich sa postup zapísal 18-krát. Medián bol 5,22 ms. Najdlhší interval celej série trval 63,97 ms a neprebehol v ňom žiadny zápis. Tieto nové merania sú oddelené od grafov vyššie.',
            'Three of six additional runs at 1024 × 576 timed the save code. Across those 18 writes the median was 5.22 ms. The longest interval in the series took 63.97 ms and contained no write. This follow-up is separate from the two runs plotted above.',
          )}
        </p>
        <div>
          <a href={purpose} target="_blank" rel="noreferrer">
            {t('Metodika a zostava', 'Method and PC')}
          </a>
          <a
            href="https://github.com/Ivan-Beneda/medznik/blob/dadf07440f63d25df6179f734f99d9cade651643/Docs/Checkpoint.md"
            target="_blank"
            rel="noreferrer"
          >
            {t('Šesť ďalších behov a časy zápisov', 'Six more runs and save timings')}
          </a>
          {banks.map((b, i) => (
            <a key={b.url} href={b.url} download>
              {i ? 'B' : 'A'} · {sizes[i]} CSV
            </a>
          ))}
        </div>
      </details>
    </section>
  );
}

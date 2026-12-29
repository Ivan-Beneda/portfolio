'use client';
import { useEffect, useState } from 'react';
import {
  Download,
  Printer,
  FileChartColumn,
  Aperture,
  Layers2,
  ArrowDown,
  ArrowUp,
  Mountain,
} from 'lucide-react';
import measurements from '../lib/measurements.json';
import { milliseconds, scenario } from '../lib/geometry.ts';
import GeometryReport, { MeasureSummary, RunLedger } from './GeometryReport.jsx';
import { download } from './ui.jsx';

import TraceDesk from './TraceDesk.jsx';
import SurveyTiming from './SurveyTiming.jsx';
import SaveTiming from './SaveTiming.jsx';
import MenuTiming from './MenuTiming.jsx';
import { menuHome, markerId, readMarker } from '../lib/menu-timings.ts';
import { initialSpot, readSpot, spotId } from '../lib/save-timing.ts';
import { surveyViews, isSurvey, defaultBench, readBench, benchId } from '../lib/frame-links.js';
const hues = ['#075d59', '#b44a28', '#3c506f'];
const percent = (n, t) => Math.abs(n).toFixed(1).replace('.', t(',', '.')) + t(' %', '%');

// An explanatory sketch for each visibility problem, not an image of the measured level.
function WireScene({ scene }) {
  const n = scene === 'S1' ? 13 : scene === 'S3' ? 6 : 4,
    d = 34 / n;
  function point(i, j) {
    const u = i / n - 0.5,
      v = j / n - 0.5;
    const h =
      scene === 'S3' || scene === 'S4'
        ? 0
        : 26 * Math.exp(-10 * (u * u + v * v)) * (0.9 + 0.1 * Math.cos(21 * v));
    return (38 + d * (i - j)).toFixed(2) + ',' + (28 + (i + j - n) * d * 0.42 - h).toFixed(2);
  }
  const lines = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => point(i, j)),
  );
  return (
    <svg
      viewBox="0 0 76 48"
      className="sceneWire"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth=".72"
      aria-hidden="true"
    >
      {lines.map((l, i) => (
        <g key={i}>
          <polyline points={l.join(' ')} />
          <polyline points={lines.map((x) => x[i]).join(' ')} />
        </g>
      ))}
      {scene === 'S3' && (
        <g strokeWidth="1.1">
          <path d="M37 18l1-15 25 10v17Z" fill="#ffca47" />
          <path d="M10 28V12l29 12v16Z" fill="#f3f4e9" />
          <path d="M10 12l8-3 29 12-8 3m0 16 8-3V21" fill="#bbd3c4" />
        </g>
      )}
      {scene === 'S4' &&
        [
          [8, 7],
          [37, 3],
          [24, 18],
        ].map(([x, y]) => (
          <g key={x} transform={'translate(' + x + ' ' + y + ')'} strokeWidth="1">
            <path fill="#f4f4e9" d="M1 22V2l22-1v22Z" />
            <path fill="#ffca47" d="M4 20Q2 5 19 4Q22 18 4 20Z" />
            <path d="M3 21 18 6M9 10l-1 6 8-2" />
          </g>
        ))}
    </svg>
  );
}
function Atlas({ t, scenes, metric, scene, res, inspect }) {
  const cells = Object.keys(scenes).flatMap((s) =>
    [1920, 2560].map((width) => ({ s, width, ...scenario(measurements, s, width, metric) })),
  );
  return (
    <section className="scenarioMatrix" aria-label={t('Všetky konfigurácie', 'All configurations')}>
      <div>
        <h4>{t('Nanite oproti LOD', 'Nanite versus LOD')}</h4>
        <span>{t('Rozdiel mediánov v percentách', 'Percentage change in medians')}</span>
      </div>
      <div
        className="matrix"
        role="group"
        aria-label={t('Vybrať scénu a rozlíšenie', 'Select a scene and resolution')}
      >
        <span></span>
        <b>1080p</b>
        <b>1440p</b>
        {cells
          .filter((_, i) => !(i % 2))
          .map((r, i) => (
            <div className="matrixLine" key={r.s}>
              <strong>{scenes[r.s]}</strong>
              {cells.slice(i * 2, i * 2 + 2).map((c) => (
                <button
                  key={c.width}
                  aria-pressed={c.width === res && c.s === scene}
                  aria-label={
                    scenes[c.s] +
                    ' ' +
                    c.width +
                    ' · ' +
                    (c.diff >= 0 ? '+' : '−') +
                    percent(c.diff, t)
                  }
                  data-change={c.diff < 0 ? 'lower' : 'higher'}
                  onClick={() => inspect({ res: c.width, scene: c.s })}
                >
                  {c.diff < 0 ? '−' : '+'}
                  {percent(c.diff, t)}
                </button>
              ))}
            </div>
          ))}
      </div>
      <p>
        {t(
          'Záporné číslo znamená kratší čas pri Nanite. Vyber políčko a pozri si jednotlivé behy.',
          'Negative values indicate less time with Nanite. Choose a cell to inspect the runs.',
        )}
      </p>
    </section>
  );
}

export default function FrameLab({ t, onStudy }) {
  const [view, setView] = useState(defaultBench),
    [panel, show] = useState('bench'),
    [survey, chooseSurvey] = useState('medznik'),
    [spot, setSpot] = useState(initialSpot),
    [marker, setMarker] = useState(menuHome);
  const { scene, res, metric, run } = view;
  const pretty = (n) => milliseconds(n, t(',', '.'));
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mode = params.get('study');
    if (!isSurvey(mode) && mode !== 'protisvit') {
      const current = mode === 'nanite' ? readBench(params.get('point')) : defaultBench;
      setView(current);
      onStudy?.({ mode: 'nanite', point: benchId(current) });
      return;
    }
    show(isSurvey(mode) ? 'survey' : 'sample');
    if (isSurvey(mode)) chooseSurvey(mode);
    const selected = mode === 'checkpoint' ? readSpot(params.get('point')) : initialSpot;
    const reading = mode === 'pipeline' ? readMarker(params.get('point')) : menuHome;
    setSpot(selected);
    setMarker(reading);
    onStudy?.({ mode, point: mode === 'pipeline' ? markerId(reading) : spotId(selected) });
  }, [onStudy]);
  function updateAddress(mode, point) {
    onStudy?.({ mode, point });
    const url = new URL(location.href);
    if (mode && (mode !== 'nanite' || point)) url.searchParams.set('study', mode);
    else url.searchParams.delete('study');
    if (point) url.searchParams.set('point', point);
    else url.searchParams.delete('point');
    history.replaceState(history.state, '', url);
  }
  function inspect(selection) {
    const next = { ...view, ...selection };
    setView(next);
    updateAddress('nanite', benchId(next));
  }
  function chooseWork(id, study = survey, selected = spot, reading = marker) {
    show(id);
    chooseSurvey(study);
    setSpot(selected);
    setMarker(reading);
    if (id === 'bench') {
      updateAddress('nanite', benchId(view));
      return;
    }
    const mode = id === 'sample' ? 'protisvit' : id === 'survey' ? study : '';
    const point =
      mode === 'checkpoint' ? spotId(selected) : mode === 'pipeline' ? markerId(reading) : '';
    updateAddress(mode, point);
  }
  const scenes = {
    S1: t('Detailná geometria', 'High detail'),
    S2: 'Low poly',
    S3: t('Zakrytie', 'Occlusion'),
    S4: t('Listy', 'Leaf cards'),
  };
  const variants = {
    N: 'Nanite',
    L: t('Klasické LOD', 'Traditional LODs'),
    R: t('Plný model', 'Full source'),
  };
  const metrics = {
    f: t('Čas snímky', 'Frame time'),
    g: t('Čas GPU', 'GPU time'),
    p: t('P99 času snímky', 'P99 frame time'),
  };
  const comparison = Object.fromEntries(
    Object.keys(metrics).map((m) => [m, scenario(measurements, scene, res, m)]),
  );
  const { runs, rows, diff } = comparison[metric];
  const max = Math.ceil(Math.max(...rows.map((r) => r.high)) * 2.08) / 2;
  const pct = percent(diff, t);
  function exportRows() {
    download(
      [
        'scene,variant,width,height,run,frame_mean_ms,gpu_mean_ms,frame_p99_ms',
        ...runs.map((r) => [r.s, r.v, r.w, (r.w * 9) / 16, r.i, r.f, r.g, r.p].join(',')),
      ].join('\n'),
      'nanite-' + scene + '-' + res + '.csv',
      'text/csv',
    );
  }

  return (
    <div className="bench measureDesk">
      <div className="instrumentBar">
        <div className="benchStamp" aria-hidden="true">
          <svg width="48" height="28" viewBox="0 0 48 28">
            <path
              d="M1 19h8l5-12 8 18 5-15 4 9h15"
              stroke="currentColor"
              fill="none"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M38 3v23" stroke="currentColor" strokeDasharray="1 2" />
          </svg>
          F<span>/</span>L
        </div>
        <div className="benchModes" role="group" aria-label={t('Pracovisko', 'Workspace')}>
          {[
            ['bench', 'Nanite', Layers2],
            ['sample', 'Protisvit', Aperture],
            ['survey', 'Medzník', Mountain],
            ['custom', t('Vlastné dáta', 'My data'), FileChartColumn],
          ].map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              aria-pressed={id === panel}
              onClick={() => chooseWork(id)}
            >
              <Icon aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <span className="deskMark">
          {panel === 'bench'
            ? 'UE 5.7.4 · DX12'
            : panel === 'sample' || panel === 'survey'
              ? 'UE 5.9.0 · DX12'
              : t('LOKÁLNE', 'OFFLINE')}
        </span>
      </div>
      {panel === 'bench' && (
        <div className="benchBody">
          <div className="benchHero">
            <WireScene scene={scene} />
            <div>
              <small>
                {t('Porovnanie geometrie', 'Geometry comparison')} · {t('120 behov', '120 runs')}
              </small>
              <h4>
                {scenes[scene]} <span>/ {res === 1920 ? '1080' : '1440'}p</span>
              </h4>
            </div>
            <div className="geometryExport">
              <button type="button" className="csvBench" onClick={exportRows}>
                <Download aria-hidden="true" />
                CSV
              </button>
              <button type="button" onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                {t('Tlačiť A4', 'Print A4')}
              </button>
            </div>
          </div>
          <div className="benchFilters">
            {[
              [
                t('Scéna', 'Scene'),
                scene,
                Object.entries(scenes).map(([k, v]) => [k, k + ' · ' + v]),
                (scene) => inspect({ scene }),
              ],
              [
                t('Rozlíšenie', 'Resolution'),
                res,
                [
                  [1920, '1920 × 1080'],
                  [2560, '2560 × 1440'],
                ],
                (v) => inspect({ res: Number(v) }),
              ],
              [
                t('Metrika', 'Metric'),
                metric,
                Object.entries(metrics),
                (metric) => inspect({ metric }),
              ],
            ].map(([label, value, choices, set]) => (
              <label key={label}>
                {label}
                <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
                  {choices.map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="inspection">
            <section className="runChart" aria-label={t('Porovnanie behov', 'Run comparison')}>
              <div className="metricHeadline">
                <strong>{metrics[metric]} · ms</strong>
                <div
                  className="runPicks"
                  role="group"
                  aria-label={t('Zvýrazniť beh', 'Highlight run')}
                >
                  {[null, 0, 1, 2, 3, 4].map((i) => (
                    <button
                      key={i ?? 'all'}
                      type="button"
                      onClick={() => inspect({ run: i })}
                      aria-pressed={run === i}
                      aria-label={i === null ? t('Medián', 'Median') : t('Beh ', 'Run ') + (i + 1)}
                    >
                      {i === null ? t('Medián', 'Median') : i + 1}
                    </button>
                  ))}
                </div>
              </div>
              <span className="geometryStatus" role="status" aria-atomic="true">
                {run === null ? t('Medián', 'Median') : t('Beh ', 'Run ') + (run + 1)}
                {' · '}
                {rows
                  .map(
                    (r) =>
                      variants[r.v] + ' ' + pretty(run === null ? r.value : r.values[run]) + ' ms',
                  )
                  .join(', ')}
              </span>
              <div className="measurePaper">
                {rows.map((r, i) => {
                  const median = run === null;
                  const value = median ? r.value : r.values[run];
                  return (
                    <div className="runRow" key={r.v} style={{ '--row-ink': hues[i] }}>
                      <div>
                        <strong>{variants[r.v]}</strong>
                        <span>
                          {pretty(r.low)} – {pretty(r.high)}
                        </span>
                        <b>{pretty(value)} ms</b>
                      </div>
                      <div className="rangeTrack" aria-hidden="true">
                        <i style={{ width: (100 * value) / max + '%' }} />
                        <em
                          style={{
                            left: (100 * r.low) / max + '%',
                            width: (100 * (r.high - r.low)) / max + '%',
                          }}
                        />
                        {r.values.map((ms, j) => (
                          <span
                            key={j}
                            className={j === run ? 'current' : ''}
                            title={pretty(ms) + ' ms'}
                            style={{ left: (100 * ms) / max + '%', top: 11 + 19 * j + '%' }}
                          />
                        ))}
                        <u style={{ left: (100 * value) / max + '%' }} />
                      </div>
                    </div>
                  );
                })}
                <div className="chartScale">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <span key={k}>
                      {((max * k) / 4)
                        .toFixed(3)
                        .replace(/\.?0+$/, '')
                        .replace('.', t(',', '.')) || 0}
                      {k === 4 ? ' ms' : ''}
                    </span>
                  ))}
                </div>
              </div>
              <div className="benchKey">
                <span>
                  <i />{' '}
                  {metric === 'p'
                    ? t('P99 za beh', 'P99 per run')
                    : t('Priemer za beh', 'Mean per run')}
                </span>
                <span>
                  <b /> {run === null ? t('Medián', 'Median') : t('Beh ', 'Run ') + (run + 1)}
                </span>
                <span>{t('Menej je lepšie', 'Lower is better')}</span>
              </div>
            </section>
            <Atlas {...{ t, scenes, metric, scene, res, inspect }} />
          </div>
          <section aria-live="polite" className="reading">
            <div className="readTag">
              {diff < 0 ? <ArrowDown /> : <ArrowUp />}
              <span>
                {t('Mediány', 'Medians')}
                <br />
                {scene} · {metric === 'p' ? 'P99' : metric === 'g' ? 'GPU' : t('Snímka', 'Frame')}
              </span>
            </div>
            <div>
              <h3>
                {metrics[metric]}
                {t(' je pri Nanite o ', ' is ')}
                <span className="geometryAmount">{pct}</span>
                {t(
                  (metric === 'p'
                    ? diff < 0
                      ? ' nižší'
                      : ' vyšší'
                    : diff < 0
                      ? ' kratší'
                      : ' dlhší') + ' ako pri LOD.',
                  (diff < 0 ? ' lower' : ' higher') + ' with Nanite than with LODs.',
                )}
              </h3>
              <p>
                {metric === 'p' ? (
                  t(
                    'Pre každý variant berieme medián piatich 99. percentilov času snímky. Každý percentil pochádza zo 6 000 snímok jedného behu.',
                    'Each variant uses the median of five 99th percentiles. Each percentile covers the 6,000 measured frame times of one run.',
                  )
                ) : (
                  <>
                    <MeasureSummary {...{ t, comparison }} />{' '}
                    {t(
                      'V oboch prípadoch porovnávame mediány priemerov jednotlivých behov.',
                      'Both comparisons use the median of the five run averages for each variant.',
                    )}
                  </>
                )}
              </p>
            </div>
          </section>
          <details>
            <summary>{t('Jednotlivé behy a metodika', 'Individual runs and method')}</summary>
            <RunLedger {...{ t, view, rows, variants }} metricLabel={metrics[metric]} />
            <p>
              09. 10. 2026 · UE 5.7.4 · DX12 · Core Ultra 9 275HX · RTX 5090 Laptop GPU · 617.42.
            </p>
            <p>
              {t(
                'Po 6 000 zahrievacích snímkach nasleduje 6 000 meraných. Štyri scény, tri geometrické varianty, dve rozlíšenia a päť opakovaní. Profil GeometryVisibleHUDLightGridHZBOff používa TAA, 100 % interné rozlíšenie a vypnutý Lumen aj VSync. Čas snímky a čas GPU sú priemery za beh. P99 sa počíta z časov snímok v každom behu. Výsledky platia pre túto zostavu a nastavenia. Čas enginu nemeria latenciu displeja.',
                'Each run has 6,000 warm-up frames and 6,000 measured frames. Four scenes, three geometry variants, two resolutions and five runs. The GeometryVisibleHUDLightGridHZBOff profile uses TAA at 100% resolution with Lumen and VSync off. Frame and GPU times are per-run averages. P99 uses each run’s frame times. Results apply to this setup. Engine frame time does not measure display latency.',
              )}
            </p>
            <p className="geometryLinks">
              <a href="https://github.com/Ivan-Beneda/portfolio/blob/main/BENCHMARK.md">
                {t('Metodika merania', 'Measurement notes')}
              </a>
              <a href="https://github.com/Ivan-Beneda/portfolio/blob/main/lib/measurements.json">
                {t('Všetkých 120 behov', 'All 120 runs')} · JSON
              </a>
            </p>
          </details>
        </div>
      )}
      {panel === 'bench' && (
        <GeometryReport {...{ t, view, comparison, scenes, metrics, variants }} />
      )}
      <TraceDesk t={t} active={panel === 'sample'} sample />
      {panel === 'survey' && (
        <div
          className="expNav"
          role="group"
          aria-label={t('Merania hry Medzník', 'Medzník studies')}
        >
          {surveyViews.map(([id, sk, en], index) => (
            <button
              type="button"
              key={id}
              aria-pressed={id === survey}
              onClick={() => chooseWork('survey', id)}
            >
              <span aria-hidden="true">0{index + 1}</span> {t(sk, en)}
            </button>
          ))}
        </div>
      )}
      <SurveyTiming t={t} active={panel === 'survey' && survey === 'medznik'} />
      <SaveTiming
        t={t}
        active={panel === 'survey' && survey === 'checkpoint'}
        spot={spot}
        move={(next) => chooseWork('survey', 'checkpoint', next)}
      />
      <MenuTiming
        t={t}
        active={panel === 'survey' && survey === 'pipeline'}
        marker={marker}
        move={(next) => chooseWork('survey', 'pipeline', spot, next)}
      />
      <TraceDesk t={t} active={panel === 'custom'} />
    </div>
  );
}

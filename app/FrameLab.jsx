'use client';
import { useMemo, useRef, useState } from 'react';
import { Download, Upload, Flag, MoveRight, Trash2 } from 'lucide-react';
import measurements from '../lib/measurements.json';
import { budgetCSV, scanFrames, runCell, readFrames } from '../lib/stats.ts';
import { download } from './ui.jsx';

const hues = ['#76baff', '#76d3b8', '#ffbb78'];
const inputs = { N: 'Nanite', L: 'LOD', R: 'Source' };
const pretty = (n) => n.toFixed(3);
const percent = (n, t) => Math.abs(n).toFixed(1).replace('.', t(',', '.')) + t(' %', '%');
function scenario(scene, width, metric) {
  const runs = measurements.filter((r) => r.s === scene && r.w === width);
  const rows = Object.keys(inputs).map((v) => {
    const values = runs
      .filter((r) => r.v === v)
      .sort((a, b) => a.i - b.i)
      .map((r) => r[metric]);
    return { ...runCell(values), v, values };
  });
  const diff = (rows[0].value / rows[1].value - 1) * 100;
  return { runs, rows, diff };
}

function TraceDesk({ t }) {
  const [fps, target] = useState(60);
  const [files, update] = useState([null, null]);
  const [error, tell] = useState('');
  const [cursor, move] = useState(0);
  const [slot, pick] = useState(0);
  const study = files[slot];
  const series = study?.series;
  const both = files.every(Boolean);
  const scans = useMemo(
    () => files.map((f) => f && scanFrames(f.series.values, fps)),
    [files, fps],
  );
  const scan = scans[slot];
  const epoch = useRef(0);
  async function importCSV(e) {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    const token = ++epoch.current;
    try {
      if (files.length > 2 || files.some((f) => f.size > 2000000)) throw Error();
      const traces = await Promise.all(
        files.map(async (f) => ({ name: f.name, series: readFrames(await f.text()) })),
      );
      if (token !== epoch.current) return;
      if (traces.some((a) => !a.series)) throw Error();
      if (traces.length === 2) {
        update(traces);
        pick(0);
        move(scanFrames(traces[0].series.values, fps).peak);
      } else {
        update((prev) => prev.map((val, i) => (i === slot ? traces[0] : val)));
        move(scanFrames(traces[0].series.values, fps).peak);
      }
      tell('');
    } catch {
      if (token === epoch.current)
        tell(
          t(
            'Použi jeden alebo dva súbory do 2 MB. V každom má byť jeden stĺpec s 2 až 100 000 kladnými časmi v ms.',
            'Choose one or two files up to 2 MB each. Use a single column of 2 to 100,000 positive durations in milliseconds.',
          ),
        );
    }
  }
  function change(index) {
    epoch.current++;
    pick(index);
    move(scans[index]?.peak || 0);
    tell('');
  }
  function trace() {
    const values = series.values,
      n = values.length;
    const scale = Math.max(values[scan.peak], scan.budget) * 1.13;
    const y = (ms) => 186 - (ms / scale) * 179;
    const x = (i) => (i / (n - 1)) * 864;
    const idx = Math.min(cursor, n - 1);
    const points = scan.bins.map((b) => x(b.peak) + ',' + y(values[b.peak])).join(' ');
    return (
      <>
        <div className="metrics">
          {[
            [t('Priemerné FPS', 'Mean FPS'), series.fps],
            [t('Priemer', 'Mean'), series.mean],
            ['P50', series.median],
            ['P99', series.p99],
            [t('Maximum', 'Peak'), values[scan.peak]],
          ].map(([label, v], i) => (
            <div key={label}>
              {label}
              <b>
                {v.toFixed(2)}
                {i ? ' ms' : ''}
              </b>
            </div>
          ))}
        </div>
        <div className="readTrace">
          <div className="traceLabel">
            <strong>
              {t('Snímka', 'Frame')} {idx + 1} / {n}
            </strong>
            <span>{pretty(values[idx])} ms</span>
            <span className="budget">
              {t('Limit', 'Budget')} {pretty(scan.budget)} ms
            </span>
          </div>
          <svg
            viewBox="-4 0 872 193"
            preserveAspectRatio="none"
            className="trace"
            onPointerDown={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const fraction = Math.min(0.999999, Math.max(0, (e.clientX - r.left) / r.width));
              const at = Math.round((n - 1) * fraction);
              const bin = scan.bins.find((b) => b.first <= at && b.last >= at);
              move(bin.peak);
            }}
            role="img"
            aria-label={t('Priebeh času snímok', 'Frame times')}
          >
            {[0.25, 0.5, 0.75, 1].map((f) => (
              <line key={f} x1={0} x2={864} y1={y(scale * f)} y2={y(scale * f)} stroke="#2c3b4e" />
            ))}
            <polygon fill="#63cfc51c" points={'0,186 ' + points + ' 864,186'} />
            <polyline
              fill="none"
              stroke="#7ee4d0"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              points={points}
            />
            <line
              x1="0"
              x2="864"
              y1={y(scan.budget)}
              y2={y(scan.budget)}
              stroke="#ffbb78"
              strokeDasharray="6 5"
              vectorEffect="non-scaling-stroke"
              strokeWidth="1.5"
            />
            <line
              x1={x(idx)}
              x2={x(idx)}
              y1="0"
              y2="188"
              stroke="#fff"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={x(idx)} cy={y(values[idx])} r={5} fill="#fff" />
          </svg>
          <input
            aria-label={t('Číslo snímky', 'Frame number')}
            type="range"
            min="1"
            max={n}
            value={idx + 1}
            onChange={(e) => move(+e.target.value - 1)}
          />
        </div>
        <div className="traceCommands">
          <button onClick={() => move(scan.peak)}>
            <Flag />
            {t('Najdlhšia snímka', 'Longest frame')} · {scan.peak + 1}
          </button>
          {scan.longest > 0 && (
            <button onClick={() => move(scan.worstStart)}>
              <MoveRight />
              {t('Najdlhšia séria nad limitom', 'Longest run over budget')} · {scan.longest}
            </button>
          )}
          <button
            onClick={() =>
              download(
                budgetCSV(values, fps),
                'frames-' + (slot ? 'B' : 'A') + '-' + fps + 'fps.csv',
                'text/csv',
              )
            }
          >
            <Download /> {t('Analýza', 'Analysis')} · CSV
          </button>
        </div>
        <p className="traceHint">
          <b>
            {scan.over} / {n} · {percent(scan.rate, t)}
          </b>{' '}
          {t(
            'snímok presiahlo limit. Nad limitom sa nazbieralo ',
            'of frames exceeded the budget. Total excess time was ',
          )}
          {scan.excess.toFixed(2)} ms.{' '}
          {t(
            'Graf ukazuje maximum každého intervalu. Posuvníkom prejdeš všetky snímky.',
            'Each chart interval shows its maximum. The slider still visits every individual frame.',
          )}
        </p>
      </>
    );
  }
  return (
    <div className="benchBody traceBody">
      <h3>{t('Analýza časov snímok', 'Frame time analysis')}</h3>
      <p>
        {t(
          'Každý riadok je čas jednej snímky v milisekundách. Vyber jeden alebo dva súbory CSV či TXT. Hlavička FrameTime je voliteľná. Merania ostanú v prehliadači.',
          'Enter one duration per line in milliseconds. Choose one or two CSV or TXT files. The FrameTime header is optional. Measurements stay in your browser.',
        )}
      </p>
      <div className="runSlots">
        {files.map((f, i) => (
          <button key={i} aria-pressed={i === slot} onClick={() => change(i)}>
            <b>{'AB'[i]}</b>
            <span>{f ? f.name : t('Vybrať meranie', 'Choose capture')}</span>
            {f && (
              <small>
                {f.series.values.length} {t('snímok', 'frames')}
              </small>
            )}
          </button>
        ))}
      </div>
      <div className="traceInputs">
        <label className="primary">
          <Upload />
          {t('Otvoriť súbor', 'Open file')} {'AB'[slot]}
          <input type="file" className="sr" onChange={importCSV} accept=".csv,.txt" multiple />
        </label>
        <button
          className="secondary"
          onClick={() =>
            download(
              'FrameTime\n16.6\n14.2\n17.1\n13.6\n26.7\n17.3\n14.2\n15.4\n18.1\n',
              'example.csv',
              'text/csv',
            )
          }
        >
          {t('Vzor CSV', 'Example CSV')}
        </button>
        {study && (
          <button
            className="square"
            onClick={() => {
              epoch.current++;
              update(files.map((f, i) => (i === slot ? null : f)));
              move(0);
              tell('');
            }}
            aria-label={t('Odobrať meranie', 'Remove capture') + ' ' + 'AB'[slot]}
          >
            <Trash2 />
          </button>
        )}
        <label>
          {t('Cieľ', 'Target')}
          <select value={fps} onChange={(e) => target(+e.target.value)}>
            {[24, 30, 60, 90, 120, 144, 165, 240, 360].map((x) => (
              <option key={x} value={x}>
                {x} FPS
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {both && (
        <div className="pairTrace">
          <div className="tableWrap">
            <table>
              <caption>{t('Porovnanie celých záznamov', 'Whole capture comparison')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('Meranie', 'Capture')}</th>
                  <th scope="col">{t('Priemer', 'Mean')}</th>
                  <th scope="col">P99</th>
                  <th scope="col">{t('Nad limitom', 'Over budget')}</th>
                </tr>
              </thead>
              <tbody>
                {files.map(({ series: s }, i) => (
                  <tr key={i}>
                    <th scope="row">{'AB'[i]}</th>
                    <td>{s.mean.toFixed(2)} ms</td>
                    <td>{s.p99.toFixed(2)} ms</td>
                    <td>{percent(scans[i].rate, t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {t('Rozdiel priemerov', 'Mean difference')} B − A{' '}
            <b>{(files[1].series.mean - files[0].series.mean).toFixed(3)} ms</b>.{' '}
            {files[1].series.values.length !== files[0].series.values.length &&
              t('Počty snímok sa líšia.', 'The frame counts differ.')}
          </p>
        </div>
      )}
      {study && trace()}
    </div>
  );
}

function Atlas({ t, scenes, metric, scene, res, setScene, choose }) {
  const cells = Object.keys(scenes).flatMap((s) =>
    [1920, 2560].map((width) => ({ s, width, ...scenario(s, width, metric) })),
  );
  return (
    <section className="scenarioMatrix" aria-label={t('Všetky konfigurácie', 'All configurations')}>
      <div>
        <h4>{t('Nanite oproti LOD', 'Nanite versus LOD')}</h4>
        <span>{t('Rozdiel mediánov', 'Median difference')}</span>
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
                  onClick={() => {
                    choose(c.width);
                    setScene(c.s);
                  }}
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

export default function FrameLab({ t }) {
  const [scene, setScene] = useState('S1'),
    [res, choose] = useState(1920),
    [metric, select] = useState('f'),
    [custom, show] = useState(false);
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
    p: t('99. percentil snímky', 'P99 frame time'),
  };
  const { runs, rows, diff } = scenario(scene, res, metric);
  const max = Math.max(...rows.map((r) => r.high)) * 1.07;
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
    <div className="machine bench">
      <div className="toolbar">
        <div className="seg">
          <button aria-pressed={!custom} onClick={() => show(false)}>
            Nanite
          </button>
          <button aria-pressed={custom} onClick={() => show(true)}>
            {t('Vlastné dáta', 'My data')}
          </button>
        </div>
        {!custom && (
          <>
            <span className="sampleInfo">UE 5.7.4 · {t('120 behov', '120 runs')}</span>
            <button className="secondary right" onClick={exportRows}>
              <Download />
              CSV
            </button>
          </>
        )}
      </div>
      {!custom && (
        <div className="benchBody">
          <div className="benchFilters">
            <select
              aria-label={t('Scéna', 'Scene')}
              value={scene}
              onChange={(e) => setScene(e.target.value)}
            >
              {Object.entries(scenes).map(([k, v]) => (
                <option key={k} value={k}>
                  {k} · {v}
                </option>
              ))}
            </select>
            <select
              aria-label={t('Rozlíšenie', 'Resolution')}
              value={res}
              onChange={(e) => choose(+e.target.value)}
            >
              <option value="1920">1920 × 1080</option>
              <option value="2560">2560 × 1440</option>
            </select>
            <select
              aria-label={t('Metrika', 'Metric')}
              value={metric}
              onChange={(e) => select(e.target.value)}
            >
              {Object.entries(metrics).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="inspection">
            <section className="runChart" aria-label={t('Porovnanie behov', 'Run comparison')}>
              <div className="metricHeadline">
                <strong>{metrics[metric]} · ms</strong>
                <small>{t('Medián a rozpätie 5 behov', 'Median and range of 5 runs')}</small>
              </div>
              {rows.map((r, i) => (
                <div className="runRow" key={r.v}>
                  <div>
                    <strong>{variants[r.v]}</strong>
                    <span>
                      {pretty(r.low)} – {pretty(r.high)}
                    </span>
                    <b>{pretty(r.value)} ms</b>
                  </div>
                  <div className="rangeTrack" aria-hidden="true">
                    <i style={{ width: (r.value / max) * 100 + '%', background: hues[i] }} />
                    <em
                      style={{
                        left: (r.low / max) * 100 + '%',
                        width: ((r.high - r.low) / max) * 100 + '%',
                      }}
                    />
                    <u style={{ left: (r.value / max) * 100 + '%' }} />
                  </div>
                </div>
              ))}
              <div className="chartScale">
                <span>0</span>
                <span>{pretty(max / 2)}</span>
                <span>{pretty(max)} ms</span>
              </div>
            </section>
            <Atlas {...{ t, scenes, metric, scene, res, setScene, choose }} />
          </div>
          <section aria-live="polite" className="reading">
            <h3>
              {t(
                'Nanite má v tejto scéne o ' +
                  pct +
                  (diff < 0 ? ' kratší' : ' dlhší') +
                  ' čas ako klasické LOD.',
                'Nanite takes ' +
                  pct +
                  (diff < 0 ? ' less' : ' more') +
                  ' time than traditional LODs here.',
              )}
            </h3>
            {scene === 'S1' && res === 1920 && metric !== 'p' && (
              <p>
                {t(
                  'V tejto konfigurácii sa pri Nanite čas GPU skrátil z 1,551 na 1,274 ms, kým čas celej snímky vzrástol z 2,290 na 3,257 ms. Samotný čas GPU preto nestačí na posúdenie plynulosti hry.',
                  'Here, Nanite cut GPU time from 1.551 to 1.274 ms while total frame time rose from 2.290 to 3.257 ms. GPU time alone cannot tell you whether the game runs more smoothly.',
                )}
              </p>
            )}
            <p>
              {t(
                'Každý pruh ukazuje medián piatich behov. Nižší čas je lepší. V každom behu sa po 6 000 zahrievacích snímkach meralo ďalších 6 000.',
                'Each bar shows the median of five runs. Lower is better. Each run measured 6,000 frames after a 6,000-frame warm-up.',
              )}
            </p>
          </section>
          <details>
            <summary>{t('Jednotlivé behy a metodika', 'Individual runs and method')}</summary>
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>ms</th>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <th key={i}>
                        {t('Beh', 'Run')} {i}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.v}>
                      <th>{variants[r.v]}</th>
                      {r.values.map((n, i) => (
                        <td key={i}>{pretty(n)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              09. 10. 2026 · UE 5.7.4 · DX12 · Core Ultra 9 275HX · RTX 5090 Laptop GPU · 617.42.
            </p>
            <p>
              {t(
                'Štyri scény, tri geometrické varianty, dve rozlíšenia a päť opakovaní. Profil GeometryVisibleHUDLightGridHZBOff používa TAA, 100 % interné rozlíšenie a vypnutý Lumen aj VSync. Čas snímky a čas GPU sú priemery za beh. P99 sa počíta z časov snímok v každom behu. Výsledky platia pre túto zostavu a nastavenia. Čas enginu nemeria latenciu displeja.',
                'Four scenes, three geometry variants, two resolutions and five runs. The GeometryVisibleHUDLightGridHZBOff profile uses TAA at 100% resolution with Lumen and VSync off. Frame and GPU times are per-run averages. P99 uses each run’s frame times. Results apply to this setup. Engine frame time does not measure display latency.',
              )}
            </p>
          </details>
        </div>
      )}
      <div hidden={!custom}>
        <TraceDesk t={t} />
      </div>
    </div>
  );
}

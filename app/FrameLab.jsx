'use client';
import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import measurements from '../lib/measurements.json';
import { median, readFrames } from '../lib/stats.ts';
import { download } from './ui.jsx';

const hues = ['#aa97ff', '#5ce4c9', '#ffad75'];
const pretty = (n) => n.toFixed(3);
export default function FrameLab({ t }) {
  const [scene, setScene] = useState('S1'),
    [res, choose] = useState(1920),
    [metric, select] = useState('f');
  const [custom, show] = useState(false),
    [series, set] = useState(null),
    [error, tell] = useState('');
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
  const runs = measurements.filter((r) => r.s === scene && r.w === res);
  const rows = Object.entries(variants).map(([v, name]) => {
    const values = runs
      .filter((r) => r.v === v)
      .sort((a, b) => a.i - b.i)
      .map((r) => r[metric]);
    return { name, v, value: median(values), values };
  });
  const max = Math.max(...rows.map((r) => r.value));
  const diff = (rows[0].value / rows[1].value - 1) * 100;
  const pct = Math.abs(diff).toFixed(1).replace('.', t(',', '.')) + t(' %', '%');
  async function importCSV(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const series = file.size <= 2000000 ? readFrames(await file.text()) : null;
    tell(
      series
        ? ''
        : t(
            'Použi jeden stĺpec s 2 až 100 000 kladnými hodnotami v ms, najviac 2 MB.',
            'Use one column with 2 to 100,000 positive values in ms, up to 2 MB.',
          ),
    );
    set(series);
  }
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
  function trace() {
    const n = series.values.length,
      len = Math.ceil(n / 480);
    const pts = [];
    const scale = Math.max(series.p99 * 1.25, 16.67);
    for (let i = 0; i < n; i += len)
      pts.push([
        (i * 800) / (n - 1),
        180 - Math.min(1, Math.max(...series.values.slice(i, i + len)) / scale) * 170,
      ]);
    return (
      <>
        <div className="metrics">
          {[
            ['FPS', series.fps],
            [t('Priemer', 'Mean'), series.mean],
            ['P50', series.median],
            ['P99', series.p99],
          ].map(([k, v]) => (
            <div key={k}>
              {k}
              <b>
                {v.toFixed(2)} {k !== 'FPS' ? 'ms' : ''}
              </b>
            </div>
          ))}
        </div>
        <svg
          viewBox="0 0 800 190"
          className="trace"
          role="img"
          aria-label={t('Priebeh času snímok', 'Frame times')}
        >
          <line
            x1="0"
            x2="800"
            y1={180 - (170 * 16.667) / scale}
            y2={180 - (170 * 16.667) / scale}
            stroke="#ffac61"
            strokeDasharray="5 6"
          />
          <polyline
            fill="none"
            stroke="#90e7d5"
            strokeWidth="2"
            points={pts.map((p) => p.join(',')).join(' ')}
          />
        </svg>
        <p>
          {series.values.length}{' '}
          {t(
            'snímok. Oranžová čiara označuje 16,67 ms pre 60 FPS. Graf zobrazuje maximum v každom intervale a orezáva extrémy na ',
            'frames. The orange line marks the 16.67 ms budget for 60 FPS. Each interval shows the peak, clipped at ',
          )}
          {scale.toFixed(2)} ms.
        </p>
      </>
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
          <button className="secondary right" onClick={exportRows}>
            <Download /> CSV
          </button>
        )}
      </div>
      {custom ? (
        <div className="benchBody">
          <h3>{t('Analýza časov snímok', 'Frame time analysis')}</h3>
          <p>
            {t(
              'CSV alebo TXT s jedným časom snímky v milisekundách na riadok. Voliteľná hlavička FrameTime. Súbor ostáva v prehliadači.',
              'CSV or TXT with one frame duration in milliseconds per line. Optional FrameTime header. Your file stays in this browser.',
            )}
          </p>
          <div className="row">
            <label className="primary">
              <Upload />
              {t('Otvoriť súbor', 'Open file')}
              <input type="file" className="sr" onChange={importCSV} accept=".csv,.txt" />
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
          </div>
          {error && <p role="alert">{error}</p>}
          {series && trace()}
        </div>
      ) : (
        <div className="benchBody">
          <div className="row">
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
          <div className="chart">
            {rows.map((r, i) => (
              <div key={r.v} className="barLine">
                <b>{r.name}</b>
                <div className="bar">
                  <i style={{ width: (r.value / max) * 100 + '%', background: hues[i] }} />
                </div>
                <span>{pretty(r.value)} ms</span>
              </div>
            ))}
          </div>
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
                      <th>{r.name}</th>
                      {r.values.map((n, i) => (
                        <td key={i}>{pretty(n)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>09. 10. 2026 · UE 5.7.4 · DX12 · Core Ultra 9 275HX · RTX 5090 Laptop GPU · 617.42.</p>
            <p>
              {t(
                'Štyri scény, tri geometrické varianty, dve rozlíšenia a päť opakovaní. Profil GeometryVisibleHUDLightGridHZBOff používa TAA, 100 % interné rozlíšenie a vypnutý Lumen aj VSync. Čas snímky a čas GPU sú priemery za beh. P99 sa počíta z časov snímok v každom behu. Výsledky platia pre túto zostavu a nastavenia. Čas enginu nemeria latenciu displeja.',
                'Four scenes, three geometry variants, two resolutions and five runs. The GeometryVisibleHUDLightGridHZBOff profile uses TAA at 100% resolution with Lumen and VSync off. Frame and GPU times are per-run averages. P99 uses each run’s frame times. Results apply to this setup. Engine frame time does not measure display latency.',
              )}
            </p>
          </details>
        </div>
      )}
    </div>
  );
}

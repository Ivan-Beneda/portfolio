'use client';
import { Qr } from './Picks.jsx';
import { benchId, studySuffix } from '../lib/frame-links.js';
import { milliseconds } from '../lib/geometry.ts';

const source = 'https://github.com/Ivan-Beneda/portfolio/blob/main/';
const base = 'https://ivan-beneda.vezen.chatgpt.site/?p=frame';
const pickUrl = (t, view) => base + t('', '&lang=en') + studySuffix('nanite', benchId(view));

export function RunLedger({ t, view, rows, variants, metricLabel }) {
  const pretty = (n) => milliseconds(n, t(',', '.'));
  const percentile = view.metric === 'p';
  return (
    <div className="geometryLedger">
      <table>
        <caption>{metricLabel} · ms</caption>
        <thead>
          <tr>
            <th scope="col">{t('Beh', 'Run')}</th>
            {rows.map((r) => (
              <th key={r.v} scope="col">
                {variants[r.v]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4].map((i) => (
            <tr key={i} data-focus={view.run === i || undefined}>
              <th scope="row">
                {view.run === i && <span aria-hidden="true">› </span>}
                {i + 1}
              </th>
              {rows.map((r) => (
                <td key={r.v}>
                  {i === r.central ? <strong>{pretty(r.values[i])}</strong> : pretty(r.values[i])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr data-focus={view.run === null || undefined}>
            <th scope="row">{t('Medián', 'Median')}</th>
            {rows.map((r) => (
              <td key={r.v}>{pretty(r.value)}</td>
            ))}
          </tr>
        </tfoot>
      </table>
      <p>
        {percentile
          ? t(
              'Každý beh má vlastný 99. percentil času snímky. V každom stĺpci je podčiarknutá tretia hodnota po zoradení piatich percentilov.',
              'Each run has its own 99th percentile of frame times. The underlined value in each column is the third of the five percentiles in sorted order.',
            )
          : t(
              'V každom behu sa čas spriemeruje zo 6 000 snímok. Podčiarknutá hodnota je po zoradení piatich priemerov v danom stĺpci tretia.',
              'Each run averages 6,000 frames. The underlined value in each column is the third of the five run averages in sorted order.',
            )}{' '}
        {view.run !== null &&
          t(
            'Zvýraznenie behu nemení porovnanie mediánov.',
            'Highlighting a run leaves the median comparison unchanged.',
          )}
      </p>
    </div>
  );
}

export function MeasureSummary({ t, comparison }) {
  const pretty = (n) => milliseconds(n, t(',', '.'));
  const [gN, gL] = comparison.g.rows.map((r) => pretty(r.value));
  const [fN, fL] = comparison.f.rows.map((r) => pretty(r.value));
  const gpuFell = comparison.g.diff < 0;
  const frameFell = comparison.f.diff < 0;
  const opposed = gpuFell !== frameFell;
  const gpu = t(gpuFell ? 'klesol' : 'vzrástol', gpuFell ? 'reduced' : 'increased');
  const frame = t(frameFell ? 'klesol' : 'vzrástol', frameFell ? 'reduced' : 'increased');
  const and = t(opposed ? ', ale' : ' a', opposed ? ', but' : ' and');
  return t(
    `Pri prechode z LOD na Nanite čas GPU ${gpu} z ${gL} na ${gN} ms${and} čas celej snímky ${frame} z ${fL} na ${fN} ms.`,
    `Switching from LODs to Nanite ${gpu} GPU time from ${gL} to ${gN} ms${and} ${frame} total frame time from ${fL} to ${fN} ms.`,
  );
}

export default function GeometryReport({ t, view, comparison, scenes, metrics, variants }) {
  const { scene, res, metric, run } = view;
  const url = pickUrl(t, view);
  const pretty = (n) => milliseconds(n, t(',', '.'));
  const delta = (n) =>
    (n < 0 ? '−' : '+') + Math.abs(n).toFixed(1).replace('.', t(',', '.')) + t(' %', '%');
  return (
    <article className="geometrySheet">
      <div className="geometryMast">
        <div>
          <b>Frame Lab &nbsp; / &nbsp; NaniteBench &nbsp; · &nbsp; 09. 10. 2026</b>
          <h1>
            {scene} &nbsp; {scenes[scene]}
          </h1>
          <p>
            {res} × {(res * 9) / 16} &nbsp; · &nbsp; Unreal Engine 5.7.4 &nbsp; · &nbsp; DirectX 12
          </p>
        </div>
        <Qr
          key={url}
          url={url}
          t={t}
          alt={t('Otvoriť výber vo Frame Lab', 'Open this view in Frame Lab')}
        />
      </div>
      <h2>{t('Porovnanie geometrie', 'Comparing geometry')}</h2>
      <p className="geometryLead">
        <MeasureSummary {...{ t, comparison }} />
      </p>
      <table className="geometryDelta">
        <thead>
          <tr>
            <th scope="col">{t('Metrika', 'Metric')} · ms</th>
            <th scope="col">LOD</th>
            <th scope="col">Nanite</th>
            <th scope="col">{t('Zmena', 'Change')}</th>
            <th scope="col">{variants.R}</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(metrics).map(([m, title]) => {
            const { rows, diff } = comparison[m];
            return (
              <tr key={m}>
                <th scope="row">
                  <a href={pickUrl(t, { ...view, metric: m })}>{title}</a>
                </th>
                <td>{pretty(rows[1].value)}</td>
                <td>{pretty(rows[0].value)}</td>
                <td>
                  <b>{delta(diff)}</b>
                </td>
                <td>{pretty(rows[2].value)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>
        {t(
          'Čas snímky aj čas GPU sú mediány priemerov jednotlivých behov. Pri P99 ide o medián piatich 99. percentilov. Zmena porovnáva Nanite s LOD pred zaokrúhlením.',
          'Frame and GPU times are medians of the five run averages. P99 is the median of the five run-level 99th percentiles. Change compares Nanite with LODs before rounding.',
        )}
      </p>
      <h2>
        {t('Päť samostatných behov', 'Five separate runs')}
        <span>{run === null ? t('Medián', 'Median') : t('Beh ', 'Run ') + (run + 1)}</span>
      </h2>
      <RunLedger
        {...{ t, view, variants }}
        rows={comparison[metric].rows}
        metricLabel={metrics[metric]}
      />
      <h2>{t('Podmienky merania', 'Test conditions')}</h2>
      <p>
        {t(
          'Každý beh mal 6 000 snímok na zahriatie a 6 000 na meranie. Celá séria má 120 behov v štyroch scénach s tromi variantmi geometrie a dvoma rozlíšeniami.',
          'Each run used 6,000 warm-up frames and 6,000 measured frames. The 120 runs cover four scenes, three geometry variants and two resolutions.',
        )}
      </p>
      <p>
        Intel Core Ultra 9 275HX · NVIDIA GeForce RTX 5090 Laptop GPU · 617.42
        <br />
        GeometryVisibleHUDLightGridHZBOff · TAA 100 % ·{' '}
        {t('Lumen a VSync vypnuté', 'Lumen and VSync off')}
      </p>
      <p>
        {t(
          'Výsledky platia pre túto zostavu. Z času GPU a času snímky nemožno určiť príčinu rozdielu ani latenciu displeja.',
          'Results apply to this setup. GPU and frame times alone cannot identify the cause of the difference or establish display latency.',
        )}
      </p>
      <div className="geometrySources">
        <strong>Ivan Beneda</strong>
        <a href={url}>{t('Otvoriť meranie', 'Open measurement')}</a>
        <a href={source + 'lib/measurements.json'}>{t('120 behov', '120 runs')} · JSON</a>
        <a href={source + 'BENCHMARK.md'}>{t('Metodika', 'Method')}</a>
      </div>
    </article>
  );
}

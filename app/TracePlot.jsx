import { useMemo, useRef, useState, useEffect } from 'react';
import { envelope, markers, nearestMark } from '../lib/trace-window.ts';
import { download } from './ui.jsx';
import { ImageDown } from 'lucide-react';

const inks = ['#b23b1e', '#00645d', '#5e4188'];
const fixed = (n) => Number(n.toFixed(2));
const xm = (x, [a, b]) => (x - a) / (b - a);
const fmt = (n) => (n < 1 ? n.toFixed(3) : n < 10 ? n.toFixed(2) : n.toFixed(1));

function shape(series, range, budget, columns = 920) {
  let max = budget * 1.12;
  const lines = series.map(({ samples, ...data }) => {
    const seq = envelope(samples, range, columns);
    for (const i of seq) if (i !== null) max = Math.max(max, samples[i]);
    return { ...data, seq, samples };
  });
  const decade = 10 ** Math.floor(Math.log10(max / 4));
  const unit = (Math.ceil((max / 4 / decade) * 2) * decade) / 2;
  const ceiling = 4 * unit;
  const paths = lines.map((row) => {
    let path = '',
      start = true;
    for (const i of row.seq) {
      if (i === null) {
        start = true;
        continue;
      }
      path +=
        (start ? 'M' : 'L') +
        fixed(xm(i, range) * 900) +
        ' ' +
        fixed(196 - (190 * row.samples[i]) / ceiling);
      start = false;
    }
    return path;
  });
  return { paths, ceiling, ticks: [0, 1, 2, 3, 4].map((i) => unit * i) };
}

function chartSVG({ trace, range, model, series, budget, sample, trial, lang }) {
  const x = (i) => 84 + xm(i, range) * 900;
  const y = (v) => 80 + (196 - (190 * v) / model.ceiling) * 1.6;
  const number = (i) => i + trace.offset + 1;
  // All labels below come from the built-in dictionary or numbers. Do not copy
  // a local file name, CSV string, native computer name or profile header.
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="524" viewBox="0 0 1040 524">',
    '<rect width="1040" height="524" fill="#fafaf5"/>',
    '<g fill="#152824" font-family="monospace" font-size="15">',
    '<rect width="8" height="524" fill="#edb52c"/>',
    '<text x="35" y="46" font-weight="bold" font-size="24">Frame Lab / ' +
      (sample ? 'Protisvit · ' + trial.toUpperCase() : lang ? 'Frame time' : 'Čas snímky') +
      '</text>',
    '<text x="980" y="46" text-anchor="end">' +
      number(range[0]) +
      ' – ' +
      number(range[1]) +
      ' · ' +
      fmt(budget) +
      ' ms</text>',
    '<text x="34" y="73">ms</text>',
  ];
  for (const ms of model.ticks)
    svg.push(
      '<path d="M84 ' +
        y(ms) +
        'h900" stroke="#cad0c8"/><text x="70" y="' +
        (y(ms) + 5) +
        '" text-anchor="end">' +
        fixed(ms) +
        '</text>',
    );
  const count = Math.min(8, range[1] - range[0]);
  for (let n = 0; n <= count; n++) {
    const i = range[0] + Math.round(((range[1] - range[0]) * n) / count);
    svg.push(
      '<path d="M' +
        x(i) +
        ' 90V399" stroke="#d3d8d1"/><text x="' +
        x(i) +
        '" y="425" text-anchor="middle">' +
        number(i) +
        '</text>',
    );
  }
  if (sample)
    for (const step of markers)
      if (step - 1 >= range[0] && step - 1 <= range[1])
        svg.push('<path d="M' + x(step - 1) + ' 72v12" stroke="#985109" stroke-width="3"/>');
  svg.push(
    '<path d="M84 ' +
      y(budget) +
      'h900" stroke="#384d4b" stroke-dasharray="6 6" stroke-width="2"/>',
  );
  for (let i = 0; i < series.length; i++) {
    svg.push(
      '<path d="' +
        model.paths[i] +
        '" transform="translate(84 80) scale(1 1.6)" stroke="' +
        series[i].ink +
        '" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"' +
        (i === 1 ? ' stroke-dasharray="7 3"' : '') +
        '/>',
    );
    svg.push(
      '<rect x="' +
        (80 + 310 * i) +
        '" y="458" width="26" height="5" fill="' +
        series[i].ink +
        '"/><text x="' +
        (118 + 310 * i) +
        '" y="467">' +
        series[i].name +
        '</text>',
    );
  }
  svg.push(
    '<text x="80" y="503">' +
      (lang ? 'Frame number · local minima and maxima' : 'Číslo snímky · lokálne minimá a maximá') +
      '</text></g></svg>',
  );
  return svg.join('\n');
}

export default function Scope({
  t,
  session,
  other,
  slot,
  sample,
  trial,
  budget,
  track,
  seek,
  select,
  zoom,
  stop,
  mark,
}) {
  const { trace, range, cursor } = session;
  const [a, b] = range,
    count = b - a + 1;
  const [box, paint] = useState(null);
  const drag = useRef(null),
    surface = useRef(null);
  // Claim only horizontal, one-finger selection. A native fling can otherwise
  // consume the first tap on a marker after a quick release. Keep vertical scrolling.
  useEffect(() => {
    const pad = surface.current;
    function brush(e) {
      const start = drag.current;
      if (!start || e.touches.length !== 1 || !e.cancelable) return;
      const touch = e.touches[0];
      const dx = Math.abs(touch.clientX - start.x);
      if (dx > 5 && dx > Math.abs(touch.clientY - start.y)) e.preventDefault();
    }
    pad.addEventListener('touchmove', brush, { passive: false });
    return () => pad.removeEventListener('touchmove', brush);
  }, []);
  const marker = nearestMark(cursor) - 1;
  const menu = sample
    ? [t('So snímaním', 'With captures'), t('Bez snímania', 'No captures')]
    : ['A', 'B'];
  const channel = {
    gpu: 'GPU',
    game: t('Herné vlákno', 'Game thread'),
    render: t('Vykresľovanie', 'Render thread'),
  };
  const series = useMemo(() => {
    const list = sample
      ? [slot === 0 ? trace : other, slot === 1 ? trace : other].map((s, i) => ({
          name: menu[i],
          ink: inks[i],
          samples: s.values,
        }))
      : [{ name: menu[slot] + ' · ' + trace.source, ink: inks[slot], samples: trace.values }];
    if (track && trace.tracks[track])
      list.push({ name: channel[track], ink: inks[2], samples: trace.tracks[track] });
    return list;
  }, [trace, other, slot, sample, track, menu[0], menu[1], channel.game, channel.render]);
  const model = useMemo(() => shape(series, range, budget), [series, range, budget]);
  const at = (v) => (196 - (190 * v) / model.ceiling) / 2 + '%';
  const position = (i) => 100 * xm(i, range) + '%';
  function index(e, peak = false) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    const k = a + Math.round((b - a) * f);
    if (!peak || count < bounds.width) return k;
    const radius = Math.max(1, Math.round((count / bounds.width) * 1.6));
    let best = k;
    for (let i = Math.max(a, k - radius); i <= Math.min(b, k + radius); i++)
      if (trace.values[i] > trace.values[best]) best = i;
    return best;
  }
  function down(e) {
    if (e.button !== 0 || !e.isPrimary) return;
    const origin = e.shiftKey ? cursor : index(e);
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: origin,
      extend: e.shiftKey,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    paint(null);
  }
  function move(e) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    const end = index(e);
    paint([Math.min(d.from, end), Math.max(d.from, end)]);
  }
  function finish(e) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    const last = index(e);
    drag.current = null;
    paint(null);
    if (d.from !== last && (d.extend || Math.abs(e.clientX - d.x) > 6))
      select(Math.min(last, d.from), Math.max(last, d.from));
    else seek(index(e, true));
  }
  const exportChart = () =>
    download(
      chartSVG({ trace, range, model, series, budget, sample, trial, lang: t(false, true) }),
      'frame-lab-' + (a + 1 + trace.offset) + '-' + (b + 1 + trace.offset) + '.svg',
      'image/svg+xml;charset=utf-8',
    );
  return (
    <section className="scope" aria-label={t('Priebeh snímok', 'Frame plot')}>
      <div className="scopeLegend">
        {series.map((row, i) => (
          <span key={row.ink}>
            <i style={{ '--lane': row.ink }} data-line={i} />
            {row.name}
          </span>
        ))}
        <span className="scopeLimit">
          <i />
          {fmt(budget)} ms
        </span>
        <button
          type="button"
          className="scopeExport"
          aria-label={t('Stiahnuť graf SVG', 'Download SVG plot')}
          onClick={exportChart}
        >
          <ImageDown />
          SVG
        </button>
      </div>
      <div className="scopeSheet">
        <div
          className="scopePad"
          ref={surface}
          data-scope="wave"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={finish}
          onLostPointerCapture={() => {
            drag.current = null;
            paint(null);
          }}
          onPointerCancel={() => {
            drag.current = null;
            paint(null);
          }}
        >
          <svg viewBox="0 0 900 200" preserveAspectRatio="none" aria-hidden="true">
            {model.ticks.map((v, i) => (
              <path
                d={'M0 ' + (196 - 47.5 * i) + 'h900'}
                key={i}
                stroke="#b8c5bb"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path
              d={'M0 ' + (196 - (190 * budget) / model.ceiling) + 'h900'}
              stroke="#384d4b"
              strokeDasharray="5 5"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            {model.paths.map((path, i) => (
              <path
                key={i}
                d={path}
                fill="none"
                stroke={series[i].ink}
                strokeWidth={i === 2 ? 1.5 : 2.1}
                strokeDasharray={i === 1 ? '7 3' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {model.ticks.map((v, i) => (
            <small className="scopeTick" key={i} style={{ top: at(v) }}>
              {fixed(v)}
            </small>
          ))}
          {sample &&
            markers
              .filter((k) => k > a && k <= b + 1)
              .map((k) => (
                <i
                  key={k}
                  className={'shotTick' + (k - 1 === marker ? ' selected' : '')}
                  style={{ left: position(k - 1) }}
                />
              ))}
          <div className="scopeNeedle" style={{ left: position(cursor) }} />
          {series.map((r, i) =>
            r.samples[cursor] != null ? (
              <span
                key={i}
                className="scopeKnot"
                style={{ background: r.ink, left: position(cursor), top: at(r.samples[cursor]) }}
              />
            ) : null,
          )}
          {box && box[0] !== box[1] && (
            <div
              className="brushRead"
              style={{ left: position(box[0]), right: position(a + b - box[1]) }}
            />
          )}
          <small className="scopeX">{a + trace.offset + 1}</small>
          <small className="scopeEnd">{b + trace.offset + 1}</small>
          <small className="scopeMiddle">
            {box
              ? box[0] + trace.offset + 1 + ' – ' + (box[1] + trace.offset + 1)
              : count + ' ' + t('sn.', 'fr.')}
          </small>
        </div>
      </div>
      <div className="readTrace">
        <input
          type="range"
          min={a + trace.offset + 1}
          max={b + trace.offset + 1}
          step="1"
          value={cursor + trace.offset + 1}
          aria-label={t('Číslo snímky', 'Frame number')}
          aria-valuetext={
            t('Snímka ', 'Frame ') +
            (cursor + trace.offset + 1) +
            ', ' +
            fmt(trace.values[cursor]) +
            ' ms'
          }
          onKeyDown={(e) => {
            if (['+', '=', '-', '0', '[', ']', 'Enter'].includes(e.key)) {
              e.preventDefault();
              if (e.key === '0') stop();
              else if (e.key === 'Enter') mark();
              else if (e.key === '[' || e.key === ']')
                select(undefined, undefined, e.key === '[' ? -1 : 1);
              else zoom(e.key === '-' ? 2 : 0.5);
            }
          }}
          onChange={(e) => seek(Number(e.target.value) - trace.offset - 1)}
        />
      </div>
      <p className="scopeHelp">
        {t(
          'Ťahaním po grafe priblížiš úsek. Na posuvníku použi šípky, +, − a 0.',
          'Drag across the plot to zoom. On the slider use the arrow keys, +, − and 0.',
        )}
      </p>
    </section>
  );
}

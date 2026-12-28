import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
  Maximize2,
  ScanLine,
  Trash2,
  ZoomIn,
  ZoomOut,
  Camera,
  Undo2,
} from 'lucide-react';
import { download } from './ui.jsx';
import { decodeTrace, maxBytes, traceEvents, inspectCSV, lanes } from '../lib/trace-data.ts';
import {
  markers,
  rooms,
  frameKey,
  nearestMark,
  nextPosition,
  newSession,
  summary,
  example,
  zoomSession,
  slide,
  inspectStep,
  resizeSession,
} from '../lib/trace-window.ts';
import Scope from './TracePlot.jsx';

const fpsOptions = [24, 30, 60, 90, 120, 144, 165, 240, 360];
const ids = ['A', 'B'];
const num = (n, places = 2) => (n == null ? '—' : n.toFixed(places));
const signed = (n) => (n < 0 ? '−' : n > 0 ? '+' : '') + num(Math.abs(n));
const label = (key, t) =>
  ({
    Title: t('Úvod', 'Title screen'),
    Mode: t('Voľba náročnosti', 'Difficulty'),
    Chapter: t('Plán sály', 'Room introduction'),
    Pause: t('Prestávka', 'Paused'),
    Plan: t('Pôdorys', 'Floor plan'),
    Entry: t('Vstup', 'Entry'),
    Mirror: t('Zrkadlo', 'Mirror'),
    Bank: t('Odraz', 'Reflection'),
    Action: t('Zásah', 'Impact'),
    Door: t('Dvere', 'Door'),
    Umbra: t('Tieň', 'Shadow'),
  })[key];
const path = (i) => '/timings/' + i + '.csv';

function Problem({ error, t }) {
  if (!error) return null;
  const messages = {
    size: t('Súbor je prázdny alebo väčší ako 24 MiB.', 'The file is empty or over 24 MiB.'),
    count: t('Vyber jeden súbor alebo dva naraz.', 'Choose one file or two together.'),
    columns: t(
      'Chýba jednoznačný stĺpec s časom snímky v milisekundách.',
      'A unique frame time column in milliseconds is required.',
    ),
    duration: t(
      'Čas snímky musí byť kladné číslo do 60 000 ms. Skontroluj aj voliteľné stĺpce.',
      'Frame time must be positive and at most 60,000 ms. Check any optional tracks too.',
    ),
    mixed: t(
      'Záznam obsahuje viac procesov alebo obrazových výstupov. Najprv vyber jeden.',
      'This capture includes multiple processes or swap chains. Select a single stream first.',
    ),
    row: t(
      'Nesúhlasí počet stĺpcov, číslovanie alebo úvodzovky.',
      'Check the columns, frame numbering and quotes.',
    ),
    length: t('Načítaj 2 až 100 000 snímok.', 'Use between 2 and 100,000 frames.'),
    demo: t(
      'Dvojicu meraní sa nepodarilo overiť. Skontroluj pripojenie.',
      'Could not verify the two measurements. Check your connection.',
    ),
    read: t(
      'Súbor sa nepodarilo prečítať. Skús ho uložiť v UTF-8.',
      'Could not read the file. Try UTF-8.',
    ),
  };
  return (
    <p className="traceError" role="alert">
      {error.line ? t('Riadok ', 'Line ') + error.line + ' · ' : ''}
      {error.index === 1 ? t('Druhý súbor. ', 'Second file. ') : ''}
      {messages[error.code] || messages.read}
    </p>
  );
}

function metricsFor(sessions, fps) {
  return sessions.map((x) => (x ? summary(x.trace, x.range, fps) : null));
}
function Comparison({ sessions, metrics, names, t, sample }) {
  const [a, b] = metrics;
  if (!a || !b) return null;
  return (
    <section className="pairTrace">
      <div className="traceSection">
        <strong>
          {sample
            ? t('Rovnaké kroky testu', 'Matching test steps')
            : t('Vybrané úseky', 'Selected ranges')}
        </strong>
        <span>
          {sample ? t('Rozdiel priemerov', 'Mean difference') : t('Priemer B − A', 'Mean B − A')}{' '}
          <b>{signed((b.stats.mean - a.stats.mean) * (sample ? -1 : 1))} ms</b>
        </span>
      </div>
      <div
        className="tableWrap"
        tabIndex={0}
        role="region"
        aria-label={t('Porovnávacia tabuľka', 'Comparison table')}
      >
        <table aria-label={t('Porovnanie dvoch meraní', 'Two measurements compared')}>
          <thead>
            <tr>
              <th scope="col">{t('Meranie', 'Capture')}</th>
              <th scope="col">{t('Počet', 'Count')}</th>
              <th scope="col">{t('Priemer', 'Mean')}</th>
              <th scope="col">{t('Medián', 'Median')}</th>
              <th scope="col">P99</th>
              <th scope="col">{t('Nad limitom', 'Over budget')}</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map(({ range, trace }, i) => {
              const s = metrics[i].stats;
              return (
                <tr key={i}>
                  <th scope="row">
                    {names[i]}
                    <small>
                      #{range[0] + 1 + trace.offset}–{range[1] + 1 + trace.offset}
                    </small>
                  </th>
                  <td>{s.n}</td>
                  <td>{num(s.mean)} ms</td>
                  <td>{num(s.median)} ms</td>
                  <td>{num(s.p99)} ms</td>
                  <td>
                    {metrics[i].over} · {num(metrics[i].rate, 1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>
        {sample
          ? t(
              'Porovnanie používa čísla krokov simulácie. Každý beh má vlastný reálny čas.',
              'Runs are aligned by simulation step. Their elapsed times differ.',
            )
          : t(
              'Vyber úsek v každom zázname samostatne. Porovnávaj rovnakú scénu, postup a metriku.',
              'Select a range in each capture separately. Compare the same scene, procedure and metric.',
            )}
      </p>
    </section>
  );
}

function Peek({ t, trial, sessions, cursor, seek, names }) {
  const step = nearestMark(cursor);
  const marker = step - 1;
  const room = rooms.find((r) => step <= r[3]);
  const name = t(room[0], room[1]);
  const caption = label(frameKey[markers.indexOf(step)], t);
  const here = marker === cursor;
  return (
    <aside className="tracePhoto">
      <div className="photoEdge">
        <Camera aria-hidden="true" />
        <span>
          {t('Záber', 'Image')} {String(markers.indexOf(step) + 1).padStart(2, '0')} / 41
        </span>
        <strong>#{step}</strong>
      </div>
      <img
        width="640"
        height="360"
        src={'/timings/snap/' + trial + '-' + step + '.webp'}
        alt={'Protisvit · ' + name + ' · ' + caption + ' · ' + step}
      />
      <div className="peekLabel">
        <div>
          <small>{name}</small>
          <strong>{caption}</strong>
        </div>
        {!here && (
          <button type="button" onClick={() => seek(marker)}>
            {t('Na záber', 'Go to image')} #{step}
          </button>
        )}
      </div>
      <div className="peekGap">
        {here
          ? t('Čas požiadavky na snímku', 'At the capture request')
          : t('Najbližší záber. V grafe je krok ', 'Closest image. Plot at step ') + (cursor + 1)}
      </div>
      <div className="peekTimes">
        {sessions.map((s, i) => (
          <div key={i}>
            <small>{names[i]}</small>
            <b>
              {num(s.trace.values[cursor])} <small>ms</small>
            </b>
          </div>
        ))}
      </div>
      <p>
        {t('Rozdiel v kroku ', 'Difference at step ')}
        {cursor + 1}
        <b>{signed(sessions[0].trace.values[cursor] - sessions[1].trace.values[cursor])} ms</b>
      </p>
    </aside>
  );
}

function Notes({ t, sample, trial, slot }) {
  return (
    <details className="deskNotes">
      <summary>
        {sample
          ? t('Ako prebiehal test', 'How the test ran')
          : t('Formát súboru a výpočty', 'File format and calculations')}
      </summary>
      {sample ? (
        <>
          <p>
            {t(
              'V troch dvojiciach sa 41 záberov opakuje v rovnakých krokoch. Všetkých 123 požiadaviek na snímku prekročilo 16,67 ms. Bez snímania prekročil túto hranicu jediný z rovnakých 123 krokov. V grafe môžeš limit meniť.',
              'Across three pairs, the same 41 steps request a picture. All 123 capture requests took over 16.67 ms. When capture was disabled, only one of those 123 steps crossed that threshold. The plot budget is adjustable.',
            )}
          </p>
          <p>
            {t(
              'Windows, RTX 5090 Laptop GPU, Unreal Editor 5.9.0 v hernom režime, DX12, 1600 × 900. Čas meria počítač. Simulácia napreduje o 1/30 s na krok. Čítanie z GPU a zápis PNG sa tu nedajú oddeliť. Výsledok nepredpovedá FPS vydanej hry.',
              'Windows, RTX 5090 Laptop GPU, Unreal Editor 5.9.0 in game mode, DX12, 1600 × 900. Durations use elapsed time. The simulation advances 1/30 s per step. These measurements combine readback and PNG output. They cannot predict frame rate in the released game.',
            )}
          </p>
          <p>
            <a
              href="https://github.com/Ivan-Beneda/protisvit/blob/main/Docs/FrameTime.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('Podmienky a zdroje merania', 'Test setup and sources')}
            </a>{' '}
            ·{' '}
            <a href={path((slot ? 'clean-' : 'image-') + trial)} download>
              {t('Celý záznam CSV', 'Full source CSV')}
            </a>
          </p>
        </>
      ) : (
        <>
          <p>
            {t(
              'CSV alebo TXT v UTF-8. Jeden stĺpec s časmi v ms alebo tabuľka s hlavičkou FrameTime, CPUFrameTime, MsBetweenPresents či ms. Oddeľovač môže byť čiarka, bodkočiarka alebo tabulátor. Desatinnú čiarku použi mimo tabuliek oddelených čiarkou.',
              'UTF-8 CSV or TXT. A single column in ms or a table with FrameTime, CPUFrameTime, MsBetweenPresents or ms. Comma, semicolon and tab delimiters are accepted. Use decimal commas only outside comma-delimited tables.',
            )}
          </p>
          <p>
            {t(
              'Pri výstupe z PresentMon vyber jeden proces a jeden swap chain. Jednotlivé formáty merajú odlišné časti snímky. Ulož si oba úseky pred zatvorením stránky.',
              'For PresentMon data, filter to one process and swap chain. Formats measure different parts of a frame. Export any ranges you need before closing the page.',
            )}
          </p>
          <pre tabIndex={0} role="region" aria-label={t('Vzor CSV', 'CSV example')}>
            {
              'FrameTime,GPUTime,GameThreadTime,RenderThreadTime\n12.0,8.0,4.0,6.0\n20.5,15.2,6.0,7.1'
            }
          </pre>
        </>
      )}
      <p>
        {t(
          'P95 a P99 používajú najbližšie vyššie poradie. FPS je počet snímok za celkový čas. Časy vlákien sa môžu prekrývať. Chýbajúce voliteľné údaje označuje pomlčka.',
          'P95 and P99 use nearest rank. FPS divides the frame count by total time. Thread times can overlap. A dash means no reading for that optional track.',
        )}
      </p>
      <p>
        {t(
          'V Perfette začína každý úsek v čase nula. Ďalšie časy sú vlastnosťami príslušnej snímky. Export zahŕňa čísla snímok a časy, názvy súborov zostávajú mimo výstupu.',
          'Each exported Perfetto track starts at zero. Other timings are frame arguments. Exports contain frame numbers and measurements, with file names excluded.',
        )}
      </p>
    </details>
  );
}

export default function TraceDesk({ t, sample = false, active }) {
  const [sessions, setSessions] = useState([null, null]);
  const [trial, trialSet] = useState('a');
  const [loaded, remember] = useState('');
  const [slot, pick] = useState(0);
  const [fps, budgetSet] = useState(60);
  const [track, trackSet] = useState('');
  const [busy, working] = useState(false);
  const [error, warn] = useState(null);
  const [anchor, tie] = useState(null);
  const [refresh, retry] = useState(0);
  const [history, keep] = useState([[], []]);

  const [hover, enter] = useState(false);
  const [unfold, setUnfold] = useState(false);
  const parser = useRef(null);
  const uploader = useRef(null);
  const pending = useRef(0);
  const bars = useMemo(
    () => metricsFor(sessions, fps),
    [sessions[0]?.trace, sessions[0]?.range, sessions[1]?.trace, sessions[1]?.range, fps],
  );
  const session = sessions[slot],
    metrics = bars[slot];
  const names = sample
    ? [t('So snímaním', 'With captures'), t('Bez snímania', 'No captures')]
    : ids;
  const current = session?.trace,
    selection = session?.range,
    cursor = session?.cursor;
  const timing = current?.tracks[track] ? track : '';
  const events = useMemo(
    () => (session ? bars[slot].incidents.map((g) => g.peak) : []),
    [slot, bars],
  );
  const points = sample ? markers.map((n) => n - 1) : events;
  const previous = history[slot];
  useEffect(
    () => () => {
      pending.current++;
      parser.current?.terminate();
    },
    [],
  );
  useEffect(() => {
    if (!active || !sample || loaded === trial) return;
    const ctrl = new AbortController();
    working(true);
    warn(null);
    Promise.all(
      ['image', 'clean'].map(async (name) => {
        const key = name + '-' + trial;
        const response = await fetch(path(key), { signal: ctrl.signal, credentials: 'omit' });
        if (!response.ok) throw new Error('Sample');
        return newSession(await example(key, await response.text()), true);
      }),
    )
      .then((data) => {
        if (ctrl.signal.aborted) return;
        if (sessions[0]) {
          const { range, cursor } = sessions[0];
          data = data.map((s) => ({ ...s, range, cursor }));
        }
        setSessions(data);
        remember(trial);
        tie(null);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) warn({ code: 'demo' });
      })
      .finally(() => {
        if (!ctrl.signal.aborted) working(false);
      });
    return () => ctrl.abort();
  }, [trial, active, sample, refresh]);
  async function importFiles(list) {
    enter(false);
    const files = Array.from(list);
    if (!files.length) return;
    const seq = ++pending.current;
    parser.current?.terminate();
    parser.current = null;
    warn(null);
    working(false);
    if (files.length > 2) {
      warn({ code: 'count' });
      return;
    }
    const bad = files.findIndex((f) => !f.size || f.size > maxBytes);
    if (bad !== -1) {
      warn({ code: 'size', index: bad });
      return;
    }
    const dest = files.length === 2 ? 0 : slot;
    working(true);
    function done({ traces, error }) {
      if (pending.current !== seq) return;
      parser.current?.terminate();
      parser.current = null;
      working(false);
      if (error) {
        warn(error);
        return;
      }
      const next = sessions.slice();
      const undo = history.slice();
      traces.forEach((v, i) => {
        next[dest + i] = newSession(v);
        undo[dest + i] = [];
      });
      pick(dest);
      setSessions(next);
      keep(undo);
      trackSet('');
      tie(null);
    }
    const fallback = async () => {
      if (pending.current !== seq) return;
      parser.current?.terminate();
      parser.current = null;
      let index = 0;
      try {
        const traces = [];
        for (const file of files) {
          traces.push(decodeTrace(await file.text()));
          index++;
        }
        done({ traces });
      } catch (e) {
        done({ error: { code: e.code || 'read', line: e.line, index } });
      }
    };
    try {
      const worker = new Worker(new URL('./traceWorker.js', import.meta.url), { type: 'module' });
      parser.current = worker;
      worker.onmessage = (e) => done(e.data);
      worker.onerror = (e) => {
        e.preventDefault();
        fallback();
      };
      worker.postMessage(files);
    } catch {
      await fallback();
    }
  }
  function remove() {
    if (sample || !session) return;
    const next = sessions.slice();
    next[slot] = null;
    setSessions(next);
    keep(history.map((h, i) => (i === slot ? [] : h)));
    if (next[1 - slot]) pick(1 - slot);
    tie(null);
    trackSet('');
    warn(null);
  }
  function apply(fn, record = false) {
    if (record) {
      keep(
        history.map((h, i) =>
          sessions[i] && (sample || i === slot)
            ? [...h.slice(-15), { range: sessions[i].range, cursor: sessions[i].cursor }]
            : h,
        ),
      );
    }

    setSessions(sessions.map((s, i) => (s && (sample || i === slot) ? fn(s) : s)));
  }
  function back() {
    if (!previous.length) return;
    setSessions(
      sessions.map((s, i) => (s && (sample || i === slot) ? { ...s, ...history[i].at(-1) } : s)),
    );
    keep(history.map((h, i) => (sample || i === slot ? h.slice(0, -1) : h)));
    tie(null);
  }
  function seek(index, center = false) {
    apply((s) => inspectStep(s, index, center));
  }
  function encounter(dir) {
    seek(nextPosition(points, cursor, dir));
  }
  function select(a, b, move = 0) {
    if (move) {
      encounter(move);
      return;
    }
    tie(null);
    apply((s) => zoomSession(s, a, b), true);
  }
  function reset() {
    select(0, current.values.length - 1);
  }
  function zoom(delta) {
    tie(null);
    apply((s) => resizeSession(s, delta), true);
  }
  function pan(direction) {
    tie(null);
    apply((s) => slide(s, direction * Math.ceil((s.range[1] - s.range[0] + 1) / 2)), true);
  }
  function mark() {
    if (anchor === null) tie(cursor);
    else if (anchor === cursor) tie(null);
    else select(anchor, cursor);
  }
  function region(value) {
    if (value === 'all') {
      reset();
      return;
    }
    if (value === '') {
      return;
    }
    const [, , first, last] = value === 'atrium' ? ['', '', 212, 286] : rooms[Number(value)];
    const step = markers.find((m) => m >= first && m <= last);
    tie(null);
    apply((s) => zoomSession(s, first - 1, last - 1, step - 1), true);
  }
  function chooseSlot(i) {
    pick(i);
    tie(null);
    warn(null);
  }
  function both() {
    const captures = sessions.flatMap((s, slot) => (s ? [{ ...s, slot }] : []));
    download(traceEvents(captures, fps), 'frame-lab.perfetto.json', 'application/json');
  }
  if (!active) return null;
  const datum = session && cursor + current.offset + 1;
  const visible = !!session && (!sample || loaded === trial);
  const rangeName =
    visible && sample
      ? selection[0] === 0 && selection[1] === 3177
        ? 'all'
        : selection[0] === 211 && selection[1] === 285
          ? 'atrium'
          : String(rooms.findIndex((r) => selection[0] === r[2] - 1 && selection[1] === r[3] - 1))
      : '';
  const dataRows = session
    ? [
        [t('Priemerné FPS', 'Mean FPS'), num(metrics.stats.fps)],
        [t('Priemer', 'Mean'), num(metrics.stats.mean) + ' ms'],
        [t('Medián', 'Median'), num(metrics.stats.median) + ' ms'],
        ['P95', num(metrics.stats.p95) + ' ms'],
        ['P99', num(metrics.stats.p99) + ' ms'],
        [t('Maximum', 'Maximum'), num(metrics.stats.max) + ' ms'],
      ]
    : [];
  const laneName = {
    gpu: 'GPU',
    game: t('Herné vlákno', 'Game thread'),
    render: t('Vykresľovanie', 'Render thread'),
  };
  const paused = sample && busy && loaded !== trial;
  return (
    <div className={'traceBody ' + (sample ? 'recordedBench' : 'ownBench')} aria-busy={busy}>
      <div className="benchHero">
        <div>
          <small>
            {sample
              ? t('Experiment · 3 dvojice · 19 068 snímok', 'Experiment · 3 pairs · 19,068 frames')
              : t('Analýza na tomto zariadení', 'Analysis on this device')}
          </small>
          <h4>
            {sample
              ? t('Čo stojí jeden záber?', 'What does a screenshot cost?')
              : t('Porovnať dva záznamy', 'Compare two captures')}
          </h4>
        </div>
        {sample ? (
          <div
            className="runPicks"
            role="group"
            aria-label={t('Dvojica meraní', 'Measurement pair')}
          >
            {['a', 'b', 'c'].map((k) => (
              <button
                type="button"
                key={k}
                aria-pressed={k === trial}
                onClick={() => {
                  if (k === loaded) {
                    working(false);
                    warn(null);
                  }
                  trialSet(k);
                }}
              >
                {k.toUpperCase()}
              </button>
            ))}
          </div>
        ) : (
          <button
            className="loadLocal"
            type="button"
            disabled={busy}
            onClick={() => uploader.current?.click()}
          >
            <FileUp />
            {t('Načítať', 'Open file')} {ids[slot]}
          </button>
        )}
      </div>
      {sample ? (
        <p className="traceIntro">
          {t(
            'Rovnaká trasa, rovnaké ovládanie. Jeden z behov pri 41 značkách uloží obrázok PNG. Porovnaj čas snímky v oboch behoch.',
            'Same route, same inputs. One run saves PNGs at 41 markers. Compare frame times in the two runs.',
          )}
        </p>
      ) : (
        <>
          <input
            className="sr"
            type="file"
            ref={uploader}
            tabIndex={-1}
            aria-label={t('Vybrať súbory', 'Choose files')}
            accept=".csv,.txt,.tsv"
            multiple
            onChange={(e) => {
              importFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <div
            className={
              'dropRail' + (hover ? ' hover' : '') + (sessions.some(Boolean) ? ' full' : '')
            }
            onDragOver={(e) => {
              e.preventDefault();
              enter(true);
            }}
            onDragLeave={() => enter(false)}
            onDrop={(e) => {
              e.preventDefault();
              importFiles(e.dataTransfer.files);
            }}
          >
            <FileUp aria-hidden="true" />
            <div>
              <strong>
                {t('Presuň sem jeden alebo dva záznamy', 'Drop one or two captures here')}
              </strong>
              <span>
                {t(
                  'CSV alebo TXT · 24 MiB a 100 000 snímok na súbor. Dáta zostávajú v prehliadači.',
                  'CSV or TXT · 24 MiB and 100,000 frames per file. Data stays in your browser.',
                )}
              </span>
              {!sessions.some(Boolean) && (
                <p>
                  {t(
                    'Unreal CSV Profiler, Unity, PresentMon alebo jeden čas v ms na každý riadok.',
                    'Unreal CSV Profiler, Unity, PresentMon or one time in ms per line.',
                  )}
                </p>
              )}
            </div>
          </div>
        </>
      )}
      <Problem {...{ error, t }} />
      {sample && error && (
        <button type="button" className="traceTry" onClick={() => retry((x) => x + 1)}>
          {t('Skúsiť znova', 'Try again')}
        </button>
      )}
      {busy && (
        <p role="status">
          {sample
            ? t('Overujem merania…', 'Verifying measurements…')
            : t('Čítam časové údaje…', 'Reading timings…')}
        </p>
      )}
      {!paused && (!sample || visible) && (
        <>
          {sample && (
            <button
              type="button"
              className="traceFold"
              aria-expanded={unfold}
              aria-controls="sample-options"
              onClick={() => setUnfold((x) => !x)}
            >
              {t('Úsek a nastavenia', 'Range and settings')}
              <strong>
                {fps} FPS {unfold ? '−' : '+'}
              </strong>
            </button>
          )}
          <div id={sample ? 'sample-options' : undefined} className="traceInputs">
            <div
              className="runSlots"
              role="group"
              aria-label={t('Aktívny záznam', 'Active capture')}
            >
              {sessions.map((s, i) => (
                <button
                  type="button"
                  key={i}
                  disabled={busy}
                  onClick={() => chooseSlot(i)}
                  aria-pressed={slot === i}
                >
                  <i aria-hidden="true" />
                  <span>
                    {names[i]}
                    {!sample && (
                      <small>
                        {s ? s.trace.source + ' · ' + s.trace.values.length : t('Voľné', 'Empty')}
                      </small>
                    )}
                  </span>
                </button>
              ))}
            </div>
            {sample && (
              <label>
                {t('Úsek', 'Range')}
                <select value={rangeName} onChange={(e) => region(e.target.value)}>
                  <option value="-1" disabled>
                    {t('Vlastný výrez', 'Selection')}
                  </option>
                  <option value="atrium">
                    {t('Tri zábery · 212–286', 'Three captures · 212–286')}
                  </option>
                  <option value="all">{t('Celá trasa', 'Full route')}</option>
                  {rooms.map(([sk, en], i) => (
                    <option value={i} key={i}>
                      {String(i + 1).padStart(2, '0')} · {t(sk, en)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              {t('Cieľ', 'Target')}
              <select
                className="budgetChoice"
                value={fps}
                onChange={(e) => budgetSet(Number(e.target.value))}
              >
                {fpsOptions.map((v) => (
                  <option key={v} value={v}>
                    {v} FPS
                  </option>
                ))}
              </select>
            </label>
            {visible && lanes.some((l) => current?.tracks[l]) && (
              <label className="optionalTrack">
                {t('Ďalšia stopa', 'Extra track')}
                <select value={timing} onChange={(e) => trackSet(e.target.value)}>
                  <option value="">{t('Žiadna', 'None')}</option>
                  {lanes
                    .filter((l) => current.tracks[l])
                    .map((l) => (
                      <option value={l} key={l}>
                        {laneName[l]}
                      </option>
                    ))}
                </select>
              </label>
            )}
            {!sample && session && (
              <button
                type="button"
                disabled={busy}
                className="dropTrash"
                aria-label={t('Odobrať záznam ', 'Remove capture ') + ids[slot]}
                onClick={remove}
              >
                <Trash2 />
              </button>
            )}
          </div>
        </>
      )}

      {visible && (
        <>
          <div className={'waveView' + (sample ? ' withStill' : '')}>
            <div className="plotCard">
              <Scope
                {...{
                  t,
                  session,
                  other: sessions[1 - slot]?.trace,
                  slot,
                  sample,
                  trial,
                  track: timing,
                  seek,
                  select,
                  zoom,
                  stop: reset,
                  mark,
                  budget: metrics.budget,
                }}
              />
              <div
                className="scopeTools"
                role="group"
                aria-label={t('Ovládanie výrezu', 'Range controls')}
              >
                {[
                  [t('Doľava', 'Pan left'), ChevronLeft, () => pan(-1), selection[0] === 0],
                  [t('Priblížiť', 'Zoom in'), ZoomIn, () => zoom(0.5), metrics.stats.n === 2],
                  [
                    t('Oddialiť', 'Zoom out'),
                    ZoomOut,
                    () => zoom(2),
                    metrics.stats.n === current.values.length,
                  ],
                  [
                    t('Doprava', 'Pan right'),
                    ChevronRight,
                    () => pan(1),
                    selection[1] === current.values.length - 1,
                  ],
                  [
                    t('Celý záznam', 'Fit capture'),
                    Maximize2,
                    reset,
                    metrics.stats.n === current.values.length,
                  ],
                  [t('Predošlý výrez', 'Undo range'), Undo2, back, !previous.length],
                ].map(([label, Icon, action, off]) => (
                  <button
                    type="button"
                    className="iconOnly"
                    key={label}
                    aria-label={label}
                    title={label}
                    onClick={action}
                    disabled={off}
                  >
                    <Icon />
                  </button>
                ))}
                <button
                  type="button"
                  className="makeSelection"
                  onClick={mark}
                  aria-pressed={anchor !== null}
                >
                  <ScanLine />
                  {anchor === null
                    ? t('Začiatok výrezu', 'Mark start')
                    : cursor === anchor
                      ? t('Zrušiť bod', 'Clear start')
                      : t('Vybrať od ', 'Select from ') + (anchor + 1 + current.offset)}
                </button>
              </div>
            </div>
            {sample && <Peek {...{ t, trial, sessions, cursor, seek, names }} />}
          </div>
          <div className="cursorStrip">
            <div className="hop">
              <button
                type="button"
                aria-label={
                  sample
                    ? t('Predošlá značka', 'Previous marker')
                    : t('Predošlý výkyv', 'Previous incident')
                }
                onClick={() => encounter(-1)}
                disabled={!points.length}
              >
                <ArrowLeft />
              </button>
              <span>{sample ? t('Záber', 'Image') : t('Výkyv', 'Spike')}</span>
              <button
                type="button"
                aria-label={
                  sample ? t('Ďalšia značka', 'Next marker') : t('Ďalší výkyv', 'Next incident')
                }
                onClick={() => encounter(1)}
                disabled={!points.length}
              >
                <ArrowRight />
              </button>
            </div>
            <div className="cursorValues" aria-live="polite">
              <div>
                <small>{sample ? t('Krok', 'Step') : t('Snímka', 'Frame')}</small>
                <b>#{datum}</b>
              </div>
              <div className="frameV">
                <small>{current.source === 'ms' ? t('Čas', 'Duration') : current.source}</small>
                <b>{num(current.values[cursor], 3)} ms</b>
              </div>
              {lanes
                .filter((l) => current.tracks[l])
                .map((l) => (
                  <div key={l}>
                    <small>{laneName[l]}</small>
                    <b>
                      {num(current.tracks[l][cursor], 3)}
                      {current.tracks[l][cursor] != null ? ' ms' : ''}
                    </b>
                  </div>
                ))}
            </div>
          </div>
          <div className="traceStats">
            <p className="traceHint">
              <strong>
                {metrics.over} / {metrics.stats.n}
              </strong>{' '}
              {t('snímok nad limitom', 'frames over budget')}{' '}
              <span>
                · +{num(metrics.excess)} ms {t('spolu', 'total')}
              </span>
            </p>
            <div className="metrics">
              {dataRows.map(([name, value]) => (
                <div key={name}>
                  <span>{name}</span>
                  <b>{value}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="traceCommands">
            <button type="button" onClick={() => seek(metrics.peak)}>
              {t('Najdlhšia snímka', 'Longest frame')} · #{current.offset + metrics.peak + 1}
            </button>
            <button
              type="button"
              disabled={metrics.longest === 0}
              onClick={() => seek(metrics.worstStart)}
            >
              {t('Najdlhšia séria nad limitom', 'Longest run over budget')} · {metrics.longest}
            </button>
            <button type="button" onClick={both}>
              <Download />
              Perfetto
            </button>
            <button
              type="button"
              onClick={() =>
                download(
                  inspectCSV(current, selection, fps),
                  'frames-' + ids[slot] + '.csv',
                  'text/csv',
                )
              }
            >
              <Download />
              CSV · {sample ? names[slot] : ids[slot]}
            </button>
          </div>
          {!!metrics.incidents.length && (
            <details className="deskIssues">
              <summary>
                {t('Výkyvy podľa času nad limitom', 'Incidents by excess time')} ·{' '}
                {metrics.incidents.length}
              </summary>
              <p>
                {t(
                  'Susedné snímky nad limitom tvoria jednu sériu. Vyber riadok a priblíž jeho vrchol. Zobrazených je najviac osem sérií.',
                  'Adjacent frames over budget form one incident. Select a row to zoom to the peak. Up to eight incidents are shown.',
                )}
              </p>
              <div>
                {metrics.incidents.slice(0, 8).map((g) => (
                  <button
                    type="button"
                    key={g.first}
                    onClick={() => {
                      const room = Math.max(2, Math.min(36, Math.floor(metrics.stats.n / 6)));
                      tie(null);
                      apply(
                        (s) =>
                          zoomSession(
                            s,
                            Math.max(selection[0], g.first - room),
                            Math.min(selection[1], g.last + room),
                            g.peak,
                          ),
                        true,
                      );
                    }}
                  >
                    <b>
                      #{current.offset + g.first + 1}
                      {g.last !== g.first ? '–' + (current.offset + g.last + 1) : ''}
                    </b>
                    <span>
                      {t('Vrchol', 'Peak')} {num(current.values[g.peak])} ms
                    </span>
                    <span>+{num(g.excess)} ms</span>
                    <i style={{ width: (100 * g.excess) / metrics.incidents[0].excess + '%' }} />
                  </button>
                ))}
              </div>
            </details>
          )}
        </>
      )}
      {(!sample || visible) && <Comparison {...{ sessions, metrics: bars, names, t, sample }} />}
      <Notes {...{ t, sample, trial, slot }} />
    </div>
  );
}

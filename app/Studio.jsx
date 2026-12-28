'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Undo2,
  Copy,
  Trash2,
  Play,
  Square,
  Save,
  FolderOpen,
  Plus,
  VolumeX,
  Redo2,
  ArrowLeft,
  ArrowRight,
  FlipHorizontal2,
  Upload,
  Archive,
  Eraser,
  Volume2,
} from 'lucide-react';
import { save, get, download, activate, route } from './ui.jsx';
export { Pixels } from './Pixels.jsx';
import {
  rate,
  notes,
  wav,
  midi,
  initial,
  blank,
  voice,
  layers,
  editSteps,
  scenes,
  busForRow,
  readSong,
  kits,
  stepAt,
  stepsInSeconds,
} from '../lib/music.ts';

import { dbPeak, playLayers, makeVoice } from '../lib/loop-mix.ts';
import { parseLoop, songText, printTapes, cleanSong } from '../lib/loop-export.ts';

const islandTheme = {
  bars: [
    [
      '0000000000000000',
      '0000000000000100',
      '0000001000000000',
      '0000100000010000',
      '0010000000000001',
      '1000000010000000',
      '0010001000100010',
      '1000000010000000',
    ],
    [
      '0000001000000000',
      '0001000000010000',
      '0100000000001000',
      '0000000010000000',
      '0000000000000010',
      '1000000000000000',
      '0010001100100010',
      '1000000010100000',
    ],
  ],
  bpm: 92,
  swing: 58,
  muted: '00000000',
  kit: 1,
};

const labels = [
  ['Podklad', 'Bed'],
  ['Bubon', 'Kick'],
  ['Melódia', 'Lead'],
  ['Činel', 'Hat'],
];
function Stamp() {
  return (
    <svg
      viewBox="0 0 56 41"
      width="56"
      height="41"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
      aria-hidden="true"
    >
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={
            'M ' +
            (11 + 10 * i) +
            ' 5 L ' +
            (3 + 10 * i) +
            ' 30 Q ' +
            (2 + 10 * i) +
            ' 36 ' +
            (8 + 10 * i) +
            ' 36 L ' +
            (12 + 10 * i) +
            ' 36 Q ' +
            (17 + 10 * i) +
            ' 36 ' +
            (19 + 10 * i) +
            ' 30 L ' +
            (26 + 10 * i) +
            ' 7'
          }
        />
      ))}
    </svg>
  );
}
function Trace({ pcm }) {
  const line = useMemo(() => {
    let d = '';
    for (let i = 0; i < 420; i++) {
      let hi = 0,
        lo = 0;
      for (
        let n = Math.floor((i * pcm.length) / 420);
        n < Math.floor(((i + 1) * pcm.length) / 420);
        n++
      ) {
        hi = Math.max(hi, pcm[n]);
        lo = Math.min(lo, pcm[n]);
      }
      d += 'M' + (i * 2 + 1) + ' ' + (25 - hi * 27).toFixed(1) + 'V' + (25.5 - lo * 27).toFixed(1);
    }
    return d;
  }, [pcm]);
  return (
    <svg viewBox="0 0 840 50" width="840" height="50" preserveAspectRatio="none" aria-hidden="true">
      <path d={line} stroke="currentColor" strokeWidth="1.72" />
    </svg>
  );
}
function Gauge({ tape, scene, hand, play, bar, bars, t, step, notice }) {
  const mix = useMemo(() => {
    if (scene === 3) return tape.mix;
    const data = new Float32Array(tape.mix.length);
    for (let b = 0; b <= scene; b++)
      for (let i = 0; i < data.length; i++) data[i] += tape.stems[b][i];
    return data;
  }, [scene, tape]);
  const level = useMemo(() => {
    let maximum = 0;
    for (const v of mix) maximum = Math.max(maximum, Math.abs(v));
    return maximum;
  }, [mix]);
  const beat =
    step < 0
      ? bar + 1 + '.1.1'
      : 1 +
        Math.floor(step / 16) +
        '.' +
        (1 + Math.floor((step % 16) / 4)) +
        '.' +
        ((step % 4) + 1);
  return (
    <div className="ldScope">
      {notice && (
        <span className="ldNotice" aria-hidden="true">
          {notice.label}
        </span>
      )}
      <div className="ldDigits">
        <small>{t('Takt · doba · krok', 'Bar · beat · step')}</small>
        <b>{beat}</b>
        <span>{(mix.length / rate).toFixed(2)} s · 4/4</span>
      </div>
      <div className="ldTrace">
        <i style={{ width: 100 / bars + '%', left: (100 * bar) / bars + '%' }} />
        <Trace pcm={mix} />
        <b ref={hand} hidden={!play} />
      </div>
      <div className="ldLevel" data-silent={!level}>
        <small>{level ? t('Špička', 'Peak') : t('Ticho', 'Silent')}</small>
        <b>
          {dbPeak(level)} <small>dBFS</small>
        </b>
        <div aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} data-lit={level > 0 && 20 * Math.log10(level) >= -32 + i * 2} />
          ))}
        </div>
      </div>
    </div>
  );
}
export function Tune({ t, en }) {
  const [song, write] = useState(initial),
    [bar, edit] = useState(0),
    [past, history] = useState([]),
    [future, ahead] = useState([]);
  const [ready, enable] = useState(false);
  const [notice, flash] = useState(null);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => flash(null), 1800);
    return () => clearTimeout(timer);
  }, [notice]);
  const [play, setPlay] = useState(false),
    [step, mark] = useState(-1),
    [info, tell] = useState('');
  const [cursor, focus] = useState([5, 0]),
    [width, columns] = useState(16),
    [scene, listen] = useState(3);
  const hand = useRef(null),
    box = useRef(null),
    stage = useRef(null),
    transport = useRef(null),
    timeline = useRef(null),
    layer = useRef(scene),
    taps = useRef([]),
    requested = useRef(0),
    edited = useRef(0);
  layer.current = scene;
  const { bars, bpm, swing, kit, muted } = song;
  const tape = useMemo(() => layers(song), [song]),
    pcm = tape.mix;
  const first = Math.floor(cursor[1] / width) * width;
  const slots = Array.from({ length: width }, (_, i) => i + first);
  useEffect(() => {
    const el = stage.current;
    const sizes = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      columns(w < 286 ? 4 : w < 704 ? 8 : 16);
      enable(true);
    });
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);
  useEffect(() => {
    if (!play) {
      mark(-1);
      timeline.current = null;
      return;
    }
    const ac = activate();
    if (!ac) {
      setPlay(false);
      tell(t('Zvuk nie je dostupný.', 'Audio unavailable.'));
      return;
    }
    const last = timeline.current;
    const offset = last ? (Math.max(0, ac.currentTime - last.at) * last.bpm) / bpm : 0;
    const player = playLayers(ac, tape, offset, layer.current);
    transport.current = player;
    timeline.current = { at: player.begin - offset, bpm };
    const times = stepsInSeconds(song);
    let frame = 0,
      previous = -1;
    function refresh() {
      const at = player.position(),
        pos = stepAt(times, at);
      if (hand.current) hand.current.style.left = (100 * at * rate) / pcm.length + '%';
      if (pos !== previous) {
        mark(pos);
        previous = pos;
      }
      frame = requestAnimationFrame(refresh);
    }
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      player.stop();
      if (transport.current === player) transport.current = null;
    };
  }, [play, tape]);
  useEffect(() => {
    transport.current?.setScene(scene);
  }, [scene]);
  function change(next, index = bar) {
    if (next === song) return;
    flash(null);
    edited.current++;
    history((h) => [...h.slice(-49), { song, bar }]);
    ahead([]);
    write(next);
    edit(index);
    tell('');
  }
  function restore(direction) {
    const list = direction ? future : past;
    if (!list.length) return;
    flash(null);
    const item = list.at(-1);
    (direction ? history : ahead)((h) => [...h.slice(-49), { song, bar }]);
    (direction ? ahead : history)(list.slice(0, -1));
    edited.current++;
    write(item.song);
    edit(item.bar);
    tell('');
  }
  function shortcut(e) {
    if (e.altKey || (!e.ctrlKey && !e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    e.preventDefault();
    restore(key === 'y' || e.shiftKey);
  }
  async function readProject(e) {
    const input = e.target,
      file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const timestamp = edited.current,
      request = ++requested.current;
    try {
      if (file.size > 16384) throw Error('Size');
      const data = parseLoop(await file.text());
      if (request !== requested.current) return;
      if (!data) throw Error('Invalid loop');
      if (edited.current !== timestamp)
        return tell(
          t(
            'Slučka sa zmenila počas čítania. Otvor súbor znova.',
            'The loop changed while reading. Open the file again.',
          ),
        );
      change(data, 0);
      listen(3);
      flash({ label: t('Otvorené zo súboru', 'Opened from file') });
      tell(t('Slučka zo súboru je otvorená.', 'Loop opened from file.'));
    } catch {
      if (request !== requested.current) return;
      tell(
        t(
          'Vyber platný súbor pattern.json z Loop Decku. Slučka ostala bez zmeny.',
          'Choose a valid Loop Deck pattern.json. The loop is unchanged.',
        ),
      );
    }
  }
  function tap() {
    const now = performance.now(),
      prev = taps.current.at(-1);
    if (prev === undefined || now - prev > 1100 || now - prev < 290) taps.current = [];
    taps.current.push(now);
    taps.current = taps.current.slice(-5);
    const a = taps.current;
    if (a.length < 2) {
      flash({ label: t('Ťukni ešte raz', 'Tap again') });
      tell(t('Ťukni ešte raz do rytmu.', 'Tap again on the beat.'));
      return;
    }
    const value = Math.min(180, Math.max(60, Math.round(((a.length - 1) * 60000) / (now - a[0]))));
    if (value !== bpm) change({ ...song, bpm: value });
    flash({ label: value + ' BPM' });
    tell(t('Tempo podľa ťuknutia · ', 'Tapped tempo · ') + value + ' BPM');
  }
  function bundle() {
    try {
      const pack = printTapes(song);
      download(pack, 'Loop-Deck-' + bpm + '.zip', 'application/zip');
      tell(
        t(
          'ZIP obsahuje štyri stopy, celý mix, MIDI a upraviteľnú slučku pattern.json.',
          'ZIP contains four stems, the full mix, MIDI and an editable pattern.json.',
        ),
      );
    } catch {
      tell(
        t(
          'Balík sa nepodarilo vytvoriť. Môžeš uložiť projekt ako JSON.',
          'Could not create ZIP. You can still save the project as JSON.',
        ),
      );
    }
  }
  function replace(value) {
    change({ ...song, bars: bars.map((r, i) => (i === bar ? value : r)) });
  }
  function add(row) {
    if (bars.length >= 4) return;
    const copy = bars.slice();
    copy.splice(bar + 1, 0, row);
    change({ ...song, bars: copy }, bar + 1);
  }
  function toggle(r, i) {
    const row = bars[bar][r].split('');
    row[i] = row[i] === '0' ? '1' : '0';
    if (row[i] === '1' && !play && muted[r] === '0') {
      const ac = activate();
      if (ac && scenes[scene][busForRow[r]]) {
        const sample = makeVoice(ac, voice(r, kit));
        sample.connect(ac.destination);
        sample.onended = () => sample.disconnect();
        sample.start();
      }
    }
    replace(bars[bar].map((s, k) => (k === r ? row.join('') : s)));
    focus([r, i]);
  }
  function move(e, row, col) {
    const k = e.key;
    if (e.shiftKey && k === ' ') {
      e.preventDefault();
      if (!e.repeat) {
        if (!play) activate();
        setPlay(!play);
      }
      return;
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(k)) return;
    e.preventDefault();
    const y = Math.min(7, Math.max(0, row + (k === 'ArrowDown') - (k === 'ArrowUp'))),
      x =
        k === 'Home'
          ? 0
          : k === 'End'
            ? 15
            : Math.min(15, Math.max(0, col + (k === 'ArrowRight') - (k === 'ArrowLeft')));
    focus([y, x]);
    requestAnimationFrame(() =>
      box.current?.querySelector('[data-cell="' + (16 * y + x) + '"]')?.focus(),
    );
  }
  function load() {
    const data = readSong(get('song', null));
    if (!data) {
      flash({ label: t('Chýba uložená slučka', 'No saved loop') });
      return tell(t('Zatiaľ nemáš uloženú slučku.', 'No saved loop.'));
    }
    change(cleanSong(data), 0);
    listen(3);
    flash({ label: t('Načítané', 'Loaded') });
    tell(t('Načítané.', 'Loaded.'));
  }

  const current = Math.floor(step / 16);
  const row = cursor[0];
  const cycle = width < 16;
  const playing = step >= 0;
  return (
    <div
      onKeyDown={shortcut}
      ref={stage}
      className="machine studio loopDesk ldUnit"
      data-play={playing}
      aria-busy={!ready}
    >
      {!ready && (
        <span role="status" className="ldWarmup">
          {t('Pripravujem sekvencer…', 'Preparing sequencer…')}
        </span>
      )}
      <div className="ldChassis" inert={!ready}>
        <header className="ldTop">
          <div className="ldBrand">
            <Stamp />
            <div>
              <strong>Loop Deck</strong>
              <small>{t('Osem stôp · štyri vrstvy', 'Eight tracks · four layers')}</small>
            </div>
          </div>
          <div className="ldFiles">
            <button className="secondary right" onClick={load}>
              <FolderOpen />
              {t('Otvoriť', 'Load')}
            </button>
            <button
              className="secondary"
              onClick={() => {
                const ok = save('song', cleanSong(song));
                flash({
                  label: ok
                    ? t('Uložené', 'Saved')
                    : t('Úložisko nedostupné', 'Storage unavailable'),
                });
                tell(
                  ok ? (
                    <>
                      {t(
                        'Uložené. Vlastnú hudbu môžeš zapnúť aj v hrách.',
                        'Saved. You can now turn on your own music in both games.',
                      )}{' '}
                      <a href={route('ember', en)}>Ember Run ↗</a> ·{' '}
                      <a href={route('luna', en)}>Luna Drift ↗</a>
                    </>
                  ) : (
                    t('Úložisko nedostupné.', 'Storage unavailable.')
                  ),
                );
              }}
            >
              <Save />
              {t('Uložiť', 'Save')}
            </button>
          </div>
        </header>
        <div className="ldControls">
          <button
            className="primary"
            onClick={() => {
              if (!play) activate();
              setPlay(!play);
            }}
          >
            {play ? (
              <>
                <Square fill="currentColor" />
                {t('Zastaviť', 'Stop')}
              </>
            ) : (
              <>
                <Play fill="currentColor" />
                {t('Prehrať', 'Play')}
              </>
            )}
          </button>

          <div className="ldSettings">
            <label className="deckKnob">
              <span>{bpm} BPM</span>
              <input
                aria-label="BPM"
                value={bpm}
                type="range"
                min="60"
                max="180"
                onChange={(e) => change({ ...song, bpm: +e.target.value })}
              />
            </label>
            <label className="deckKnob">
              <span>Swing {swing}%</span>
              <input
                aria-label="Swing"
                value={swing}
                type="range"
                min="50"
                max="70"
                onChange={(e) => change({ ...song, swing: +e.target.value })}
              />
            </label>
            <select
              aria-label={t('Zvuk', 'Instrument')}
              value={kit}
              onChange={(e) => change({ ...song, kit: +e.target.value })}
            >
              {kits.map((name, i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>

            <button
              className="ldTap"
              onClick={tap}
              aria-label={t('Tap · Vyťukať tempo', 'Tap tempo')}
              title={t('Vyťukať tempo', 'Tap tempo')}
            >
              Tap
            </button>
          </div>
        </div>
        <Gauge {...{ t, tape, scene, hand, play, bar, step, notice }} bars={bars.length} />
        <div className="ldRack">
          <div className="ldPads">
            <div className="ldToolbar">
              <div className="deckBars">
                <span>{t('Takt', 'Bar')}</span>
                {bars.map((_, i) => (
                  <button
                    key={i}
                    className="square"
                    onClick={() => edit(i)}
                    aria-pressed={i === bar}
                    data-live={current === i}
                    aria-label={t('Takt ', 'Bar ') + (i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className="square"
                  aria-label={t('Pridať prázdny takt', 'Add empty bar')}
                  title={t('Pridať prázdny takt', 'Add empty bar')}
                  onClick={() => add(blank)}
                  disabled={bars.length === 4}
                >
                  <Plus />
                </button>
                <button
                  className="square"
                  aria-label={t('Duplikovať takt', 'Duplicate bar')}
                  title={t('Duplikovať takt', 'Duplicate bar')}
                  onClick={() => add(bars[bar])}
                  disabled={bars.length === 4}
                >
                  <Copy />
                </button>
                <button
                  className="square"
                  aria-label={t('Odstrániť takt', 'Remove bar')}
                  title={t('Odstrániť takt', 'Remove bar')}
                  onClick={() =>
                    change(
                      { ...song, bars: bars.filter((_, i) => i !== bar) },
                      Math.max(0, bar - 1),
                    )
                  }
                  disabled={bars.length === 1}
                >
                  <Trash2 />
                </button>
              </div>
              <div className="ldFix">
                <button className="ldUndo" onClick={() => restore(false)} disabled={!past.length}>
                  <Undo2 />
                  {t('Späť', 'Undo')}
                </button>
                <button
                  title={t('Zopakovať', 'Redo')}
                  aria-label={t('Zopakovať', 'Redo')}
                  onClick={() => restore(true)}
                  disabled={!future.length}
                >
                  <Redo2 />
                </button>
                <button onClick={() => replace(blank)}>{t('Vyčistiť', 'Clear')}</button>
              </div>
            </div>
            {cycle && (
              <div className="barPart">
                {Array.from({ length: 16 / width }, (_, j) => {
                  const i = j * width;
                  return (
                    <button
                      key={i}
                      aria-pressed={i === first}
                      data-live={current === bar && step % 16 >= i && step % 16 < i + width}
                      onClick={() => focus([row, i])}
                    >
                      {i + 1} – {i + width}
                    </button>
                  );
                })}
              </div>
            )}
            <div
              className="deckGrid"
              style={{ '--steps': width }}
              ref={box}
              role="group"
              aria-label={t('Sekvencer', 'Step sequencer')}
              aria-describedby="beatInfo"
            >
              <div className="deckRow">
                <div className="mixHead">{t('Stopy', 'Tracks')}</div>
                <div className="beat" aria-hidden="true">
                  {slots.map((i) => (
                    <small key={i} className={step === 16 * bar + i ? 'on' : ''}>
                      {i + 1}
                    </small>
                  ))}
                </div>
              </div>
              {bars[bar].map((pattern, r) => {
                const mute = muted[r] === '1';
                const label = t('Stíšiť stopu ', 'Mute ') + notes[r];
                return (
                  <div
                    key={r}
                    className={'deckRow track' + r}
                    data-muted={mute}
                    data-chosen={row === r}
                    data-bus={busForRow[r]}
                    data-mix={scenes[scene][busForRow[r]] ? 'in' : 'out'}
                  >
                    <button
                      className="silence"
                      aria-label={label}
                      title={label}
                      aria-pressed={mute}
                      onClick={() =>
                        change({
                          ...song,
                          muted: muted.slice(0, r) + (mute ? '0' : '1') + muted.slice(r + 1),
                        })
                      }
                    >
                      {mute ? <VolumeX /> : <Volume2 />}
                      <span>{notes[r]}</span>
                    </button>
                    <div className="beat">
                      {slots.map((i) => (
                        <button
                          key={i}
                          className={step === 16 * bar + i ? 'on' : ''}
                          aria-label={notes[r] + t(' · krok ', ' · step ') + (i + 1)}
                          aria-pressed={pattern[i] === '1'}
                          tabIndex={cursor[0] === r && cursor[1] === i ? 0 : -1}
                          data-cell={16 * r + i}
                          onFocus={() => {
                            if (row !== r || cursor[1] !== i) focus([r, i]);
                          }}
                          onClick={() => toggle(r, i)}
                          onKeyDown={(e) => move(e, r, i)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className="ldRowActions"
              role="group"
              aria-label={t('Úprava vybratej stopy', 'Selected track tools')}
            >
              <span>
                {t('Stopa ', 'Track ')}
                <b>{notes[row]}</b>
              </span>
              {[
                ['left', ArrowLeft, t('Posunúť doľava', 'Shift left')],
                ['right', ArrowRight, t('Posunúť doprava', 'Shift right')],
                ['reverse', FlipHorizontal2, t('Obrátiť poradie', 'Reverse')],
                ['empty', Eraser, t('Vymazať stopu v takte', 'Clear track in bar')],
              ].map(([op, Icon, label]) => (
                <button
                  type="button"
                  title={label}
                  aria-label={label}
                  key={op}
                  onClick={() => {
                    const changed = editSteps(bars[bar], row, op);
                    if (changed[row] !== bars[bar][row]) replace(changed);
                    tell(notes[row] + ' · ' + label);
                  }}
                >
                  <Icon />
                </button>
              ))}
            </div>
          </div>
          <div className="ldMonitor">
            <strong>{t('Skúška vrstiev', 'Layer preview')}</strong>
            <div className="ldLayers" role="group" aria-label={t('Počet vrstiev', 'Active layers')}>
              {labels.map((label, i) => {
                const name = t(...label);
                const above = scenes[scene][i] === 0;
                const silent = !tape.peaks[i];
                return (
                  <button
                    key={i}
                    aria-pressed={i === scene}
                    data-bus={i}
                    data-quiet={above || silent}
                    aria-description={t('Počet vrstiev ', 'Layer count ') + (i + 1)}
                    title={name + ' · ' + dbPeak(tape.peaks[i]) + ' dBFS'}
                    onClick={() => listen(i)}
                  >
                    <span>
                      <b>0{i + 1}</b>
                      {i ? '+ ' : ''}
                      {name}
                    </span>
                    <small>
                      {silent
                        ? t('Ticho', 'Silent')
                        : above
                          ? t('Vyp.', 'Off')
                          : dbPeak(tape.peaks[i]) + ' dB'}
                    </small>
                    <i aria-hidden="true">
                      <em
                        style={{
                          width: silent
                            ? '0%'
                            : Math.max(0, 100 + (20 * Math.log10(tape.peaks[i]) * 100) / 36) + '%',
                        }}
                      />
                    </i>
                  </button>
                );
              })}
            </div>
            <p>
              {t(
                'Každá úroveň pridá jednu stopu alebo skupinu tónov. Exportuje sa celý mix.',
                'Each level adds a track or a group of notes. Exports use the full mix.',
              )}
            </p>
          </div>
        </div>
        <div className="deckPresets">
          <button className="secondary" onClick={() => change(initial, 0)}>
            {t('Pôvodný rytmus', 'Original beat')}
          </button>
          <button className="secondary" onClick={() => change(islandTheme, 0)}>
            {t('Ostrovy', 'Islands')} · 92 BPM
          </button>

          <small>PCM · 44.1 kHz · 16 bit</small>
        </div>
      </div>
      <div className="ldPrint" inert={!ready}>
        <div className="ldPortable">
          <label className="ldImport">
            <Upload />
            {t('Načítať JSON', 'Import JSON')}
            <input
              type="file"
              aria-label={t('Načítať súbor JSON', 'Open JSON file')}
              accept=".json,application/json"
              onChange={readProject}
            />
          </label>
          <button onClick={() => download(songText(song), 'pattern.json', 'application/json')}>
            <Download /> JSON
          </button>
        </div>
        <div className="ldOut">
          <button
            className="secondary"
            onClick={() => download(wav(pcm), 'loop-' + bpm + '.wav', 'audio/wav')}
          >
            <Download /> WAV
          </button>
          <button
            className="secondary"
            onClick={() => download(midi(song), 'loop-' + bpm + '.mid', 'audio/midi')}
          >
            <Download /> MIDI
          </button>

          <button className="ldBundle" onClick={bundle}>
            <Archive />
            {t('Štyri vrstvy · ZIP', 'Four stems · ZIP')}
          </button>
        </div>
      </div>
      <div className="studioFoot" inert={!ready}>
        <span role="status">{info}</span>
        <details>
          <summary>{t('Ovládanie a export', 'Controls and export')}</summary>
          <p id="beatInfo">
            {t(
              'Vyber krok kliknutím alebo sa k nemu presuň šípkami a stlač medzerník. V mriežke spustíš alebo zastavíš slučku cez Shift + medzerník. Nástroje pod mriežkou posunú alebo otočia vybratú stopu v takte. Reproduktor stíši celý riadok. Swing posúva každý druhý krok, pri 50 % sú všetky rovnako dlhé.',
              'Click a step, or move with the arrows and press Space. In the grid, Shift + Space starts or stops the loop. Tools under the grid shift or reverse the selected row in this bar. The speaker mutes the whole track. Swing delays every second step. At 50% the steps are evenly spaced.',
            )}
          </p>
          <p>
            {t(
              'Pridaj najviac štyri takty. Prehrávanie aj export zahŕňajú všetky takty za sebou. WAV zachováva zvuk slučky, MIDI uloží tóny, bicie a časovanie. Farba zvuku MIDI závisí od prehrávača.',
              'Build up to four bars. Play and export use all bars in sequence. WAV preserves the loop sound. MIDI stores notes, drums and timing. The instrument sound depends on the MIDI player.',
            )}
          </p>
          <p>
            {t(
              'V hre Ember Run sa vrstvy pridávajú so svetlami. V Luna Drift reagujú na zachytené signály a priblíženie k povrchu. Najprv ulož slučku, potom v hre zapni Vlastnú hudbu a zvoľ Vrstvy podľa hry.',
              'Ember Run adds layers with each lantern. Luna Drift follows the collected signals and the final descent. Save a loop, enable Custom music in a game and choose Adaptive layers.',
            )}
          </p>
          <p>
            {t(
              'ZIP obsahuje štyri rovnako dlhé stopy WAV, výsledný mix, MIDI a pattern.json. Na ďalšiu úpravu použi Načítať JSON. Všetky súbory ostávajú v zariadení.',
              'The ZIP contains four aligned WAV stems, the full mix, MIDI and pattern.json. Choose Import JSON to edit again. The files stay on this device.',
            )}
          </p>
          <p>
            <a
              href="https://github.com/Ivan-Beneda/portfolio/blob/main/docs/LOOP-DECK.md"
              target="_blank"
              rel="noreferrer"
            >
              {t(
                'Prehrávače a návod pre Unity, Unreal a Godot',
                'Players and setup for Unity, Unreal and Godot',
              )}
            </a>
          </p>
        </details>
      </div>
    </div>
  );
}

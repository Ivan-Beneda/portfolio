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
  arrange,
  readSong,
  kits,
  stepAt,
  stepsInSeconds,
} from '../lib/music.ts';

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
function Wave({ pcm, playhead, step, bar, total }) {
  const line = useMemo(() => {
    const values = [];
    const width = 400;
    for (let i = 0; i < width; i++) {
      let max = 0;
      for (
        let n = Math.floor((i * pcm.length) / width);
        n < Math.floor(((i + 1) * pcm.length) / width);
        n++
      )
        max = Math.max(max, Math.abs(pcm[n]));
      const h = Math.min(23, 0.6 + max * 32);
      values.push('M' + (1 + 2 * i) + ' ' + (24 - h).toFixed(1) + 'V' + (24 + h).toFixed(1));
    }
    return values.join('');
  }, [pcm]);
  return (
    <div className="deckWave" aria-hidden="true">
      <div
        className="waveRange"
        style={{ width: 100 / total + '%', left: (100 * bar) / total + '%' }}
      />
      <svg viewBox="0 0 800 48" width="800" height="48" preserveAspectRatio="none">
        <path stroke="currentColor" strokeWidth="1.5" d={line} />
      </svg>
      <div ref={playhead} className="waveHand" hidden={step < 0} />
    </div>
  );
}
function bufferFor(ctx, pcm) {
  const b = ctx.createBuffer(1, pcm.length, rate);
  b.copyToChannel(pcm, 0);
  const src = ctx.createBufferSource();
  src.buffer = b;
  return src;
}
export function Tune({ t, en }) {
  const [song, write] = useState(initial),
    [bar, edit] = useState(0),
    [past, history] = useState([]);
  const [play, setPlay] = useState(false),
    [step, mark] = useState(-1),
    [info, tell] = useState('');
  const [cursor, focus] = useState([5, 0]),
    [short, compact] = useState(false);
  const start = useRef(null),
    hand = useRef(),
    box = useRef(null);
  const { bars, bpm, swing, kit, muted } = song;
  const pcm = useMemo(() => arrange(song), [song]),
    duration = pcm.length / rate;
  const first = short && cursor[1] >= 8 ? 8 : 0,
    slots = Array.from({ length: short ? 8 : 16 }, (_, i) => i + first);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 685px)');
    const change = () => compact(media.matches);
    change();
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (!play) {
      mark(-1);
      start.current = null;
      return;
    }
    const ac = activate();
    if (!ac) {
      setPlay(false);
      tell(t('Zvuk nie je dostupný.', 'Audio unavailable.'));
      return;
    }
    const src = bufferFor(ac, pcm),
      env = ac.createGain();
    const now = ac.currentTime;
    // Preserve the musical beat when the mix or tempo changes under the playhead.
    const last = start.current;
    const beat = last ? (Math.max(0, now - last.time) * last.bpm) / 60 : 0;
    const offset = ((beat * 60) / bpm) % duration;
    start.current = { time: now - offset, bpm };
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(1, now + 0.006);
    src.loop = true;
    src.connect(env);
    env.connect(ac.destination);
    src.start(now, offset);
    const times = stepsInSeconds(song);
    let raf = 0,
      previous = -1;
    function frame() {
      const position = (ac.currentTime - start.current.time) % duration;
      const n = stepAt(times, position);
      if (hand.current) hand.current.style.left = (100 * position) / duration + '%';
      if (previous !== n) {
        mark(n);
        previous = n;
      }
      raf = requestAnimationFrame(frame);
    }
    frame();
    return () => {
      cancelAnimationFrame(raf);
      const now = ac.currentTime;
      env.gain.cancelScheduledValues(now);
      env.gain.setTargetAtTime(0, now, 0.002);
      src.onended = () => {
        src.disconnect();
        env.disconnect();
      };
      src.stop(now + 0.018);
    };
  }, [play, song]);
  function change(next, index = bar) {
    if (next === song) return;
    history((h) => [...h.slice(-49), { song, bar }]);
    write(next);
    edit(index);
    tell('');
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
      if (ac) {
        const sample = bufferFor(ac, voice(r, kit));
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
    if (!data) return tell(t('Zatiaľ nemáš uloženú slučku.', 'No saved loop.'));
    change(data, 0);
    tell(t('Načítané.', 'Loaded.'));
  }
  const current = Math.floor(step / 16);
  const beatValue =
    step < 0 ? '—' : current + 1 + '.' + (1 + ((step % 16) >> 2)) + '.' + ((step % 4) + 1);
  return (
    <div className="machine studio loopDesk">
      <div className="toolbar">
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
        <button className="secondary right" onClick={load}>
          <FolderOpen />
          {t('Otvoriť', 'Load')}
        </button>
        <button
          className="secondary"
          onClick={() =>
            tell(
              save('song', song) ? (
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
            )
          }
        >
          <Save />
          {t('Uložiť', 'Save')}
        </button>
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
      </div>
      <div className="tracker tape">
        <div className="deckTop">
          <div className="deckTime">
            <b>{beatValue}</b>
            <span>4/4 · {duration.toFixed(2)} s</span>
          </div>
          <Wave pcm={pcm} playhead={hand} step={step} bar={bar} total={bars.length} />
        </div>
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
              change({ ...song, bars: bars.filter((_, i) => i !== bar) }, Math.max(0, bar - 1))
            }
            disabled={bars.length === 1}
          >
            <Trash2 />
          </button>
          <button
            className="secondary right"
            disabled={!past.length}
            onClick={() => {
              const s = past.at(-1);
              write(s.song);
              edit(s.bar);
              history(past.slice(0, -1));
              tell('');
            }}
          >
            <Undo2 />
            {t('Späť', 'Undo')}
          </button>
          <button className="subtle" onClick={() => replace(blank)}>
            {t('Vyčistiť', 'Clear')}
          </button>
        </div>
        {short && (
          <div className="barPart">
            {[0, 8].map((i) => (
              <button
                key={i}
                className="secondary"
                aria-pressed={i === first}
                onClick={() => focus([cursor[0], i])}
              >
                {i ? '9 – 16' : '1 – 8'}
              </button>
            ))}
          </div>
        )}
        <div
          className="deckGrid"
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
              <div key={r} className={'deckRow track' + r} data-muted={mute}>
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
                      aria-label={notes[r] + ' · ' + (i + 1)}
                      aria-pressed={pattern[i] === '1'}
                      tabIndex={cursor[0] === r && cursor[1] === i ? 0 : -1}
                      data-cell={16 * r + i}
                      onClick={() => toggle(r, i)}
                      onKeyDown={(e) => move(e, r, i)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="deckPresets">
          <button className="secondary" onClick={() => change(initial, 0)}>
            {t('Pôvodný rytmus', 'Original beat')}
          </button>
          <button className="secondary" onClick={() => change(islandTheme, 0)}>
            {t('Ostrovy', 'Islands')} · 92 BPM
          </button>
          <span className="right">PCM · 44.1 kHz · 16 bit</span>
        </div>
      </div>
      <div className="studioFoot">
        <span role="status">{info}</span>
        <details>
          <summary>{t('Ovládanie a export', 'Controls and export')}</summary>
          <p id="beatInfo">
            {t(
              'Hraj kliknutím alebo prejdi šípkami na krok a stlač medzerník. Reproduktor stíši celý riadok. Swing posúva každý druhý krok, pri 50 % sú všetky rovnako dlhé.',
              'Click a step, or move with the arrows and press Space. The speaker mutes the whole track. Swing delays every second step. At 50% the steps are evenly spaced.',
            )}
          </p>
          <p>
            {t(
              'Pridaj najviac štyri takty. Prehrávanie aj export zahŕňajú všetky takty za sebou. WAV zachováva zvuk slučky, MIDI uloží tóny, bicie a časovanie. Farba zvuku MIDI závisí od prehrávača.',
              'Build up to four bars. Play and export use all bars in sequence. WAV preserves the loop sound. MIDI stores notes, drums and timing. The instrument sound depends on the MIDI player.',
            )}
          </p>
        </details>
      </div>
    </div>
  );
}

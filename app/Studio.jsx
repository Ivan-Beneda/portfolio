'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Undo2,
  Eraser,
  Pencil,
  Copy,
  Trash2,
  Play,
  Square,
  Save,
  FolderOpen,
  FlipHorizontal2,
} from 'lucide-react';
import { tone, activate, save, get, download } from './ui.jsx';
import { hood, palette, sprite } from './draw.js';
import { beat, rate, render, notes, wav, validPattern } from '../lib/music.ts';

const first = hood.map((s) => '0' + s.replaceAll('.', '0') + '00').join('');
const blank = '0'.repeat(256);
function paint(ctx, frame, scale = 1, x = 0) {
  ctx.clearRect(x, 0, 16 * scale, 16 * scale);
  sprite(ctx, frame.match(/.{16}/g), palette, x, 0, scale);
}
export function Pixels({ t }) {
  const [frames, change] = useState([first]),
    [index, pick] = useState(0),
    [color, ink] = useState(7);
  const [mirror, flip] = useState(false),
    [undo, history] = useState([]),
    [message, tell] = useState('');
  const [fps, speed] = useState(5);
  const drawing = useRef(false),
    c = useRef(),
    preview = useRef(),
    refs = useRef([]),
    live = useRef(frames);
  useEffect(() => {
    live.current = frames;
    paint(c.current.getContext('2d'), frames[index], 24);
    frames.forEach((f, i) => paint(refs.current[i].getContext('2d'), f, 3));
    let i = 0;
    const show = () => paint(preview.current.getContext('2d'), frames[i++ % frames.length], 8);
    show();
    const clock = setInterval(show, 1000 / fps);
    return () => clearInterval(clock);
  }, [frames, index, fps]);
  function stash() {
    history((v) => [...v.slice(-39), { frames: live.current, index }]);
    tell('');
  }
  function draw(e) {
    if (!drawing.current) return;
    const rect = c.current.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) * 16) / rect.width),
      y = Math.floor(((e.clientY - rect.top) * 16) / rect.height);
    if (x < 0 || y < 0 || x >= 16 || y >= 16) return;
    const arr = live.current[index].split('');
    arr[y * 16 + x] = color.toString(16);
    if (mirror) arr[y * 16 + 15 - x] = color.toString(16);
    live.current = live.current.map((f, i) => (i === index ? arr.join('') : f));
    change(live.current);
  }
  function restore() {
    stash();
    const loaded = get('pixels', null);
    if (
      !Array.isArray(loaded) ||
      !loaded.length ||
      loaded.length > 8 ||
      !loaded.every((f) => typeof f === 'string' && /^[a-f0-9]{256}$/.test(f))
    ) {
      tell(t('Žiadna uložená kresba.', 'No saved sprite.'));
      return;
    }
    change(loaded);
    pick(0);
    tell(t('Kresba načítaná.', 'Loaded.'));
  }
  function sheet() {
    const out = document.createElement('canvas');
    out.width = 16 * frames.length;
    out.height = 16;
    frames.forEach((f, i) => paint(out.getContext('2d'), f, 1, i * 16));
    out.toBlob((blob) => download(blob, 'sprite-' + frames.length + 'x16.png', 'image/png'));
  }
  return (
    <div className="machine studio">
      <div className="toolbar">
        <button
          className="secondary"
          disabled={!undo.length}
          onClick={() => {
            const s = undo.at(-1);
            change(s.frames);
            pick(s.index);
            history(undo.slice(0, -1));
            tell('');
          }}
        >
          <Undo2 />
          {t('Späť', 'Undo')}
        </button>
        <button
          className="secondary"
          onClick={() => {
            stash();
            change(frames.map((f, i) => (i === index ? blank : f)));
          }}
        >
          <Eraser />
          {t('Vyčistiť', 'Clear')}
        </button>
        <button className="secondary right" onClick={restore}>
          <FolderOpen />
          {t('Otvoriť', 'Load')}
        </button>
        <button
          className="secondary"
          onClick={() =>
            tell(
              save('pixels', frames)
                ? t('Uložené v prehliadači.', 'Saved in this browser.')
                : t('Úložisko nedostupné.', 'Storage unavailable.'),
            )
          }
        >
          <Save />
          {t('Uložiť', 'Save')}
        </button>
        <button className="primary" onClick={sheet}>
          <Download /> PNG
        </button>
      </div>
      <div className="twoPane">
        <div className="pixelBoard">
          <canvas
            width="384"
            height="384"
            ref={c}
            aria-label={t('Plátno 16 × 16', '16 by 16 canvas')}
            onPointerDown={(e) => {
              stash();
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              draw(e);
            }}
            onPointerMove={draw}
            onLostPointerCapture={() => (drawing.current = false)}
            onPointerUp={() => (drawing.current = false)}
          />
        </div>
        <div className="panel">
          <div className="row">
            <button className="secondary" aria-pressed={color !== 0} onClick={() => ink(7)}>
              <Pencil />
              {t('Ceruzka', 'Draw')}
            </button>
            <button className="secondary" aria-pressed={color === 0} onClick={() => ink(0)}>
              <Eraser />
              {t('Guma', 'Erase')}
            </button>
            <button
              className="square"
              title={t('Zrkadliť ťahy', 'Mirror strokes')}
              aria-label={t('Zrkadliť ťahy', 'Mirror strokes')}
              aria-pressed={mirror}
              onClick={() => flip(!mirror)}
            >
              <FlipHorizontal2 />
            </button>
          </div>
          <div className="palette">
            {palette.map((hex, i) => (
              <button
                key={i}
                style={{ backgroundColor: hex }}
                aria-label={i ? hex : t('Priehľadná', 'Transparent')}
                aria-pressed={color === i}
                onClick={() => ink(i)}
              />
            ))}
          </div>
          <div className="row">
            <canvas ref={preview} width="128" height="128" className="spritePreview" />
            <label>
              {fps} FPS
              <input
                type="range"
                min="1"
                max="15"
                value={fps}
                onChange={(e) => speed(+e.target.value)}
              />
            </label>
          </div>
          <div className="row frames">
            {frames.map((_, i) => (
              <button
                aria-pressed={i === index}
                key={i}
                onClick={() => pick(i)}
                aria-label={t('Snímka ', 'Frame ') + (i + 1)}
              >
                <canvas width="48" height="48" ref={(el) => (refs.current[i] = el)} />
              </button>
            ))}
          </div>
          <div className="row">
            <button
              className="secondary"
              disabled={frames.length === 8}
              onClick={() => {
                stash();
                change([...frames, frames[index]]);
                pick(frames.length);
              }}
            >
              <Copy />
              {t('Duplikovať', 'Duplicate')}
            </button>
            <button
              className="square"
              aria-label={t('Odstrániť snímku', 'Remove frame')}
              disabled={frames.length === 1}
              onClick={() => {
                stash();
                change(frames.filter((_, i) => i !== index));
                pick(Math.max(0, index - 1));
              }}
            >
              <Trash2 />
            </button>
          </div>
          <p>
            {t(
              'Nakresli najviac osem snímok. PNG ich uloží vedľa seba v pôvodnom rozlíšení 16 × 16 px.',
              'Draw up to eight frames. Export packs them side by side at the original 16 × 16 px.',
            )}
          </p>
          <div role="status">{message}</div>
        </div>
      </div>
    </div>
  );
}

export function Tune({ t }) {
  const [pattern, change] = useState(beat),
    [tempo, speed] = useState(110),
    [play, setPlay] = useState(false);
  const [step, mark] = useState(-1),
    [info, tell] = useState('');
  const node = useRef(),
    clock = useRef(),
    start = useRef(0);
  function stop() {
    if (node.current) {
      node.current.stop();
      node.current.disconnect();
      node.current = null;
    }
    cancelAnimationFrame(clock.current);
  }
  useEffect(() => {
    stop();
    if (!play) {
      mark(-1);
      return;
    }
    const audio = activate();
    if (!audio) {
      setPlay(false);
      tell(t('Zvuk nie je dostupný.', 'Audio unavailable.'));
      return;
    }
    const data = render(pattern, tempo),
      buf = audio.createBuffer(1, data.length, rate);
    buf.copyToChannel(data, 0);
    const src = audio.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(audio.destination);
    const offset = (audio.currentTime - start.current) % buf.duration;
    src.start(0, offset);
    node.current = src;
    function frame() {
      mark(Math.floor((((audio.currentTime - start.current) % buf.duration) * 16) / buf.duration));
      clock.current = requestAnimationFrame(frame);
    }
    frame();
    return stop;
  }, [play, tempo, pattern]);
  function toggle(r, i) {
    const row = pattern[r].split('');
    row[i] = row[i] === '0' ? '1' : '0';
    if (row[i] === '1' && !play) {
      activate();
      tone([523, 440, 392, 330, 294, 262, 1500, 100][r], 0.12);
    }
    change(pattern.map((s, k) => (k === r ? row.join('') : s)));
    tell('');
  }
  function load() {
    const saved = get('song', null);
    if (
      !saved ||
      !validPattern(saved.p) ||
      !Number.isInteger(saved.b) ||
      saved.b < 60 ||
      saved.b > 180
    ) {
      tell(t('Zatiaľ nemáš uloženú slučku.', 'No saved loop.'));
      return;
    }
    change(saved.p);
    speed(saved.b);
    tell(t('Načítané.', 'Loaded.'));
  }
  return (
    <div className="machine">
      <div className="toolbar">
        <button
          className="primary"
          onClick={() => {
            if (!play) {
              const a = activate();
              start.current = a?.currentTime || 0;
            }
            setPlay(!play);
          }}
        >
          {play ? (
            <>
              <Square />
              {t('Zastaviť', 'Stop')}
            </>
          ) : (
            <>
              <Play fill="currentColor" />
              {t('Prehrať', 'Play')}
            </>
          )}
        </button>
        <label className="row">
          {tempo} BPM
          <input
            aria-label="BPM"
            value={tempo}
            type="range"
            min="60"
            max="180"
            onChange={(e) => {
              speed(+e.target.value);
              tell('');
            }}
          />
        </label>
        <button className="secondary right" onClick={load}>
          <FolderOpen />
          {t('Otvoriť', 'Load')}
        </button>
        <button
          className="secondary"
          onClick={() =>
            tell(
              save('song', { p: pattern, b: tempo })
                ? t('Uložené v prehliadači.', 'Saved in this browser.')
                : t('Úložisko nedostupné.', 'Storage unavailable.'),
            )
          }
        >
          <Save />
          {t('Uložiť', 'Save')}
        </button>
        <button
          className="secondary"
          onClick={() => download(wav(render(pattern, tempo)), 'loop-' + tempo + '.wav', 'audio/wav')}
        >
          <Download /> WAV
        </button>
      </div>
      <div className="tracker">
        <div className="beat">
          <span />
          {Array.from({ length: 16 }, (_, i) => (
            <small key={i} className={i === step ? 'on' : ''}>
              {i + 1}
            </small>
          ))}
        </div>
        {pattern.map((row, r) => (
          <div className={'beat track' + r} key={r}>
            <span>{notes[r]}</span>
            {row.split('').map((b, i) => (
              <button
                className={i === step ? 'on' : ''}
                aria-label={notes[r] + ' · ' + (i + 1)}
                aria-pressed={b === '1'}
                key={i}
                onClick={() => toggle(r, i)}
              />
            ))}
          </div>
        ))}
        <div className="row">
          <button
            className="secondary"
            onClick={() => {
              change(beat);
              speed(110);
              tell('');
            }}
          >
            {t('Pôvodný rytmus', 'Original beat')}
          </button>
          <button
            className="subtle"
            onClick={() => {
              change(beat.map(() => '0'.repeat(16)));
              tell('');
            }}
          >
            {t('Vyčistiť', 'Clear')}
          </button>
          <span role="status">{info}</span>
        </div>
        <p>
          {t(
            'Ťuknutím zapínaj tóny a bicie. Export vytvorí jeden takt ako 16-bitový WAV so vzorkovacou frekvenciou 44,1 kHz.',
            'Tap to toggle notes and drums. Export saves one bar as a 16-bit, 44.1 kHz WAV file.',
          )}
        </p>
      </div>
    </div>
  );
}

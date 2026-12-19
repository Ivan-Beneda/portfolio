'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Undo2,
  Redo2,
  Eraser,
  Pencil,
  Copy,
  Trash2,
  Play,
  Square,
  Save,
  FolderOpen,
  FlipHorizontal2,
  FlipHorizontal,
  RotateCw,
  PaintBucket,
  Pipette,
  Layers2,
  Grid2X2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Upload,
  Film,
  VolumeX,
  Volume2,
} from 'lucide-react';
import { save, get, download, activate, route } from './ui.jsx';
import { hood, palette, sprite } from './draw.js';
import {
  empty,
  stroke,
  bucket,
  rotateRight,
  flipX,
  validFrames,
  quantize,
  animatedPNG,
} from '../lib/pixels.ts';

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
const first = hood.map((s) => '0' + s.replaceAll('.', '0') + '00').join('');
function paint(ctx, frame, scale = 1, x = 0) {
  ctx.clearRect(x, 0, 16 * scale, 16 * scale);
  sprite(ctx, frame.match(/.{16}/g), palette, x, 0, scale);
}
function blink() {
  const closed = [...first];
  for (const x of [8, 11]) closed[5 * 16 + x] = '1';
  const other = closed.join('');
  const tilt = '0'.repeat(16) + first.slice(0, 8 * 16) + first.slice(9 * 16);
  return [first, first, other, first, first, tilt, tilt, first];
}
async function fromPNG(file) {
  if (!file || file.size < 24 || file.size > 524288) throw Error();
  const head = new DataView(await file.slice(0, 24).arrayBuffer());
  const w = head.getUint32(16),
    h = head.getUint32(20);
  if (head.getUint32(0) !== 0x89504e47 || h !== 16 || w < 16 || w > 128 || w % 16 !== 0)
    throw Error();
  const scan = new DataView(await file.arrayBuffer());
  let pos = 8;
  while (pos + 12 <= scan.byteLength) {
    const kind = scan.getUint32(pos + 4);
    if (kind === 0x6163544c) throw Error('APNG');
    if (kind === 0x49444154) break;
    pos += scan.getUint32(pos) + 12;
  }
  const img = await createImageBitmap(file);
  try {
    if (img.width !== w || img.height !== h) throw Error();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    return Array.from({ length: w / 16 }, (_, i) =>
      quantize(ctx.getImageData(i * 16, 0, 16, 16).data, palette),
    );
  } finally {
    img.close();
  }
}

export function Pixels({ t, en }) {
  const [state, render] = useState({ frames: [first], index: 0 });
  const [undo, setUndo] = useState([]),
    [redo, setRedo] = useState([]);
  const [tool, choose] = useState('draw'),
    [color, ink] = useState(7),
    [mirror, flip] = useState(false),
    [grid, toggleGrid] = useState(true);
  const [onion, trace] = useState(false),
    [fps, speed] = useState(5),
    [anim, run] = useState(false);
  const [message, tell] = useState(''),
    [cursor, aim] = useState(119),
    [keyboard, keys] = useState(false);
  const { frames, index } = state;
  const c = useRef(),
    preview = useRef(),
    thumbs = useRef([]),
    live = useRef(state),
    drawing = useRef(null);
  const display = anim && frames.length > 1;
  const lastFrame = frames[(index + frames.length - 1) % frames.length];
  const current = frames[index],
    active = tool === 'erase' ? 0 : color;
  function commit(next, record = true) {
    const previous = live.current;
    if (next.index === previous.index && next.frames.join('') === previous.frames.join('')) return;
    if (record) {
      setUndo((h) => [...h.slice(-49), previous]);
      setRedo([]);
    }
    live.current = next;
    render(next);
    tell('');
  }
  function replace(value, record = true) {
    const s = live.current;
    const frames = s.frames.map((f, i) => (i === s.index ? value : f));
    commit({ frames, index: s.index }, record);
  }
  function history(back) {
    const arr = back ? undo : redo;
    if (!arr.length) return;
    const from = back ? setUndo : setRedo,
      to = back ? setRedo : setUndo;
    const now = live.current;
    to((prev) => [...prev, now]);
    from(arr.slice(0, -1));
    commit(arr.at(-1), false);
  }
  function select(index) {
    commit({ frames, index }, false);
  }
  function add(frame) {
    const copy = frames.slice();
    copy.splice(index + 1, 0, frame);
    commit({ frames: copy, index: index + 1 });
  }
  function reorder(by) {
    const copy = frames.slice(),
      next = index + by;
    [copy[index], copy[next]] = [copy[next], copy[index]];
    commit({ frames: copy, index: next });
  }
  function setPaint(value) {
    ink(value);
    if (!value) choose('erase');
    else if (tool === 'erase' || tool === 'pick') choose('draw');
  }
  function mode(next) {
    if (!color && next !== 'erase') ink(7);
    choose(next);
  }
  function apply(at, old = at, record = true) {
    const f = live.current.frames[live.current.index];
    if (tool === 'pick') {
      setPaint(parseInt(f[at], 16));
      return;
    }
    if (tool === 'fill') {
      const one = bucket(f, at, active),
        mirrorCell = (at & 240) + 15 - (at % 16);
      replace(mirror && f[mirrorCell] === f[at] ? bucket(one, mirrorCell, active) : one, record);
    } else replace(stroke(f, old, at, active, mirror), record);
  }
  function draw(e, start) {
    if (!e.isPrimary || (!start && drawing.current?.id !== e.pointerId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) * 16) / rect.width),
      y = Math.floor(((e.clientY - rect.top) * 16) / rect.height);
    if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
    const at = y * 16 + x;
    keys(false);
    aim(at);
    if (start) {
      if (e.button !== 0) return;
      if (tool === 'pick' || tool === 'fill') {
        apply(at);
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      drawing.current = { id: e.pointerId, at, recorded: false };
    }
    const d = drawing.current,
      previous = live.current;
    apply(at, d.at, !d.recorded);
    d.recorded = d.recorded || live.current !== previous;
    d.at = at;
  }
  function shortcut(e) {
    const key = e.key.toLowerCase(),
      dx = (key === 'arrowright') - (key === 'arrowleft'),
      dy = (key === 'arrowdown') - (key === 'arrowup');
    if ((e.ctrlKey || e.metaKey) && key === 'z') {
      e.preventDefault();
      history(!e.shiftKey);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (key === 'home' || key === 'end') {
      e.preventDefault();
      keys(true);
      aim(key === 'home' ? 0 : 255);
      return;
    }
    if (dx || dy) {
      e.preventDefault();
      keys(true);
      const at =
        Math.max(0, Math.min(15, (cursor % 16) + dx)) +
        16 * Math.max(0, Math.min(15, (cursor >> 4) + dy));
      aim(at);
      if (e.shiftKey) apply(at, cursor);
      return;
    }
    if (key === ' ' || key === 'enter') {
      e.preventDefault();
      apply(cursor);
      return;
    }
    const choice = { b: 'draw', e: 'erase', i: 'pick', g: 'fill' }[key];
    if (choice) mode(choice);
  }
  useEffect(() => {
    const ctx = c.current.getContext('2d');
    ctx.clearRect(0, 0, 384, 384);
    if (onion && frames.length > 1) {
      ctx.globalAlpha = 0.31;
      sprite(ctx, lastFrame.match(/.{16}/g), palette, 0, 0, 24);
      ctx.globalAlpha = 1;
    }
    sprite(ctx, current.match(/.{16}/g), palette, 0, 0, 24);
    frames.forEach((f, i) => paint(thumbs.current[i].getContext('2d'), f, 3));
  }, [frames, current, lastFrame, onion]);
  useEffect(() => {
    let i = index;
    function show() {
      paint(preview.current.getContext('2d'), frames[i++ % frames.length], 8);
    }
    show();
    if (!anim || frames.length < 2) return;
    const clock = setInterval(show, 1000 / fps);
    return () => clearInterval(clock);
  }, [anim, frames, index, fps]);
  function restore() {
    const data = get('pixels', null);
    if (!validFrames(data)) return tell(t('Žiadna uložená kresba.', 'No saved sprite.'));
    commit({ frames: data, index: 0 });
    tell(t('Kresba načítaná.', 'Loaded.'));
  }
  async function file(e) {
    const [f] = e.target.files;
    e.target.value = '';
    if (!f) return;
    try {
      const frames = await fromPNG(f);
      commit({ index: 0, frames });
      tell(t('Farby sú priradené k palete.', 'Colours mapped to the palette.'));
    } catch (e) {
      if (e.message === 'APNG')
        return tell(
          t(
            'Import vyžaduje vodorovný pás PNG. APNG slúži na prehrávanie.',
            'Import needs a horizontal PNG strip. APNG is for playback.',
          ),
        );
      tell(
        t(
          'Vyber pás PNG vysoký 16 px a široký 16 až 128 px po násobkoch 16.',
          'Choose a 16 px tall PNG strip, 16 to 128 px wide in steps of 16.',
        ),
      );
    }
  }
  function sheet() {
    const out = document.createElement('canvas');
    out.width = 16 * frames.length;
    out.height = 16;
    frames.forEach((f, i) => paint(out.getContext('2d'), f, 1, i * 16));
    out.toBlob((blob) =>
      blob
        ? download(blob, 'sprite-' + frames.length + 'x16.png', 'image/png')
        : tell(t('Export zlyhal.', 'Export failed.')),
    );
  }
  const brushes = [
    ['draw', Pencil, t('Ceruzka', 'Draw'), 'B'],
    ['erase', Eraser, t('Guma', 'Erase'), 'E'],
    ['fill', PaintBucket, t('Výplň', 'Fill'), 'G'],
    ['pick', Pipette, t('Kvapkadlo', 'Eyedropper'), 'I'],
  ];
  return (
    <div className="machine studio forge">
      <div className="toolbar">
        <button className="secondary" disabled={!undo.length} onClick={() => history(true)}>
          <Undo2 />
          {t('Späť', 'Undo')}
        </button>
        <button
          className="square"
          disabled={!redo.length}
          onClick={() => history(false)}
          aria-label={t('Znova', 'Redo')}
          title={t('Znova', 'Redo')}
        >
          <Redo2 />
        </button>
        <button className="secondary" disabled={current === empty} onClick={() => replace(empty)}>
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
              save('pixels', frames) ? (
                <>
                  {t(
                    'Snímky sú uložené. V hre zapni vlastnú postavu.',
                    'Saved. Switch on your custom character in the game.',
                  )}{' '}
                  <a href={route('ember', en)}>Ember Run ↗</a>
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
        <label className="secondary">
          <Upload />
          {t('Import', 'Import')}
          <input
            type="file"
            className="sr"
            onChange={file}
            accept=".png,image/png"
            aria-label={t('Import pásu PNG', 'Import PNG strip')}
          />
        </label>
        <button className="primary" onClick={sheet}>
          <Download /> PNG
        </button>
        <button
          className="secondary"
          disabled={frames.length < 2}
          onClick={async () => {
            try {
              download(
                await animatedPNG(frames, palette, fps),
                'animation-' + fps + 'fps.png',
                'image/apng',
              );
            } catch {
              tell(
                t(
                  'Animovaný PNG nie je v tomto prehliadači dostupný.',
                  'Animated PNG is unavailable in this browser.',
                ),
              );
            }
          }}
        >
          <Film /> APNG
        </button>
      </div>
      <div className="forgeMain">
        <div className="brushStrip">
          {brushes.map(([key, Icon, label, hot]) => (
            <button
              type="button"
              className="square"
              key={key}
              aria-keyshortcuts={hot}
              aria-label={label}
              title={label + ' (' + hot + ')'}
              aria-pressed={tool === key}
              onClick={() => mode(key)}
            >
              <Icon />
            </button>
          ))}
          {[
            [FlipHorizontal2, t('Zrkadliť ťahy', 'Mirror strokes'), mirror, () => flip(!mirror)],
            [Grid2X2, t('Mriežka', 'Grid'), grid, () => toggleGrid(!grid)],
            [Layers2, t('Predošlá snímka', 'Onion skin'), onion, () => trace(!onion)],
          ].map(([Icon, label, flag, fn]) => (
            <button
              key={label}
              type="button"
              className="square"
              title={label}
              aria-label={label}
              aria-pressed={flag}
              onClick={fn}
            >
              <Icon />
            </button>
          ))}
        </div>
        <div className="sheetSpace">
          <div className="sheetAxis">
            <span>
              {brushes.find((b) => b[0] === tool)[2]}
              {mirror ? ' + ↔' : ''}
            </span>
            <b>16 × 16 px</b>
          </div>
          <div className="pixelBoard" data-grid={grid}>
            <canvas
              width="384"
              height="384"
              ref={c}
              tabIndex={0}
              role="application"
              aria-label={t('Plátno 16 × 16', '16 by 16 canvas')}
              aria-describedby="canvasHelp"
              onFocus={() => keys(true)}
              onBlur={() => keys(false)}
              onKeyDown={shortcut}
              onPointerDown={(e) => draw(e, true)}
              onPointerMove={(e) => draw(e, false)}
              onPointerUp={(e) => {
                draw(e, false);
                drawing.current = null;
              }}
              onLostPointerCapture={() => (drawing.current = null)}
              onPointerCancel={() => (drawing.current = null)}
            />
            {keyboard && (
              <i
                className="cursorCell"
                style={{ left: (cursor % 16) * 6.25 + '%', top: (cursor >> 4) * 6.25 + '%' }}
              />
            )}
          </div>
          <div className="sheetAxis">
            <span>
              {t('Snímka', 'Frame')} {index + 1}/{frames.length}
            </span>
            <span aria-live={keyboard ? 'polite' : 'off'}>
              X {(cursor % 16) + 1} · Y {(cursor >> 4) + 1} ·{' '}
              {current[cursor] === '0' ? '—' : palette[parseInt(current[cursor], 16)]}
            </span>
          </div>
        </div>
        <div className="colorDesk">
          <div className="sheetAxis">
            <b>{t('Paleta', 'Palette')}</b>
            <span>{active ? palette[active] : t('Priehľadná', 'Transparent')}</span>
          </div>
          <div className="palette">
            {palette.map((hex, i) => (
              <button
                key={i}
                style={{ backgroundColor: hex }}
                aria-label={i ? hex : t('Priehľadná', 'Transparent')}
                aria-pressed={active === i}
                onClick={() => setPaint(i)}
              />
            ))}
          </div>
          <div className="row">
            <button className="secondary" onClick={() => replace(rotateRight(current))}>
              <RotateCw />
              90°
            </button>
            <button className="secondary" onClick={() => replace(flipX(current))}>
              <FlipHorizontal />
              {t('Preklopiť', 'Flip')}
            </button>
          </div>
          <div className="spritePlay">
            <canvas
              ref={preview}
              width="128"
              height="128"
              className="spritePreview"
              aria-label={t('Náhľad animácie', 'Animation preview')}
            />
            <div>
              <label>
                {fps} FPS
                <input
                  type="range"
                  min="1"
                  max="24"
                  value={fps}
                  aria-label="FPS"
                  onChange={(e) => speed(+e.target.value)}
                />
              </label>
              <button
                className="secondary"
                disabled={frames.length <= 1}
                onClick={() => run(!anim)}
              >
                {display ? <Square /> : <Play />}
                {display ? t('Pauza', 'Pause') : t('Prehrať', 'Play')}
              </button>
            </div>
          </div>
          <button
            className="subtle"
            onClick={() => {
              commit({ frames: blink(), index: 0 });
              run(true);
              speed(6);
            }}
          >
            {t('Vyskúšať ukážku pohybu', 'Try a sample animation')}
          </button>
        </div>
      </div>
      <div className="sheetTimeline">
        <div className="frames">
          {frames.map((_, i) => (
            <button
              key={i}
              aria-pressed={i === index}
              onClick={() => select(i)}
              aria-label={t('Snímka ', 'Frame ') + (i + 1)}
            >
              <canvas
                width="48"
                height="48"
                ref={(el) => {
                  thumbs.current[i] = el;
                }}
              />
              <span>{i + 1}</span>
            </button>
          ))}
        </div>
        <div className="row">
          <button
            className="square"
            disabled={frames.length === 8}
            onClick={() => add(empty)}
            title={t('Prázdna snímka', 'Blank frame')}
            aria-label={t('Prázdna snímka', 'Blank frame')}
          >
            <Plus />
          </button>
          <button className="secondary" disabled={frames.length === 8} onClick={() => add(current)}>
            <Copy />
            {t('Duplikovať', 'Duplicate')}
          </button>
          <button
            className="square"
            disabled={!index}
            aria-label={t('Presunúť doľava', 'Move left')}
            onClick={() => reorder(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            className="square"
            disabled={index === frames.length - 1}
            aria-label={t('Presunúť doprava', 'Move right')}
            onClick={() => reorder(1)}
          >
            <ChevronRight />
          </button>
          <button
            className="square"
            disabled={frames.length === 1}
            aria-label={t('Odstrániť snímku', 'Remove frame')}
            onClick={() =>
              commit({
                frames: frames.filter((_, i) => i !== index),
                index: Math.max(0, index - 1),
              })
            }
          >
            <Trash2 />
          </button>
        </div>
      </div>
      <div className="studioFoot">
        <span role="status">{message}</span>
        <details>
          <summary>{t('Klávesy, import a export', 'Shortcuts, import and export')}</summary>
          <p id="canvasHelp">
            {t(
              'Na plátne sa pohybuj šípkami, Home a End ťa presunú do rohov. Medzerník kreslí, Shift so šípkou ťahá čiaru. B je ceruzka, E guma, G výplň a I kvapkadlo. Ctrl+Z vráti zmenu. Ctrl+Shift+Z ju obnoví.',
              'Use arrows on the canvas. Home and End take you to opposite corners. Space paints and Shift with arrows draws a line. B selects pencil, E eraser, G fill, I eyedropper. Ctrl+Z undoes and Ctrl+Shift+Z redoes.',
            )}
          </p>
          <p>
            {t(
              'Import aj PNG používajú pás s jednou až ôsmimi snímkami 16 × 16 px. Pri importe sa farby prevedú na najbližší odtieň v palete. APNG uloží animáciu s vybranou rýchlosťou. Priesvitná predošlá snímka a mriežka slúžia len na kreslenie.',
              'Import and PNG use strips of one to eight 16 × 16 px frames. Import matches each colour to the closest palette entry. APNG exports the animation at the selected speed. Neither grid nor onion skin is exported.',
            )}
          </p>
        </details>
      </div>
    </div>
  );
}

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

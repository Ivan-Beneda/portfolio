'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Undo2,
  Redo2,
  Eraser,
  Pencil,
  Copy,
  Trash2,
  Play,
  Pause,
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
  Circle,
  Square,
  Slash,
  BoxSelect,
  ClipboardPaste,
  X,
  Minus,
  Clapperboard,
  Check,
  Move,
  ArrowUpRight,
  Eye,
} from 'lucide-react';
import { save, get, download, route } from './ui.jsx';
import { palette, sprite, drawRunner } from './draw.js';
import { runner } from '../lib/arcade.ts';
import { ember, reels } from './cels.js';
import {
  empty,
  stroke,
  bucket,
  validFrames,
  quantize,
  animatedPNG,
  previewFrame,
  spriteFrames,
  readAnimation,
} from '../lib/pixels.ts';
import { figure, bounds, inRect, excerpt, translate, transform, stamp } from '../lib/cel.ts';

const untimed = (frames) => ({ frames, index: 0, holds: frames.map(() => 1), fps: 6 });
const shapes = ['line', 'box', 'oval'];
const shortcuts = {
  b: 'draw',
  e: 'erase',
  g: 'fill',
  i: 'pick',
  l: 'line',
  r: 'box',
  o: 'oval',
  m: 'select',
};
const prevTint = palette.map(() => '#eb3b13');
const nextTint = palette.map(() => '#007897');
const two = (n) => String(n).padStart(2, '0');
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
    if (kind === 0x6163544c) return readAnimation(new Uint8Array(scan.buffer), palette);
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
    const frames = Array.from({ length: w / 16 }, (_, i) =>
      quantize(ctx.getImageData(i * 16, 0, 16, 16).data, palette),
    );
    return untimed(frames);
  } finally {
    img.close();
  }
}

function paint(ctx, frame, scale, x = 0, colors = palette) {
  sprite(ctx, frame.match(/.{16}/g), colors, x, 0, scale);
}

function Thumbnail({ frame, scale = 3 }) {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current.getContext('2d');
    c.clearRect(0, 0, scale * 16, scale * 16);
    paint(c, frame, scale);
  }, [frame, scale]);
  return <canvas aria-hidden="true" ref={ref} width={16 * scale} height={16 * scale} />;
}

function FrameMonitor({ frames, index, fps, holds, playing, scene, t }) {
  const ref = useRef(),
    counter = useRef();
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const start = performance.now();
    let request = 0,
      last = -1,
      previous = 0;
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 480;
    const game = c.getContext('2d');
    const state = runner();
    // Ember Run advances by one pose every eight simulation ticks at 60 Hz.
    // Isolate the render call from inputs, network requests and player records.
    const show = (now) => {
      const seconds = playing ? Math.max(0, now - start) / 1000 : 0;
      const i = playing ? previewFrame(holds, fps, seconds, index) : index;
      if (scene && !document.hidden && (last < 0 || now - previous >= 1000 / 30)) {
        state.tick = Math.floor(seconds * 60);
        state.scroll = state.tick * 2.35;
        state.path = {
          hazards: [],
          gems: [],
          ticks: [],
          marks: [232, 1500, 3100, 5000],
          end: 1e9,
          night: 0.11,
        };
        drawRunner(game, state, { model: frames.slice(index).concat(frames.slice(0, index)) });
        ctx.drawImage(c, 0, 260, 288, 160, 0, 0, 288, 160);
        previous = now;
      } else if (!scene && i !== last) {
        ctx.clearRect(0, 0, 288, 160);
        ctx.save();
        ctx.translate(80, 16);
        paint(ctx, frames[i], 8);
        ctx.restore();
      }
      const next = scene ? (index + Math.floor(seconds * 7.5)) % frames.length : i;
      if (next !== last) counter.current.textContent = two(next + 1);
      last = next;
      if (playing) request = requestAnimationFrame(show);
    };
    show(start);
    return () => cancelAnimationFrame(request);
  }, [frames, index, fps, holds, playing, scene]);
  return (
    <div className="pfMonitor" data-scene={scene}>
      <canvas
        width="288"
        height="160"
        ref={ref}
        aria-label={
          scene
            ? t('Náhľad v hre Ember Run', 'Ember Run preview')
            : t('Náhľad animácie', 'Animation preview')
        }
      />
      <span aria-hidden="true">
        <em ref={counter}>{two(index + 1)}</em> / {two(frames.length)}
      </span>
    </div>
  );
}

function IconKey({ text, children, ...rest }) {
  return (
    <button
      type="button"
      aria-label={text}
      title={text + (rest['aria-keyshortcuts'] ? ' (' + rest['aria-keyshortcuts'] + ')' : '')}
      {...rest}
    >
      {children}
    </button>
  );
}
function navigate(e) {
  const all = [...e.currentTarget.querySelectorAll('button:not(:disabled)')];
  const i = all.indexOf(e.target);
  if (i === -1) return;
  const dir = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
  const next =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? all.length - 1
        : dir
          ? (all.length + i + dir) % all.length
          : null;
  if (next !== null) {
    e.preventDefault();
    all[next].focus();
  }
}
function ToolSet({ label, children, className, onChoose }) {
  const [active, mark] = useState(0);
  return (
    <div role="toolbar" aria-label={label} className={className} onKeyDown={navigate}>
      {children.map((node, i) => (
        <IconKey
          key={node.key}
          {...node.props}
          onFocus={() => mark(i)}
          tabIndex={active === i ? 0 : -1}
          onClick={() => {
            mark(i);
            onChoose(i);
          }}
        />
      ))}
    </div>
  );
}
export function Pixels({ t, en }) {
  const [state, render] = useState(() => untimed([ember]));
  const [undo, setUndo] = useState([]),
    [redo, setRedo] = useState([]);
  const [tool, choose] = useState('draw'),
    [color, ink] = useState(7);
  const [mirror, reflect] = useState(false),
    [grid, toggleGrid] = useState(true);
  const [onion, trace] = useState(false),
    [following, ghost] = useState(false);
  const [anim, run] = useState(false),
    [scene, stage] = useState(false);
  const [cursor, aim] = useState(119),
    [keyboard, keys] = useState(false);
  const [message, tell] = useState(''),
    [box, outline] = useState(null),
    [clip, copy] = useState(null);
  const [draft, preview] = useState(null),
    [keyA, anchor] = useState(null);
  const canvas = useRef(),
    drag = useRef(null),
    live = useRef(state),
    request = useRef(0);
  const { frames, index, holds, fps } = state;
  const current = frames[index],
    active = tool === 'erase' ? 0 : color;
  const shape = shapes.includes(tool);
  const keyShape =
    keyA !== null && shape ? figure(current, tool, keyA, cursor, active, mirror) : null;
  const view = draft?.frame ?? keyShape ?? current;
  const select = tool === 'select';
  const region = draft?.box ?? (keyA !== null && select ? bounds(keyA, cursor) : box);
  const total = holds.reduce((a, b) => a + b, 0) / fps;
  const brushes = [
    ['draw', Pencil, t('Ceruzka', 'Draw'), 'B'],
    ['erase', Eraser, t('Guma', 'Erase'), 'E'],
    ['fill', PaintBucket, t('Výplň', 'Fill'), 'G'],
    ['pick', Pipette, t('Kvapkadlo', 'Eyedropper'), 'I'],
    ['line', Slash, t('Čiara', 'Line'), 'L'],
    ['box', Square, t('Obdĺžnik', 'Rectangle'), 'R'],
    ['oval', Circle, t('Elipsa', 'Ellipse'), 'O'],
    ['select', BoxSelect, t('Výber', 'Select'), 'M'],
  ];
  const label = brushes.find((b) => b[0] === tool)[2];
  function cancel() {
    drag.current = null;
    preview(null);
    anchor(null);
  }
  function commit(next, record = true, after = null) {
    cancel();
    outline(after);
    const old = live.current;
    if (
      old.fps === next.fps &&
      old.index === next.index &&
      old.frames.join('') === next.frames.join('') &&
      old.holds.join() === next.holds.join()
    )
      return;
    request.current++;
    if (record) {
      setUndo((h) => [...h.slice(-49), old]);
      setRedo([]);
    }
    live.current = next;
    render(next);
    tell('');
  }
  function replace(value, after = null) {
    const old = live.current;
    commit(
      { ...old, frames: old.frames.map((f, i) => (i === old.index ? value : f)) },
      true,
      after,
    );
  }
  function history(back) {
    const stack = back ? undo : redo;
    if (!stack.length) return;
    const previous = live.current;
    (back ? setRedo : setUndo)((h) => [...h, previous]);
    (back ? setUndo : setRedo)(stack.slice(0, -1));
    commit(stack.at(-1), false);
  }
  function mode(next) {
    cancel();
    if (next !== 'select') outline(null);
    choose(next);
  }
  function setPaint(value) {
    if (!value) mode('erase');
    else {
      ink(value);
      if (['erase', 'pick', 'select'].includes(tool)) mode('draw');
    }
  }
  function jump(i) {
    if (i >= 0 && i < frames.length) commit({ ...state, index: i }, false);
  }
  function add(duplicate) {
    if (frames.length >= 8) return;
    const data = frames.slice(),
      lengths = holds.slice();
    data.splice(index + 1, 0, duplicate ? current : empty);
    lengths.splice(index + 1, 0, duplicate ? holds[index] : 1);
    commit({ ...state, index: index + 1, frames: data, holds: lengths });
  }
  function reorder(by) {
    const i = index + by;
    if (i < 0 || i >= frames.length) return;
    const swap = (a) => {
      const b = a.slice();
      [b[i], b[index]] = [b[index], b[i]];
      return b;
    };
    commit({ ...state, index: i, frames: swap(frames), holds: swap(holds) });
  }
  function hold(by) {
    const value = holds[index] + by;
    if (value >= 1 && value <= 8)
      commit({ ...state, holds: holds.map((n, i) => (i === index ? value : n)) }, true, box);
  }
  function apply(at, old = at) {
    const f = live.current.frames[live.current.index];
    if (tool === 'pick') return setPaint(parseInt(f[at], 16));
    if (tool === 'fill') {
      const one = bucket(f, at, active),
        other = (at & 240) + 15 - (at % 16);
      replace(mirror && f[other] === f[at] ? bucket(one, other, active) : one);
    } else if (shape || select) {
      if (keyA === null) {
        anchor(at);
        outline(null);
      } else if (select) {
        outline(bounds(keyA, at));
        anchor(null);
      } else replace(figure(f, tool, keyA, at, active, mirror));
    } else replace(stroke(f, old, at, active, mirror));
  }
  function changeRegion({ frame, box }) {
    replace(frame, select ? box : null);
  }
  function turn(clockwise) {
    changeRegion(transform(current, box || bounds(0, 255), clockwise));
  }
  function duplicateSelection() {
    if (!box) return;
    copy(excerpt(current, box));
    tell(
      t(
        'Výber skopírovaný. Vlož ho do ľubovoľnej snímky.',
        'Selection copied. Paste it into any frame.',
      ),
    );
  }
  function paste() {
    if (!clip) return;
    mode('select');
    const { frame, box: b } = stamp(current, clip, cursor % 16, cursor >> 4);
    replace(frame, b);
  }
  function draw(e, step) {
    if (!e.isPrimary || (step !== 'start' && drag.current?.id !== e.pointerId)) return;
    const node = e.currentTarget,
      rect = node.getBoundingClientRect();
    const cell = (n) => Math.min(15, Math.max(0, Math.floor(n * 16)));
    const x = cell((e.clientX - rect.left) / rect.width),
      y = cell((e.clientY - rect.top) / rect.height);
    const at = x + 16 * y;
    if (step === 'start') {
      if (e.button !== 0) return;
      anchor(null);
      if (tool === 'pick' || tool === 'fill') {
        aim(at);
        keys(false);
        apply(at);
        return;
      }
      node.setPointerCapture(e.pointerId);
      drag.current = {
        id: e.pointerId,
        from: at,
        last: at,
        frame: current,
        box: select && box && inRect(at, box) ? box : null,
        duplicate: e.altKey,
      };
    }
    aim(at);
    keys(false);
    const d = drag.current;
    if (select && !d.box) {
      const sel = bounds(d.from, at);
      if (step === 'end') {
        cancel();
        outline(sel);
      } else preview({ box: sel });
      return;
    }
    const next = select
      ? translate(current, d.box, x - (d.from % 16), y - (d.from >> 4), d.duplicate)
      : {
          frame: shape
            ? figure(current, tool, d.from, at, active, mirror)
            : stroke(d.frame, d.last, at, active, mirror),
        };
    if (step === 'end') {
      changeRegion(next);
      return;
    }
    d.frame = next.frame;
    d.last = at;
    preview(next);
  }
  function shortcut(e) {
    const k = e.key.toLowerCase(),
      ctrl = e.ctrlKey || e.metaKey;
    if (k === 'escape') {
      if (drag.current || keyA !== null) {
        cancel();
        e.stopPropagation();
      } else if (box) {
        outline(null);
        e.stopPropagation();
      }
      return;
    }
    if (e.altKey || drag.current) return;
    if (ctrl) {
      if (k === 'z' || k === 'y') {
        e.preventDefault();
        history(k === 'z' && !e.shiftKey);
      }
      if (k === 'c' && box) {
        e.preventDefault();
        duplicateSelection();
      }
      if (k === 'v' && clip) {
        e.preventDefault();
        paste();
      }
      if (k === 'a') {
        e.preventDefault();
        mode('select');
        outline(bounds(0, 255));
      }
      return;
    }
    const dx = (k === 'arrowright') - (k === 'arrowleft'),
      dy = (k === 'arrowdown') - (k === 'arrowup');
    if (dx || dy || k === 'home' || k === 'end') {
      e.preventDefault();
      keys(true);
      const at =
        k === 'home'
          ? 0
          : k === 'end'
            ? 255
            : Math.max(0, Math.min(15, (cursor % 16) + dx)) +
              16 * Math.max(0, Math.min(15, (cursor >> 4) + dy));
      if (e.shiftKey && box && (dx || dy)) changeRegion(translate(current, box, dx, dy));
      else if (e.shiftKey && !select && !shape && ['draw', 'erase'].includes(tool))
        apply(at, cursor);
      aim(at);
    } else if (k === ' ' || k === 'enter') {
      e.preventDefault();
      keys(true);
      apply(cursor);
    } else if (shortcuts[k]) {
      e.preventDefault();
      mode(shortcuts[k]);
    } else if (k === '[' || k === ']') {
      e.preventDefault();
      jump(index + (k === '[' ? -1 : 1));
    }
  }
  useEffect(() => {
    const node = canvas.current;
    // Pointer events handle the drawing. Suppress the competing native tap
    // recogniser here only. Edge can otherwise swallow the first toolbar
    // click immediately after a quick swipe. Keep page gestures elsewhere.
    function drawTouch(e) {
      if (e.cancelable && e.touches.length === 1) e.preventDefault();
    }
    node.addEventListener('touchstart', drawTouch, { passive: false });
    return () => node.removeEventListener('touchstart', drawTouch);
  }, []);
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    ctx.clearRect(0, 0, 384, 384);
    if (frames.length > 1) {
      ctx.globalAlpha = 0.38;
      if (onion) paint(ctx, frames[(index + frames.length - 1) % frames.length], 24, 0, prevTint);
      if (following) paint(ctx, frames[(index + 1) % frames.length], 24, 0, nextTint);
      ctx.globalAlpha = 1;
    }
    paint(ctx, view, 24);
  }, [frames, index, view, onion, following]);

  function storeFrames() {
    if (!save('pixels', frames)) {
      tell(t('Úložisko nedostupné.', 'Storage unavailable.'));
      return;
    }
    if (frames.every((f) => f === empty)) {
      tell(
        t(
          'Prázdne snímky sú uložené. V hre sa zobrazí pôvodná postava.',
          'Saved blank frames. The original character will appear in the game.',
        ),
      );
      return;
    }
    tell(
      <>
        {t(
          'V hre zapni vlastnú postavu. Časovanie si ulož cez APNG.',
          'Enable the custom character in game. Save timing with APNG.',
        )}{' '}
        <a href={route('ember', en)}>
          Ember Run <ArrowUpRight />
        </a>
      </>,
    );
  }
  function loadFrames() {
    const raw = get('pixels', null);
    if (!validFrames(raw)) return tell(t('Žiadna uložená kresba.', 'No saved sprite.'));
    commit(untimed(raw));
    run(false);
    tell(t('Načítané snímky pre Ember Run.', 'Loaded your Ember Run frames.'));
  }
  function strip() {
    const sheet = document.createElement('canvas');
    sheet.width = 16 * frames.length;
    sheet.height = 16;
    const c = sheet.getContext('2d');
    frames.forEach((f, i) => paint(c, f, 1, i * 16));
    sheet.toBlob((blob) =>
      blob
        ? download(blob, 'sprite-' + frames.length + 'x16.png', 'image/png')
        : tell(t('Export zlyhal.', 'Export failed.')),
    );
  }
  async function exportAnimation() {
    try {
      download(
        await animatedPNG(frames, palette, fps, holds),
        'animation-' + fps + 'fps.png',
        'image/apng',
      );
    } catch {
      tell(t('Tento prehliadač nedokázal zapísať APNG.', 'This browser could not write an APNG.'));
    }
  }
  async function importFile(e) {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    const id = ++request.current;
    try {
      const data = await fromPNG(file);
      if (id !== request.current) return;
      const timed = data.index === undefined;
      commit({ ...data, index: 0 });
      run(false);
      stage(false);
      tell(
        timed
          ? t('APNG načítaný vrátane časovania.', 'APNG loaded with its timing.')
          : t('Farby sú priradené k palete.', 'Colours mapped to the palette.'),
      );
    } catch (error) {
      if (id !== request.current) return;
      tell(
        error.message === 'APNG'
          ? t(
              'Skontroluj APNG. Otvoriť možno súbory exportované z Pixel Forge.',
              'Check your APNG. Use a file exported by Pixel Forge.',
            )
          : t(
              'Vyber pás PNG vysoký 16 px a široký 16 až 128 px po násobkoch 16.',
              'Choose a 16 px tall PNG strip, 16 to 128 px wide in steps of 16.',
            ),
      );
    }
  }
  const timing = t('Dĺžka snímky', 'Frame length');
  return (
    <div className="machine studio forge">
      <div className="pfHead">
        <div className="pfBrand">
          <i aria-hidden="true">
            <Clapperboard />
          </i>
          <div>
            <strong>Pixel Forge</strong>
            <small>16 × 16</small>
          </div>
        </div>
        <div className="pfCommands">
          <IconKey text={t('Späť', 'Undo')} disabled={!undo.length} onClick={() => history(true)}>
            <Undo2 />
          </IconKey>
          <IconKey text={t('Znova', 'Redo')} disabled={!redo.length} onClick={() => history(false)}>
            <Redo2 />
          </IconKey>
          <button disabled={current === empty} onClick={() => replace(empty)}>
            <Eraser />
            {t('Vyčistiť', 'Clear')}
          </button>
        </div>
        <div className="pfFiles">
          <button onClick={loadFrames}>
            <FolderOpen />
            {t('Otvoriť', 'Load')}
          </button>
          <button className="pfSave" onClick={storeFrames}>
            <Save />
            {t('Uložiť', 'Save')}
          </button>
          <label>
            <Upload />
            {t('Import', 'Import')}
            <input
              type="file"
              className="sr"
              onChange={importFile}
              accept=".png,.apng,image/png,image/apng"
              aria-label={t('Import PNG alebo APNG', 'Import PNG or APNG')}
            />
          </label>
        </div>
      </div>
      <div className="pfArea">
        <div className="pfTools">
          <div className="pfTitle">
            <b>{t('Nástroje', 'Tools')}</b>
            <em>{label}</em>
          </div>
          <ToolSet
            className="pfRack"
            label={t('Nástroje na kreslenie', 'Drawing tools')}
            onChoose={(i) => mode(brushes[i][0])}
          >
            {brushes.map(([key, Icon, name, hot]) => (
              <IconKey key={key} text={name} aria-keyshortcuts={hot} aria-pressed={tool === key}>
                <Icon />
                <kbd>{hot}</kbd>
              </IconKey>
            ))}
          </ToolSet>
        </div>
        <div className="pfInk">
          <div className="pfTitle">
            <b>{t('Paleta', 'Palette')}</b>
            <em>{active ? palette[active] : t('Priehľadná', 'Transparent')}</em>
          </div>
          <ToolSet label={t('Paleta', 'Palette')} className="pfChips" onChoose={setPaint}>
            {palette.map((hex, i) => (
              <IconKey
                key={hex}
                style={{ backgroundColor: hex }}
                text={i ? hex : t('Priehľadná', 'Transparent')}
                aria-pressed={active === i}
              >
                {active === i && <Check />}
              </IconKey>
            ))}
          </ToolSet>
        </div>
        <div className="pfToolsFoot">
          <div className="pfTitle">
            <b>{t('Úpravy', 'Transform')}</b>
            <em>{box ? box.w + ' × ' + box.h : '16 × 16'}</em>
          </div>
          <div className="pfActions">
            <button onClick={() => turn(true)} aria-label={t('Otočiť o 90°', 'Rotate 90°')}>
              <RotateCw />
              90°
            </button>
            <button onClick={() => turn(false)}>
              <FlipHorizontal />
              {t('Preklopiť', 'Flip')}
            </button>
            <button
              disabled={!box}
              onClick={duplicateSelection}
              aria-label={t('Kópia výberu', 'Copy selection')}
            >
              <Copy />
              {t('Kópia', 'Copy')}
            </button>
            <button
              disabled={!clip}
              onClick={paste}
              aria-label={t('Vložiť výber', 'Paste selection')}
            >
              <ClipboardPaste />
              {t('Vložiť', 'Paste')}
            </button>
          </div>
        </div>
        <div className="pfLightbox">
          <div className="pfOptions">
            {[
              [
                FlipHorizontal2,
                t('Zrkadliť ťahy', 'Mirror strokes'),
                mirror,
                () => reflect(!mirror),
                t('Zrkadliť', 'Mirror'),
              ],
              [Grid2X2, t('Mriežka', 'Grid'), grid, () => toggleGrid(!grid), t('Mriežka', 'Grid')],
              [
                Layers2,
                t('Predošlá snímka', 'Previous onion skin'),
                onion,
                () => trace(!onion),
                t('Predošlá', 'Previous'),
              ],
              [
                Layers2,
                t('Ďalšia snímka', 'Next onion skin'),
                following,
                () => ghost(!following),
                t('Ďalšia', 'Next'),
              ],
            ].map(([Icon, name, flag, fn, short], i) => (
              <IconKey
                key={name}
                text={name}
                disabled={i > 1 && frames.length < 2}
                onClick={fn}
                aria-pressed={flag}
              >
                <Icon />
                <span>{short}</span>
              </IconKey>
            ))}
          </div>
          <div className="pfMat">
            <div className="pixelBoard" data-grid={grid} data-tool={tool}>
              <canvas
                width="384"
                height="384"
                ref={canvas}
                tabIndex={0}
                role="application"
                aria-label={t('Plátno 16 × 16', '16 by 16 canvas')}
                aria-describedby="canvasHelp"
                onFocus={() => keys(true)}
                onBlur={() => {
                  keys(false);
                  if (keyA !== null) anchor(null);
                }}
                onKeyDown={shortcut}
                onPointerDown={(e) => draw(e, 'start')}
                onPointerMove={(e) => draw(e, 'move')}
                onPointerUp={(e) => draw(e, 'end')}
                onLostPointerCapture={(e) => {
                  if (drag.current?.id === e.pointerId) cancel();
                }}
                onPointerCancel={(e) => {
                  if (drag.current?.id === e.pointerId) cancel();
                }}
              />
              {mirror && !select && <i aria-hidden="true" className="pfAxis" />}
              {region && (
                <i
                  aria-hidden="true"
                  className="pfRect"
                  style={{
                    left: region.x * 6.25 + '%',
                    top: region.y * 6.25 + '%',
                    width: region.w * 6.25 + '%',
                    height: region.h * 6.25 + '%',
                  }}
                />
              )}
              {keyboard && (
                <i
                  aria-hidden="true"
                  className="pfCursor"
                  style={{ left: (cursor % 16) * 6.25 + '%', top: (cursor >> 4) * 6.25 + '%' }}
                />
              )}
            </div>
          </div>
          <div className="pfReadout">
            <span>
              {region ? (
                <>
                  <Move />
                  {region.w} × {region.h} px
                </>
              ) : (
                <>
                  {label} {mirror ? ' ↔' : ''}
                </>
              )}
            </span>
            {box ? (
              <IconKey
                text={t('Zrušiť výber', 'Deselect')}
                onClick={() => {
                  outline(null);
                  cancel();
                }}
              >
                <X />
              </IconKey>
            ) : null}
            <span aria-live={keyboard ? 'polite' : 'off'}>
              X {two((cursor % 16) + 1)} &nbsp;Y {two((cursor >> 4) + 1)} &nbsp;{' '}
              {view[cursor] === '0' ? '—' : palette[parseInt(view[cursor], 16)]}
            </span>
          </div>
        </div>

        <div className="pfScreen">
          <div className="pfModes">
            <button aria-pressed={!scene} onClick={() => stage(false)}>
              <Eye />
              {t('Animácia', 'Animation')}
            </button>
            <button aria-pressed={scene} onClick={() => stage(true)}>
              Ember Run
            </button>
          </div>
          <FrameMonitor
            frames={frames}
            index={index}
            playing={anim}
            holds={holds}
            fps={fps}
            scene={scene}
            t={t}
          />
          <div className="pfTransport">
            <IconKey
              className="pfPlay"
              text={anim ? t('Pauza', 'Pause') : t('Prehrať', 'Play')}
              disabled={!scene && frames.length <= 1 && !anim}
              onClick={() => run(!anim)}
            >
              {anim ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </IconKey>
            {scene ? (
              <span className="pfSmall">{t('Tempo hry · 7,5 FPS', 'Game speed · 7.5 FPS')}</span>
            ) : (
              <>
                <input
                  type="range"
                  min="1"
                  max="24"
                  value={fps}
                  aria-label="FPS"
                  onChange={(e) => commit({ ...state, fps: +e.target.value }, true, box)}
                />
                <em>{fps} FPS</em>
              </>
            )}
          </div>
          <div className="pfTitle">
            <b>{t('Predlohy', 'Animation library')}</b>
            <em>{t('Slučky', 'Loops')}</em>
          </div>
          <div className="pfReels">
            {reels.map((r) => (
              <IconKey
                key={r.id}
                text={en ? r.en : r.sk}
                onClick={() => {
                  commit({ index: 0, holds: r.holds, frames: r.frames, fps: r.fps });
                  run(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                  stage(false);
                  tell(
                    t('Predloha', 'Sample') +
                      ' · ' +
                      (en ? r.en : r.sk) +
                      ' · ' +
                      r.frames.length +
                      ' × 16 px',
                  );
                }}
              >
                <Thumbnail frame={r.frames[0]} />
                <span>{en ? r.en : r.sk}</span>
              </IconKey>
            ))}
          </div>
        </div>
        <div className="pfSequence">
          <div className="pfTransportHead">
            <div className="pfTitle">
              <b>
                {t('Snímky', 'Frames')} {index + 1}/{frames.length}
              </b>
              <em>{total.toFixed(2)} s</em>
            </div>
            <div className="pfTimed">
              <span>{timing}</span>
              <IconKey
                text={t('Skrátiť snímku', 'Shorten frame')}
                onClick={() => hold(-1)}
                disabled={holds[index] === 1}
              >
                <Minus />
              </IconKey>
              <strong>{holds[index]}×</strong>
              <IconKey
                text={t('Predĺžiť snímku', 'Extend frame')}
                onClick={() => hold(1)}
                disabled={holds[index] === 8}
              >
                <Plus />
              </IconKey>
              <em>{Math.round((1000 * holds[index]) / fps)} ms</em>
            </div>
          </div>
          <div className="pfStrip">
            <div
              className="frames"
              onKeyDown={(e) => {
                const next = {
                  ArrowLeft: index - 1,
                  ArrowRight: index + 1,
                  Home: 0,
                  End: frames.length - 1,
                }[e.key];
                if (next !== undefined) {
                  e.preventDefault();
                  jump(next);
                  e.currentTarget.querySelectorAll('button')[next]?.focus();
                }
              }}
            >
              {frames.map((f, i) => (
                <button
                  key={i}
                  tabIndex={i === index ? 0 : -1}
                  aria-pressed={i === index}
                  onClick={() => jump(i)}
                  aria-label={
                    t('Snímka ', 'Frame ') + (i + 1) + (holds[i] > 1 ? ' ×' + holds[i] : '')
                  }
                  title={Math.round((holds[i] * 1000) / fps) + ' ms'}
                >
                  <Thumbnail frame={f} />
                  <span>
                    {i + 1}
                    {holds[i] > 1 ? <b>×{holds[i]}</b> : ''}
                  </span>
                </button>
              ))}
              {Array.from({ length: 8 - frames.length }, (_, i) => (
                <i aria-hidden key={i + 8}>
                  {frames.length + i + 1}
                </i>
              ))}
            </div>
            <div className="pfFrameOps">
              <IconKey
                disabled={frames.length === 8}
                onClick={() => add(false)}
                text={t('Prázdna snímka', 'Blank frame')}
              >
                <Plus />
              </IconKey>
              <button disabled={frames.length === 8} onClick={() => add(true)}>
                <Copy />
                {t('Duplikovať', 'Duplicate')}
              </button>
              <IconKey
                disabled={!index}
                onClick={() => reorder(-1)}
                text={t('Presunúť doľava', 'Move left')}
              >
                <ChevronLeft />
              </IconKey>
              <IconKey
                disabled={index === frames.length - 1}
                onClick={() => reorder(1)}
                text={t('Presunúť doprava', 'Move right')}
              >
                <ChevronRight />
              </IconKey>
              <IconKey
                disabled={frames.length <= 1}
                onClick={() =>
                  commit({
                    ...state,
                    frames: frames.filter((_, i) => i !== index),
                    holds: holds.filter((_, i) => i !== index),
                    index: Math.max(0, index - 1),
                  })
                }
                text={t('Odstrániť snímku', 'Remove frame')}
              >
                <Trash2 />
              </IconKey>
            </div>
          </div>
        </div>
        <div className="pfDelivery">
          <div className="pfTitle">
            <b>Export</b>
            <em>{frames.length * 16} × 16</em>
          </div>
          <div className="pfOutput">
            <button onClick={strip} title={t('Vodorovný pás PNG', 'Horizontal PNG sheet')}>
              <Download />
              PNG
            </button>
            <button
              disabled={frames.length < 2}
              onClick={exportAnimation}
              title={t('Animovaný PNG s časovaním', 'Animated PNG with timing')}
            >
              <Film />
              APNG
            </button>
            <button
              onClick={() =>
                download(spriteFrames(frames, palette, fps, holds), 'sprite.tres', 'text/plain')
              }
              title="Godot 4 · SpriteFrames"
            >
              <Download />
              Godot
            </button>
          </div>
        </div>
      </div>
      <div className="studioFoot">
        <span role="status">{message}</span>
        {select && (
          <p className="pfHint">
            {t(
              'Označ obdĺžnik a potiahni ho. Na plátne stlač medzerník v dvoch rohoch. Shift so šípkami posúva výber.',
              'Select a rectangle and drag it. On the canvas, press Space on opposite corners. Shift and arrows move the selection.',
            )}
          </p>
        )}
        {shape && (
          <p className="pfHint">
            {t(
              'Ťahaj od začiatku po koniec tvaru alebo stlač medzerník na oboch koncoch. Esc zruší náhľad.',
              'Drag between two points or press Space at each end. Esc cancels the preview.',
            )}
          </p>
        )}
        <details>
          <summary>{t('Klávesy, import a export', 'Shortcuts, import and export')}</summary>
          <p id="canvasHelp">
            {t(
              'Na plátne sa pohybuj šípkami. Medzerník kreslí a Shift so šípkou farbí úsek. B je ceruzka, E guma, G výplň, I kvapkadlo, L čiara, R obdĺžnik, O elipsa a M výber. Ctrl+Z vráti zmenu. Ctrl+Shift+Z ju obnoví. Hranatými zátvorkami zmeníš snímku.',
              'Move with arrows on the canvas. Space paints and Shift with an arrow draws a stroke. B picks the pencil, E eraser, G fill, I eyedropper, L line, R rectangle, O ellipse and M select. Ctrl+Z undoes and Ctrl+Shift+Z redoes. Square brackets step through frames.',
            )}
          </p>
          <p>
            {t(
              'Medzerníkom vyznač protiľahlé rohy výberu. Kópiu vložíš ku kurzoru aj v inej snímke cez Ctrl+C a Ctrl+V. Priehľadné miesta ponechajú farbu pod nimi. Esc zruší výber.',
              'Press Space on opposite corners to select. Ctrl+C and Ctrl+V copy a selection to the cursor, even on a different frame. Transparent pixels let the original show through. Esc deselects.',
            )}
          </p>
          <p>
            {t(
              'Uložiť a Otvoriť pracujú s jedným pásom v tomto prehliadači. Ember Run strieda snímky rovnomerne. Vlastné časovanie obnovíš importom APNG z Pixel Forge. PNG je vodorovný pás jednej až ôsmich snímok 16 × 16 px. Farby sa pri importe priradia k palete. Limit je 512 KiB.',
              'Save and Load use one local strip in this browser. Ember Run plays frames at a fixed rate. To restore your timing, import an APNG exported here. PNG is a horizontal strip with one to eight 16 × 16 frames. Import matches colours to the palette and accepts up to 512 KiB.',
            )}
          </p>
          <p>
            {t(
              'V Godote 4 vlož súbor sprite.tres do projektu. V uzle AnimatedSprite2D ho priraď do poľa Sprite Frames a spusti animáciu default. Súbor obsahuje textúry aj dĺžky snímok.',
              'Drop sprite.tres into a Godot 4 project. Assign it to Sprite Frames on an AnimatedSprite2D node and play the default animation. The file embeds textures and frame timings.',
            )}
          </p>
        </details>
      </div>
    </div>
  );
}

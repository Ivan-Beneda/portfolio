'use client';
import { useEffect, useRef, useState, useMemo } from 'react';
import {
  Undo2,
  RotateCcw,
  Lightbulb,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ChevronRight,
  Play,
  SquarePen,
  Save,
  FolderOpen,
  Redo2,
  Download,
  Upload,
  Pause,
  FlipHorizontal,
  RotateCw,
  Footprints,
  Volume2,
  VolumeX,
  TicketCheck,
  Bookmark,
  BookOpen,
  Scan,
  Check,
  ChevronLast,
  ChevronFirst,
} from 'lucide-react';
import { Deck, FreightBanner, dispatchSound, BellKeys, Rules, RailStamp } from './Freight.jsx';
import {
  crossings,
  dispatch,
  haul,
  delivered,
  coordinate,
  lostGround,
  replay,
  checkRoute,
  approach,
} from '../lib/funicular.ts';
import { levels, decode, move, solved, encode, shortest, offsets } from '../lib/crates.ts';
import {
  trace,
  walk,
  deadCells,
  paintCells,
  rotateMap,
  reflect,
  toXSB,
  fromXSB,
} from '../lib/trails.ts';
import {
  drop,
  opponent,
  winning,
  position,
  drills,
  threats,
  evaluateMove,
  answers,
  depths,
} from '../lib/flux.ts';
import { post, download, Record, Share, route, save, get, useKeys } from './ui.jsx';

const dirNames = (t) => [
  t('Hore', 'Up'),
  t('Vpravo', 'Right'),
  t('Dole', 'Down'),
  t('Vľavo', 'Left'),
];
const symbols = (t) => ({
  X: t('Stena', 'Wall'),
  _: t('Podlaha', 'Floor'),
  p: t('Hráč', 'Player'),
  o: t('Cieľ', 'Target'),
  b: t('Debna', 'Box'),
  B: t('Debna v cieli', 'Box on target'),
  P: t('Hráč v cieli', 'Player on target'),
});
const icons = [ChevronUp, ChevronRight, ChevronDown, ChevronLeft];

const border = (i) => i % 7 === 0 || i % 7 === 6 || i < 7 || i > 41;
function Tiles({ t, code, tap, edit = false, ghost = false, shade, blocked }) {
  const [focus, place] = useState(24);
  const ref = useRef(null),
    brush = useRef(null);
  const [stencil, see] = useState([]);
  const arrow = (e) => {
    if (!edit || ghost) return;
    const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.code);
    if (d < 0) return;
    e.preventDefault();
    e.stopPropagation();
    const n = focus + offsets[d];
    if (!border(n)) ref.current.children[n].focus();
  };
  function press(e, i) {
    if (!edit || ghost || !e.isPrimary || e.button !== 0 || border(i)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    brush.current = { cells: [i], key: e.pointerId };
    see([i]);
  }
  function drag(e) {
    const b = brush.current;
    if (!b || e.pointerId !== b.key) return;
    const r = ref.current.getBoundingClientRect();
    const x = Math.floor((7 * (e.clientX - r.left)) / r.width),
      y = Math.floor((7 * (e.clientY - r.top)) / r.height);
    const k = y * 7 + x;
    if (x < 1 || x > 5 || y < 1 || y > 5 || k === b.cells.at(-1)) return;
    const from = b.cells.at(-1),
      sx = from % 7,
      sy = Math.floor(from / 7),
      n = Math.max(Math.abs(sx - x), Math.abs(sy - y));
    for (let j = 1; j <= n; j++)
      b.cells.push(Math.round(sx + ((x - sx) * j) / n) + 7 * Math.round(sy + ((y - sy) * j) / n));
    see(b.cells.slice());
  }
  function lift(e, cancel = false) {
    const b = brush.current;
    if (!b || e.pointerId !== b.key) return;
    brush.current = null;
    see([]);
    if (!cancel) tap(b.cells);
  }
  return (
    <div
      ref={ref}
      className={'tiles' + (edit ? ' drafting' : '')}
      aria-label={edit ? t('Pôdorys', 'Floor plan') : t('Sklad', 'Depot')}
      role="group"
      onKeyDown={arrow}
      onPointerMove={drag}
      onPointerUp={lift}
      onLostPointerCapture={(e) => lift(e, true)}
      onPointerCancel={(e) => lift(e, true)}
    >
      {[...code].map((tile, i) => {
        const marked = shade?.has(i),
          hot = blocked?.has(i);
        const decoration =
          edit || tile !== 'X'
            ? ''
            : [0, 2, 6, 7, 13, 28, 34, 42, 46, 48].includes(i)
              ? ' tree'
              : [14, 20].includes(i)
                ? ' lamp'
                : '';
        return (
          <button
            type="button"
            className={'tile tile-' + tile + decoration}
            key={i}
            disabled={ghost || (edit && border(i))}
            tabIndex={edit ? (i === focus ? 0 : -1) : 'pP'.includes(tile) ? 0 : -1}
            data-stencil={stencil.includes(i)}
            data-dead={marked ? 'yes' : undefined}
            data-trap={hot ? 'yes' : undefined}
            aria-label={
              symbols(t)[tile] +
              ' ' +
              ((i % 7) + 1) +
              ', ' +
              (Math.floor(i / 7) + 1) +
              (hot
                ? t(' · zablokovaná', ' · stuck')
                : marked
                  ? t(' · slepé pole', ' · dead square')
                  : '')
            }
            onFocus={() => place(i)}
            onPointerDown={(e) => press(e, i)}
            onClick={(e) => {
              if (!edit) tap(i);
              else if (!e.detail) tap([i]);
            }}
          >
            <i />
          </button>
        );
      })}
    </div>
  );
}
async function solve(code) {
  try {
    return (await post({ action: 'solve', level: code })).path;
  } catch {
    return shortest(decode(code));
  }
}
const levelName = (t, i) =>
  t(i < 8 ? 'Dolný sklad' : 'Horný sklad', i < 8 ? 'Lower yard' : 'Upper yard') +
  ' / ' +
  String(1 + (i % 8)).padStart(2, '0');
const depotSigns = [
  ['Prvá zásielka', 'First delivery'],
  ['K expedícii', 'To dispatch'],
  ['Dve rampy', 'Twin ramps'],
  ['Odlúčené sklady', 'Divided depots'],
  ['Uprostred dvora', 'The courtyard'],
  ['Okolo kôlne', 'Round the shed'],
  ['Do rohov', 'Corner to corner'],
  ['Vedľa seba', 'Side by side'],
  ['Na dolnú koľaj', 'The lower track'],
  ['Južná výhybka', 'South switch'],
  ['Pod strechu', 'Under the roof'],
  ['List z doliny', 'A letter home'],
  ['Susedné brány', 'Next-door gates'],
  ['Zvyšné drevo', 'Last of the logs'],
  ['Večerná zmena', 'Evening shift'],
  ['Posledný vlak', 'Last train'],
];
const sheetKey = 'crates.waybills.2';
const freshBook = () => ({
  current: 0,
  selected: [0, 0],
  prefs: { sound: true, still: false, strong: false },
  pages: Array.from({ length: levels.length + crossings.length }, () => ({
    path: '',
    saved: null,
    best: '',
  })),
});
function classicTrace(code, path) {
  let board = decode(code),
    pushes = 0;
  if (!board || typeof path !== 'string' || path.length > 4096 || !/^[0-3]*$/.test(path))
    return null;
  for (const d of path) {
    if (solved(board)) return null;
    const next = move(board, Number(d));
    if (!next) return null;
    if (next.boxes !== board.boxes) pushes++;
    board = next;
  }
  return { board, pushes, rings: 0, facing: path ? Number(path.at(-1)) : 2 };
}
function loadBook() {
  const data = get(sheetKey, null),
    book = freshBook();
  if (!data) return book;
  const valid = (i) => Number.isInteger(i) && i >= 0 && i < book.pages.length;
  if (valid(data.current)) book.current = data.current;
  for (let i = 0; i < 2; i++) {
    const n = data.selected?.[i];
    if (Number.isInteger(n) && n >= 0 && n < 16) book.selected[i] = n;
  }
  for (const name of Object.keys(book.prefs)) {
    if (typeof data.prefs?.[name] === 'boolean') book.prefs[name] = data.prefs[name];
  }
  book.pages.forEach((v, i) => {
    const raw = data.pages?.[i];
    if (!raw) return;
    for (const field of ['path', 'saved', 'best']) {
      const value = raw[field];
      if (typeof value !== 'string') continue;
      if (i < levels.length) {
        const sample = classicTrace(levels[i], value);
        if (sample && (field !== 'best' || solved(sample.board))) v[field] = value;
      } else {
        const j = i - levels.length;
        const legal = checkRoute(crossings[j], value, field === 'best');
        if (legal === value) v[field] = value;
      }
    }
  });
  return book;
}
function consignments(rail) {
  return rail ? [rail.enter.red, rail.enter.blue].filter((i) => i < 49) : [];
}
function Corridors({ t, stage, change, win, rail, pages }) {
  const [former, show] = useState([]);
  useEffect(() => {
    show(levels.map((_, i) => Boolean(get('score.crates.' + i, 0))));
  }, [stage, win]);
  return (
    <div className="corridors">
      {[0, 8].map((n) => (
        <div key={n}>
          <b>
            {rail
              ? t(n ? 'Horný tok' : 'Dolný tok', n ? 'Upper river' : 'Lower river')
              : t(n ? 'Horný sklad' : 'Dolný sklad', n ? 'Upper yard' : 'Lower yard')}
          </b>
          <div>
            {Array.from({ length: 8 }, (_, j) => {
              const i = n + j,
                best = pages[(rail ? 16 : 0) + i].best,
                complete = !!best || (!rail && former[i]) || (win && i === stage);
              const name = rail ? t(...crossings[i].title) : levelName(t, i);
              return (
                <button
                  type="button"
                  key={i}
                  aria-pressed={i === stage}
                  aria-label={
                    String(i + 1) + ' · ' + name + (complete ? t(' · Hotovo', ' · Solved') : '')
                  }
                  title={name}
                  onClick={() => change((rail ? 16 : 0) + i)}
                >
                  {i + 1}
                  {complete && <Check />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Crates({ t, en, map }) {
  const [book, setBook] = useState(freshBook);
  const [loaded, begin] = useState(false);
  const [custom, setCustom] = useState(map && decode(map) ? map : null);
  const [draft, setDraft] = useState({ path: '', saved: null, best: '' });
  const [future, restore] = useState('');
  const [hint, suggest] = useState('');
  const [arrow, guide] = useState(-1);
  const [attempt, record] = useState(null);
  const [marks, highlight] = useState(false);
  const [showing, review] = useState(null);
  const [running, run] = useState(false);
  const [off, offline] = useState(false);
  const [bump, knock] = useState(0);
  const dialog = useRef(null),
    rev = useRef(0),
    house = useRef(null),
    focusAfter = useRef(false);
  const { prefs, current } = book;
  const rail = !custom && current >= levels.length ? crossings[current - levels.length] : null;
  const stage = custom ? 0 : current % 16;
  const page = custom ? draft : book.pages[current];
  const code = custom || (!rail ? levels[stage] : null);
  const path = showing === null ? page.path : page.best.slice(0, showing);
  const { board, state, pushes, rings, facing } = useMemo(
    () => (rail ? replay(rail, path) : classicTrace(code, path)),
    [path, rail, code],
  );
  const win = rail ? delivered(rail, state) : solved(board);
  const goal = useMemo(() => (rail ? dispatch(rail) : shortest(decode(code))), [code, rail]);
  const minimum = goal?.length;
  const porter = rail ? state.porter : board.player;
  const crates = rail ? [state.red, state.blue].filter((i) => i < 49) : board.boxes;
  const docks = rail ? rail.docks.filter((i) => i < 49) : board.targets;
  const lost = useMemo(
    () =>
      rail ? consignments(rail).map((_, i) => lostGround(rail, rail.docks[i])) : [deadCells(code)],
    [rail, code],
  );
  const blocked = new Set(crates.filter((i, k) => lost[rail ? k : 0].has(i)));
  const selectedBox = lost.length === 1 ? 0 : marks === 'blue' ? 1 : 0;
  const prior = path ? Number(path.at(-1)) : -1;
  const car =
    rail && prior >= 4 ? rail.stops[prior - 4].find((i) => crates.includes(i) || porter === i) : -1;
  const total = book.pages.filter((x) => x.best).length;
  const group = rail ? 1 : 0;
  const stars = book.pages.slice(16 * group, 16 * (group + 1)).filter((x) => x.best).length;
  const dial = arrow >= 0 && arrow < 4 ? porter + offsets[arrow] : null;
  const sound = (kind) => dispatchSound(prefs.sound, kind);

  useEffect(() => {
    setBook(loadBook());
    begin(true);
    const scope = house.current?.closest('main');
    const hush = () => {
      run(false);
      rev.current++;
    };
    scope?.addEventListener('gallery-open', hush);
    document.addEventListener('visibilitychange', hush);
    return () => {
      rev.current++;
      scope?.removeEventListener('gallery-open', hush);
      document.removeEventListener('visibilitychange', hush);
    };
  }, []);
  useEffect(() => {
    if (loaded) offline(!save(sheetKey, book));
  }, [book, loaded]);
  useEffect(() => {
    if (!focusAfter.current) return;
    focusAfter.current = false;
    house.current?.querySelector('.tiles button[tabindex="0"]')?.focus({ preventScroll: true });
  }, [current, custom]);
  useEffect(() => {
    if (!running || showing === null) return;
    if (showing >= page.best.length) {
      run(false);
      return;
    }
    const job = setTimeout(() => {
      const c = page.best[showing];
      dispatchSound(prefs.sound, c === '4' ? 'bell1' : c === '5' ? 'bell2' : 'foot');
      review(showing + 1);
    }, 420);
    return () => clearTimeout(job);
  }, [showing, page.best, running, prefs.sound]);
  function clear() {
    rev.current++;
    suggest('');
    guide(-1);
    record(null);
  }
  function write(update) {
    if (custom) setDraft((d) => ({ ...d, ...update }));
    else
      setBook((b) => ({
        ...b,
        pages: b.pages.map((v, i) => (i === b.current ? { ...v, ...update } : v)),
      }));
  }
  function put(next, back = '', stamp = false) {
    clear();
    restore(back);
    const best = stamp && (!page.best || next.length < page.best.length) ? next : page.best;
    write({ path: next, best });
  }
  function undo() {
    if (!path || showing !== null) return;
    sound('rewind');
    put(path.slice(0, -1), path.slice(-1) + future);
  }
  function fail(message) {
    rev.current++;
    knock(bump + 1);
    suggest(message);
    guide(-1);
    sound('block');
  }
  function step(d, redo = false) {
    if (win || showing !== null || !loaded) return;
    if (path.length >= 4096)
      return fail(
        t(
          'Lístok je plný. Vráť niekoľko krokov alebo začni znova.',
          'Waybill full. Undo a few moves or start again.',
        ),
      );
    const next = rail ? haul(rail, state, d) : d >= 0 && d < 4 ? move(board, d) : null;
    if (!next) {
      if (rail && d >= 4 && rail.stops[d - 4]) {
        const [a, b] = rail.stops[d - 4];
        return fail(
          porter === a || crates.includes(a) || porter === b || crates.includes(b)
            ? t(
                'Obsadené na oboch stranách. Uvoľni jednu plošinu.',
                'Both ends occupied. Clear one platform first.',
              )
            : t(
                'Plošiny sú prázdne. Postav sa na jednu alebo tam dotlač debnu.',
                'Both platforms empty. Stand on one or push a crate onto it.',
              ),
        );
      }
      return fail(t('Tu sa nedá prejsť.', 'That move is blocked.'));
    }
    const input = path + d,
      done = rail ? delivered(rail, next) : solved(next);
    const moved = rail
      ? next.red !== state.red || next.blue !== state.blue
      : next.boxes !== board.boxes;
    put(input, redo ? future.slice(1) : '', done);
    sound(done ? 'dispatch' : d === 4 ? 'bell1' : d === 5 ? 'bell2' : moved ? 'push' : 'foot');
    if (done) {
      if (!custom && !rail && input.length <= 999)
        record({ inputs: input, score: 1000 - input.length });
    } else if ((moved || d >= 4) && (rail ? dispatch(rail, next) : shortest(next)) === null) {
      suggest(
        t(
          'Z tejto pozície sa už nedá vyhrať. Vráť posledný posun debny.',
          'There is no way out from here. Undo the last push.',
        ),
      );
    }
  }
  function tap(i) {
    if (win || showing !== null || !loaded) return;
    if (rail) {
      const lane = rail.stops.findIndex((pair) => pair.includes(i));
      if (lane >= 0 && (porter === i || (crates.includes(i) && !offsets.includes(i - porter))))
        return step(4 + lane);
    }
    const d = offsets.indexOf(i - porter);
    if (d >= 0) return step(d);
    const way = rail ? approach(rail, state, i) : walk(board, i);
    if (way) {
      if (path.length + way.length > 4096) return fail(t('Lístok je plný.', 'Waybill full.'));
      put(path + way);
      sound('foot');
    } else if (way === null)
      fail(
        t('Vyber voľné pole alebo susednú debnu.', 'Choose an open tile or a neighbouring crate.'),
      );
  }
  function startOver() {
    if (showing === null) {
      put('');
      sound('rewind');
    }
  }
  async function ask() {
    if (win || showing !== null) return;
    const id = ++rev.current;
    suggest('…');
    guide(-1);
    const route = rail ? dispatch(rail, state) : await solve(encode(board));
    if (id !== rev.current) return;
    const next = Number(route?.[0]);
    guide(route ? next : -1);
    suggest(
      !route
        ? t('Slepá ulička. Vráť ťah.', 'Dead end. Undo a move.')
        : (next < 4 ? dirNames(t)[next] : t('Zvon ', 'Bell ') + (next === 4 ? 'I' : 'II')) +
            ' · ' +
            t('Zostáva', 'Remaining') +
            ' ' +
            route.length,
    );
  }
  function change(i) {
    if (!Number.isInteger(i) || i < 0 || i >= 32 || !loaded) return;
    focusAfter.current = i !== current || !!custom;
    clear();
    sound('stamp');
    restore('');
    setCustom(null);
    highlight(false);
    review(null);
    run(false);
    setBook((b) => ({
      ...b,
      current: i,
      selected: i >= 16 ? [b.selected[0], i - 16] : [i, b.selected[1]],
    }));
  }
  function bookmark() {
    if (showing !== null || !loaded) return;
    write({ saved: path });
    sound('stamp');
    guide(-1);
    rev.current++;
    suggest(t('Záložka uložená pri ťahu ', 'Bookmark saved at move ') + path.length + '.');
  }
  function jump() {
    if (showing !== null || page.saved === null) return;
    put(page.saved);
    sound('rewind');
  }
  function examine() {
    if (showing !== null || !page.best) return;
    suggest('');
    rev.current++;
    guide(-1);
    review(0);
    run(true);
  }
  function resume() {
    review(null);
    run(false);
  }
  function openBook() {
    run(false);
    dialog.current?.showModal();
  }
  useKeys((e) => {
    if (
      !loaded ||
      document.querySelector('dialog[open]') ||
      e.target.closest?.('video,.playback,details[open]')
    )
      return;
    if (showing !== null) {
      if (e.code === 'Escape') resume();
      if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
        e.preventDefault();
        run(false);
        review(
          Math.max(0, Math.min(page.best.length, showing + (e.code === 'ArrowRight' ? 1 : -1))),
        );
      }
      return;
    }
    const d = [
      'ArrowUp',
      'ArrowRight',
      'ArrowDown',
      'ArrowLeft',
      'KeyW',
      'KeyD',
      'KeyS',
      'KeyA',
    ].indexOf(e.code);
    if (d >= 0) {
      e.preventDefault();
      step(d % 4);
      return;
    }
    if (e.code === 'KeyR' && !e.repeat) startOver();
    if (e.code === 'KeyZ') undo();
    if (e.code === 'KeyY' && future) step(+future[0], true);
    if (e.code === 'KeyH' && !e.repeat) ask();
    if (e.code === 'KeyB' && !e.repeat) bookmark();
    if (
      rail &&
      (e.code === 'Digit1' || e.code === 'Digit2') &&
      !e.repeat &&
      rail.stops[Number(e.code.at(-1)) - 1]
    )
      step(Number(e.code.at(-1)) + 3);
  });
  const title = rail
    ? t(...rail.title)
    : custom
      ? t('Vlastná mapa', 'Custom map')
      : t(...depotSigns[stage]);
  const done = showing === null && win;
  const full = !custom && stars === 16;
  return (
    <section
      ref={house}
      className="railService"
      data-yard={rail ? 'lift' : 'classic'}
      data-high={prefs.strong}
      data-still={prefs.still}
      data-progress={loaded ? 'ready' : 'loading'}
      aria-label="Crate Trail"
    >
      <header className="freightHeader">
        <FreightBanner t={t} rail={rail} />
        <div className="routeToggle" role="group" aria-label={t('Vybrať trať', 'Choose line')}>
          <button
            type="button"
            aria-pressed={!rail && !custom}
            onClick={() => change(book.selected[0])}
          >
            <em>01</em>
            {t('Sklady', 'Depots')}
          </button>
          <button type="button" aria-pressed={!!rail} onClick={() => change(16 + book.selected[1])}>
            <em>02</em>
            {t('Lanovky', 'Cableways')}
          </button>
        </div>
        <div className="railOptions">
          <button
            className="metalKey"
            aria-pressed={prefs.sound}
            aria-label={t('Zvuk', 'Sound')}
            title={t('Zvuk', 'Sound')}
            onClick={() => {
              const sound = !prefs.sound;
              setBook((b) => ({ ...b, prefs: { ...b.prefs, sound } }));
              if (sound) dispatchSound(true, 'bell1');
            }}
          >
            {prefs.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="metalKey"
            aria-label={t('Pravidlá a nastavenia', 'Rules and settings')}
            title={t('Pravidlá a nastavenia', 'Rules and settings')}
            onClick={openBook}
          >
            <BookOpen />
          </button>
        </div>
      </header>
      <div className="platformRow">
        <div className="depotStage">
          <Deck
            t={t}
            rail={rail}
            code={rail ? '' : encode(board)}
            porter={porter}
            crates={crates}
            docks={docks}
            facing={facing}
            pushing={prior >= 0 && prior < 4 && crates.includes(porter + offsets[prior])}
            tap={tap}
            shake={bump}
            won={win}
            ferry={car}
            shade={marks && !win ? lost[selectedBox] : null}
            blocked={blocked}
            hint={dial}
            freeze={!loaded || showing !== null}
          />
          <div className="loadingSill">
            {rail ? (
              <span className="localManifest">
                {crates.map((i, k) => (
                  <span key={k} className="riderPosition">
                    <strong>{k === 0 ? '△' : '○'}</strong>
                    {coordinate(i)} → {coordinate(docks[k])}
                    {i === docks[k] && <Check />}
                  </span>
                ))}
                <span>
                  {t('Zvon', 'Bell')} × {rings}
                </span>
              </span>
            ) : custom ? (
              <span>{t('Zostavil hráč', 'Player layout')}</span>
            ) : (
              <Record game="crates" stage={stage} attempt={attempt} t={t} />
            )}
            {!rail && (
              <a href={route('editor', en, code)}>
                <SquarePen />
                {t('Upraviť mapu', 'Edit map')}
              </a>
            )}
          </div>
        </div>
        <div className="waybill panel">
          <div className="stationPunch">
            <select
              aria-label={t('Úroveň', 'Level')}
              value={custom ? -1 : current}
              onChange={(e) => change(+e.target.value)}
            >
              {custom && <option value="-1">{t('Vlastná mapa', 'Custom map')}</option>}
              {levels.map((_, i) => (
                <option value={i + (rail ? 16 : 0)} key={i}>
                  {rail
                    ? t('Jazda ', 'Journey ') + String(i + 1).padStart(2, '0')
                    : t('Úroveň', 'Level') + ' ' + (i + 1)}
                </option>
              ))}
            </select>
            {custom ? (
              <span>CT / X</span>
            ) : (
              <span className="punchNumber">
                <TicketCheck />
                {String(stars).padStart(2, '0')} / 16
              </span>
            )}
          </div>
          <div className="flatInfo">
            <div className="paperTitle">
              <div>
                <p className="ticketSeries">
                  {win
                    ? title
                    : t('Nákladný list', 'Waybill') +
                      ' · ' +
                      (rail ? 'B' : 'A') +
                      (custom ? 'x' : String(stage + 1).padStart(2, '0'))}
                </p>
                <h3 aria-live="polite">
                  {showing !== null
                    ? t('Záznam jazdy', 'Journey log')
                    : win
                      ? t('Hotovo!', 'Solved!')
                      : title}
                </h3>
              </div>
              <RailStamp
                n={stage}
                value={
                  win && path.length === minimum ? '★' : page.best ? String(page.best.length) : ''
                }
              />
            </div>
            <p className="cargoInstructions">
              {showing !== null
                ? t(
                    'Pozeráš sa na svoju najkratšiu uloženú cestu. Šípkami ju môžeš prechádzať po krokoch.',
                    'Your shortest saved route. Use the left and right arrows to review it step by step.',
                  )
                : win
                  ? full
                    ? rail
                      ? t(
                          'Oba brehy svietia. Posledné vozíky zložili náklad a vlak odchádza domov.',
                          'Both banks are lit. The last car has unloaded. The train rolls home.',
                        )
                      : t(
                          'Sklady sú plné. Za riekou už čakajú nákladné lanovky.',
                          'The depots are full. Take the cableways across the river.',
                        )
                    : path.length === minimum
                      ? t('Vyšlo to najkratšou cestou.', 'You matched the shortest path.')
                      : t('Počet krokov navyše', 'Extra steps') + ' · ' + (path.length - minimum)
                  : rail
                    ? t(...rail.story)
                    : t(
                        'Dotlač debny na vyrazené kríže. Kráčaj šípkami alebo ťukni na voľné miesto.',
                        'Push the crates onto the stamped crosses. Walk with the arrow keys or tap open ground.',
                      )}
            </p>
          </div>
          <div className="yardCounts">
            {[
              [t('Ťahy', 'Moves'), path.length],
              [t('Posuny', 'Pushes'), pushes],
              [t('Minimum', 'Best route'), minimum ?? '—'],
            ].map(([label, n]) => (
              <span key={label}>
                {label}
                <b>{n}</b>
              </span>
            ))}
          </div>
          {rail && !win && (
            <BellKeys
              t={t}
              rail={rail}
              state={state}
              press={step}
              call={arrow}
              freeze={showing !== null}
            />
          )}
          {showing !== null ? (
            <div className="railReview">
              <input
                type="range"
                min="0"
                max={page.best.length}
                value={showing}
                aria-label={t('Prejsť na ťah', 'Go to move')}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    resume();
                  }
                }}
                onChange={(e) => {
                  run(false);
                  review(Number(e.target.value));
                }}
              />
              <div>
                <button
                  aria-label={t('Predošlý ťah', 'Previous turn')}
                  disabled={!showing}
                  onClick={() => {
                    run(false);
                    review(showing - 1);
                  }}
                >
                  <ChevronLeft />
                </button>
                <button
                  onClick={() => {
                    if (showing === page.best.length) review(0);
                    run(!running);
                  }}
                >
                  {running ? <Pause /> : <Play />}
                  {showing} / {page.best.length}
                </button>
                <button
                  aria-label={t('Ďalší ťah', 'Next turn')}
                  disabled={showing === page.best.length}
                  onClick={() => {
                    run(false);
                    review(showing + 1);
                  }}
                >
                  <ChevronRight />
                </button>
              </div>
              <button className="ticketGo" onClick={resume}>
                {t('Späť do hry', 'Back to game')}
              </button>
            </div>
          ) : (
            <>
              {done ? (
                <div className="sentTray">
                  {full && (
                    <span className="postmarked">
                      {rail
                        ? t('Trať dokončená', 'Line complete')
                        : t('Sklady dokončené', 'Depots complete')}{' '}
                      · {total}/32
                    </span>
                  )}
                  {!custom && (!full || !rail) && (
                    <button
                      className="ticketGo"
                      onClick={() =>
                        change(
                          full && !rail
                            ? 16
                            : stage < 15
                              ? current + 1
                              : group * 16 +
                                book.pages
                                  .slice(group * 16, (group + 1) * 16)
                                  .findIndex((p) => !p.best),
                        )
                      }
                    >
                      {full && !rail
                        ? t('Vyraziť na lanovky', 'Start cableways')
                        : t('Ďalšia úroveň', 'Next level')}
                      <ChevronRight />
                    </button>
                  )}
                  {page.best && (
                    <button className="ticketReplay" onClick={examine}>
                      <Play />
                      {t('Prehrať najlepšiu cestu', 'Replay best route')}
                    </button>
                  )}
                </div>
              ) : null}
              <div className="parcelWheel">
                {!done && (
                  <div className="dpad">
                    {icons.map((Icon, i) => (
                      <button
                        type="button"
                        key={i}
                        className={'dir' + i}
                        aria-label={dirNames(t)[i]}
                        data-signal={arrow === i}
                        onClick={() => step(i)}
                      >
                        <Icon />
                      </button>
                    ))}
                  </div>
                )}
                <div className="yardLevers">
                  <button type="button" disabled={!path} onClick={undo}>
                    <Undo2 />
                    {t('Späť', 'Undo')}
                  </button>
                  <button
                    type="button"
                    disabled={!future}
                    aria-label={t('Obnoviť ťah', 'Redo')}
                    onClick={() => step(+future[0], true)}
                  >
                    <Redo2 />
                  </button>
                  <button type="button" onClick={startOver}>
                    <RotateCcw />
                    {t('Znova', 'Reset')}
                  </button>
                </div>
              </div>
              {!done && (
                <div className="cargoTools">
                  <button type="button" onClick={ask}>
                    <Lightbulb />
                    {t('Nápoveda', 'Hint')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      highlight(
                        !marks
                          ? 'red'
                          : rail && lost.length > 1 && marks === 'red'
                            ? 'blue'
                            : false,
                      );
                      suggest('');
                      guide(-1);
                    }}
                    aria-pressed={!!marks}
                  >
                    <Scan />
                    {t('Slepé polia', 'Dead squares')}
                    {marks && lost.length > 1 ? (marks === 'blue' ? ' ○' : ' △') : ''}
                  </button>
                </div>
              )}
              {rail && !done && (
                <div className="cargoTools">
                  <button type="button" onClick={bookmark}>
                    <Bookmark />
                    {t('Záložka', 'Bookmark')}
                  </button>
                  <button type="button" onClick={jump} disabled={page.saved === null}>
                    <FolderOpen />
                    {page.saved !== null
                      ? t('Ťah ', 'Move ') + page.saved.length
                      : t('Načítať', 'Restore')}
                  </button>
                </div>
              )}
              <div className="notice" role="status">
                {hint ||
                  (marks && !win
                    ? lost.length > 1
                      ? (marks === 'blue' ? t('Kruh', 'Circle') : t('Trojuholník', 'Triangle')) +
                        t(
                          ' sa zo šrafovaného poľa nevráti.',
                          ' cannot return from a striped square.',
                        )
                      : t(
                          'Zo šrafovaného poľa nedostaneš debnu na žiadny cieľ.',
                          'A crate on a hatched square cannot reach a target.',
                        )
                    : null)}
              </div>
            </>
          )}
          {off && (
            <p className="paperWarning">
              {t(
                'Úložisko je nedostupné. Hráš v tejto karte.',
                'Storage is unavailable. Progress lasts for this tab.',
              )}
            </p>
          )}
        </div>
      </div>
      {!custom && (
        <Corridors t={t} stage={stage} change={change} win={win} rail={!!rail} pages={book.pages} />
      )}
      <Rules
        t={t}
        dialog={dialog}
        rail={rail}
        prefs={prefs}
        config={(prefs) => setBook((b) => ({ ...b, prefs }))}
      />
    </section>
  );
}
export function Editor({ t, en, map }) {
  const [code, set] = useState(decode(map) ? map : levels[1]);
  const [tool, choose] = useState('X'),
    [past, history] = useState([]),
    [future, restore] = useState([]),
    [report, tell] = useState('');
  const [result, allow] = useState(null),
    [playing, animate] = useState(false),
    [cursor, seek] = useState(0),
    [marks, shade] = useState(false);
  const rev = useRef(0);
  const stuck = useMemo(() => deadCells(code), [code]);
  const counts = [/[pP]/g, /[bB]/g, /[oBP]/g].map((r) => code.match(r)?.length ?? 0);
  const parsed = decode(code);
  const transient = cursor > 0 || playing;
  function stop() {
    animate(false);
    seek(0);
  }
  function replace(next, switching = false) {
    stop();
    if (next === code) return;
    if (!switching) {
      history((h) => [...h.slice(-63), code]);
      restore([]);
    }
    rev.current++;
    allow(null);
    tell('');
    set(next);
  }
  function undo() {
    if (past.length) {
      replace(past.at(-1), true);
      restore([code, ...future]);
      history(past.slice(0, -1));
    }
  }
  function redo() {
    if (future.length) {
      replace(future[0], true);
      history([...past, code]);
      restore(future.slice(1));
    }
  }
  function mark(cells) {
    replace(paintCells(code, cells, tool));
  }
  async function check() {
    const n = ++rev.current;
    stop();
    allow(null);
    if (!parsed)
      return tell(
        t(
          'Pridaj jedného hráča, jednu alebo dve debny a rovnaký počet cieľov.',
          'Place one player, one or two crates and the same number of targets.',
        ),
      );
    if (solved(parsed))
      return tell(t('Všetky debny sú už v cieli.', 'All crates are already on targets.'));
    tell(t('Hľadám cestu…', 'Solving…'));
    const p = await solve(code);
    if (n !== rev.current) return;
    if (!p) {
      const trap = parsed.boxes.find((v) => stuck.has(v));
      if (trap !== undefined) shade(true);
      tell(
        t('Mapa nemá riešenie. ', 'No solution. ') +
          (trap === undefined
            ? t(
                'Debny sa navzájom blokujú alebo chýba prístup.',
                'The crates block one another or a push cannot be reached.',
              )
            : t('Slepé pole', 'Dead square') +
              ' · ' +
              ((trap % 7) + 1) +
              ', ' +
              (Math.floor(trap / 7) + 1)),
      );
      return;
    }
    const route = trace(parsed, p);
    allow(route);
    tell(
      t(
        'Najkratšie riešenie má ' + p.length + ' ťahov.',
        'Shortest solution in ' + p.length + ' moves.',
      ) +
        ' ' +
        t('Posuny', 'Pushes') +
        ' · ' +
        route.pushes,
    );
  }
  function open() {
    const stored = get('map', null);
    if (decode(stored)) {
      replace(stored);
      tell(t('Mapa načítaná.', 'Map loaded.'));
    } else tell(t('Zatiaľ nemáš uloženú mapu.', 'No saved map yet.'));
  }
  async function file(e) {
    const [f] = e.target.files;
    e.target.value = '';
    if (!f) return;
    const n = ++rev.current;
    let next = null;
    try {
      if (f.size <= 2048) next = fromXSB(await f.text());
    } catch {}
    if (n !== rev.current) return;
    if (!next)
      return tell(
        t(
          'Vyber jednu platnú mapu XSB so siedmimi riadkami po sedem polí.',
          'Choose a single valid XSB map made of seven rows of seven tiles.',
        ),
      );
    replace(next);
    tell(t('Mapa XSB načítaná.', 'XSB map loaded.'));
  }
  useEffect(() => {
    if (!playing || !result) return;
    if (cursor >= result.solution.length) {
      animate(false);
      return;
    }
    const timer = setTimeout(() => seek(cursor + 1), 365);
    return () => clearTimeout(timer);
  }, [cursor, playing, result]);
  function play() {
    if (cursor === result.solution.length) seek(0);
    animate(!playing);
  }
  return (
    <div className="machine drafts">
      <div className="toolbar">
        <button className="secondary" disabled={!past.length} onClick={undo}>
          <Undo2 />
          {t('Späť', 'Undo')}
        </button>
        <button
          className="square"
          disabled={!future.length}
          onClick={redo}
          aria-label={t('Obnoviť', 'Redo')}
        >
          <Redo2 />
        </button>
        <button className="subtle" onClick={() => replace(levels[0].replace(/[opb]/g, '_'))}>
          {t('Prázdna mapa', 'Blank map')}
        </button>
        <button className="secondary right" onClick={open}>
          <FolderOpen />
          {t('Otvoriť', 'Load')}
        </button>
        <button
          className="secondary"
          onClick={() =>
            tell(
              parsed && save('map', code)
                ? t('Mapa uložená v prehliadači.', 'Saved in this browser.')
                : t('Skontroluj hráča, debny a ciele.', 'Check player, crates and targets.'),
            )
          }
        >
          <Save />
          {t('Uložiť', 'Save')}
        </button>
        <label className="secondary">
          <Upload /> XSB
          <input
            type="file"
            className="sr"
            accept=".xsb,.txt"
            aria-label={t('Import mapy XSB', 'Import XSB map')}
            onChange={file}
          />
        </label>
        <button
          className="secondary"
          disabled={!parsed}
          aria-label={t('Export mapy XSB', 'Export XSB map')}
          onClick={() => download(toXSB(code), 'crate-trail.xsb')}
        >
          <Download /> XSB
        </button>
      </div>
      <div className="twoPane">
        <div className="planPaper">
          <div className="planHeader">
            <b>7 × 7</b>
            <button
              className="square"
              title={t('Otočiť mapu', 'Rotate map')}
              aria-label={t('Otočiť mapu', 'Rotate map')}
              onClick={() => replace(rotateMap(code))}
            >
              <RotateCw />
            </button>
            <button
              className="square"
              title={t('Preklopiť mapu', 'Mirror map')}
              aria-label={t('Preklopiť mapu', 'Mirror map')}
              onClick={() => replace(reflect(code))}
            >
              <FlipHorizontal />
            </button>
            <button className="secondary" aria-pressed={marks} onClick={() => shade(!marks)}>
              <Scan />
              {t('Slepé polia', 'Dead squares')}
            </button>
          </div>
          <Tiles
            t={t}
            code={result?.frames[cursor] || code}
            edit
            tap={mark}
            ghost={transient}
            shade={marks && counts[2] ? stuck : null}
          />
          <div className="yardCounts">
            {[t('Hráč', 'Player'), t('Debny', 'Crates'), t('Ciele', 'Targets')].map((label, i) => (
              <span key={label}>
                {label}
                <b
                  data-invalid={
                    i === 0
                      ? counts[0] !== 1
                      : counts[1] !== counts[2] || counts[i] < 1 || counts[i] > 2
                  }
                >
                  {counts[i]}
                </b>
              </span>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="yardName">Crate Trail / {t('Editor', 'Editor')}</div>
          <h3>{t('Navrhni úroveň', 'Build a level')}</h3>
          <p>
            {t(
              'Kresli ťahaním alebo použi šípky a medzerník. Pridaj hráča, jednu až dve debny a rovnaký počet cieľov.',
              'Drag to paint, or use arrows and Space. Place one player, one or two crates and matching targets.',
            )}
          </p>
          <div className="brushes">
            {Object.entries(symbols(t)).map(([k, name]) => (
              <button
                key={k}
                aria-pressed={tool === k}
                onClick={() => {
                  stop();
                  choose(k);
                }}
              >
                <i className={'tile tile-' + k} aria-hidden="true">
                  <i />
                </i>
                {name}
              </button>
            ))}
          </div>
          <button className="primary" onClick={check}>
            <Footprints />
            {t('Overiť riešenie', 'Validate map')}
          </button>
          <div className="notice" role="status">
            {report}
          </div>
          {result && (
            <div className="rehearsal">
              <div className="planHeader">
                <button className="square" aria-label={t('Na začiatok', 'Rewind')} onClick={stop}>
                  <ChevronFirst />
                </button>
                <button
                  className="square"
                  aria-label={
                    playing ? t('Pauza', 'Pause') : t('Prehrať riešenie', 'Play solution')
                  }
                  onClick={play}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
                <input
                  type="range"
                  min="0"
                  max={result.solution.length}
                  value={cursor}
                  aria-label={t('Krok riešenia', 'Solution step')}
                  onChange={(e) => {
                    animate(false);
                    seek(+e.target.value);
                  }}
                />
                <span>
                  {cursor}/{result.solution.length}
                </span>
              </div>
              <code>
                <b>{result.solution.slice(0, cursor)}</b>
                {result.solution.slice(cursor)}
              </code>
              {transient && (
                <button className="subtle" onClick={stop}>
                  {t('Späť ku kresleniu', 'Back to drawing')}
                </button>
              )}
              <div className="row">
                <a className="secondary" href={route('crates', en, code)}>
                  <Play />
                  {t('Hrať', 'Play')}
                </a>
                <Share t={t} path={route('crates', en, code)} />
                <button
                  className="subtle"
                  onClick={() => download(result.solution + '\n', 'solution.lurd')}
                >
                  <Download /> LURD
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="studioFoot">
        <details>
          <summary>{t('Ako čítať mapu a riešenie', 'Reading maps and solutions')}</summary>
          <p>
            {t(
              'Šrafované polia sú pre debnu slepou uličkou aj v prázdnom sklade. Kontrola riešenia preverí aj to, či sa debny vzájomne nezablokujú. Horný ľavý roh je 1, 1.',
              'A crate on a hatched square will get stuck even in an empty yard. Validation also checks whether the crates block one another. The top left corner is 1, 1.',
            )}
          </p>
          <p>
            {t(
              'XSB obsahuje jednu uzavretú mapu 7 × 7. V zázname LURD sú malé písmená kroky a veľké posuny debny. L je vľavo, U hore, R vpravo a D dole.',
              'XSB contains one enclosed 7 × 7 map. In LURD notation lowercase letters mark steps and capitals mark crate pushes. L is left, U up, R right and D down.',
            )}
          </p>
        </details>
      </div>
    </div>
  );
}

function Drills({ t, index, pick, goal, reply, hint, reveal }) {
  const task = {
    win: t('Vyhraj jedným ťahom', 'Win in one'),
    block: t('Zastav súpera', 'Block the threat'),
    fork: t('Priprav dvojitú hrozbu', 'Set a fork'),
  }[goal];
  const text = {
    win: t(
      'Nájdi stĺpec, ktorým fialová ihneď vytvorí štvoricu.',
      'Find the column that makes four purple pieces in a row immediately.',
    ),
    block: t(
      'Oranžová môže vyhrať v nasledujúcom ťahu. Polož žetón tak, aby jej nezostal žiadny víťazný stĺpec.',
      'Orange can win on the next turn. Place a counter to remove every immediate win.',
    ),
    fork: t(
      'Vytvor naraz dve rôzne víťazné možnosti. Oranžová pritom nesmie mať okamžitú výhru.',
      'Create two separate winning moves without giving Orange an immediate win.',
    ),
  }[goal];
  let response = '';
  if (reply) {
    if (reply.correct)
      response =
        goal === 'fork'
          ? t('Dve hrozby v stĺpcoch ', 'Two threats in columns ') +
            reply.chances.map((x) => 1 + x).join(', ') +
            '.'
          : t('Správny ťah.', 'Right move.');
    else if (reply.danger.length)
      response =
        t('Oranžová by vyhrala v stĺpci ', 'Orange could win in column ') +
        (reply.danger[0] + 1) +
        '.';
    else
      response =
        t('Skús iný stĺpec. ', 'Try a different column. ') +
        (goal === 'fork' ? t('Počet hrozieb', 'Threats') + ' · ' + reply.chances.length : '');
  }
  return (
    <>
      <div className="yardName">
        {t('Taktika', 'Tactics')} / {index + 1} {t('z', 'of')} {drills.length}
      </div>
      <h3>{task}</h3>
      <p>{text}</p>
      <div className="problemResult" data-win={!!reply?.correct} role="status">
        {response ||
          (hint
            ? t('Zvýraznený stĺpec úlohu vyrieši.', 'The marked column solves this puzzle.')
            : '')}
      </div>
      <div className="row drillChoice">
        {reply?.correct ? (
          <button className="primary" onClick={() => pick((index + 1) % drills.length)}>
            {index === drills.length - 1
              ? t('Od začiatku', 'Start over')
              : t('Ďalšia úloha', 'Next puzzle')}
            <ChevronRight />
          </button>
        ) : (
          <button className="secondary" onClick={reveal} aria-pressed={hint}>
            <Lightbulb />
            {t('Nápoveda', 'Hint')}
          </button>
        )}
        {reply && (
          <button className="subtle" onClick={() => pick(index)}>
            {t('Zopakovať', 'Retry')}
          </button>
        )}
      </div>
      <div className="drillList">
        {drills.map((d, i) => (
          <button
            aria-pressed={index === i}
            aria-label={t('Úloha ', 'Puzzle ') + (i + 1)}
            key={d.moves}
            onClick={() => pick(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </>
  );
}
function Column({ x, grid, line, last, play, blocked, t, open, side, highlight }) {
  const fall = Array.from({ length: 6 }, (_, r) => (5 - r) * 7 + x).find((i) => !grid[i]);
  const describe = Array.from({ length: 6 }, (_, r) => grid[r * 7 + x])
    .reverse()
    .filter(Boolean)
    .map((s) => (s === 1 ? t('fialová', 'purple') : t('oranžová', 'orange')))
    .join(', ');
  return (
    <button
      disabled={blocked || !!grid[x]}
      data-tip={highlight}
      onClick={() => play(x)}
      aria-label={t('Stĺpec ', 'Column ') + (x + 1)}
      aria-describedby={'stack' + x}
    >
      <span>{x + 1}</span>
      {Array.from({ length: 6 }, (_, y) => {
        const i = y * 7 + x;
        return (
          <i
            key={y}
            className={'disc d' + grid[i] + (line?.includes(i) ? ' glowing' : '')}
            data-landing={i === fall ? side : undefined}
            data-mark={i === fall ? open : undefined}
            data-last={i === last}
            style={i === last ? { '--fall': -110 * (y + 1) + '%' } : undefined}
          />
        );
      })}
      <span id={'stack' + x} className="sr">
        {describe ? t('Odspodu ', 'Bottom to top ') + describe : t('Prázdny', 'Empty')}
      </span>
    </button>
  );
}
export function Flux({ t }) {
  const [stage, setStage] = useState(0),
    [moves, write] = useState(''),
    [attempt, record] = useState(null);
  const [cursor, seek] = useState(null),
    [insight, show] = useState(false);
  const [index, focus] = useState(0),
    [reply, report] = useState(null),
    [hint, signal] = useState(false);
  const duo = stage === 2,
    training = stage === 4,
    rank = stage === 3 ? 2 : stage,
    study = cursor !== null;
  const scene = drills[index],
    start = training ? scene.moves : moves;
  const history = study ? moves.slice(0, cursor) : start;
  const { grid: base, last: recent } = position(history);
  const grid = training && reply?.correct ? reply.next : base;
  const last = grid === base ? recent : grid.findIndex((v, i) => v !== base[i]);
  const line = winning(grid),
    winner = line ? grid[line[0]] : 0;
  const turn = history.length % 2 === 0 ? 1 : 2;
  const done = !!winner || !grid.includes(0);
  const wait = !training && !duo && !done && !study && turn === 2;
  const blocked = study || wait || done || (training && reply?.correct);
  const purple = threats(grid, 1),
    orange = threats(grid, 2);
  const answersNow = training && hint && !reply?.correct ? answers(base, scene.goal) : [];
  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => {
      const reply = opponent(position(moves).grid, depths[rank]);
      if (reply !== -1) write(moves + reply);
    }, 300);
    return () => clearTimeout(timer);
  }, [wait, moves, rank]);
  function pick(n) {
    focus(n);
    report(null);
    signal(false);
  }
  function reset() {
    write('');
    record(null);
    seek(null);
    pick(index);
    show(false);
  }
  function undo() {
    if (!moves || study || training) return;
    const n = duo || moves.length % 2 ? 1 : 2;
    write(moves.slice(0, -n));
    record(null);
  }
  function play(x) {
    if (blocked) return;
    if (training) {
      const info = evaluateMove(base, x);
      if (info) report({ ...info, correct: info[scene.goal] });
      return;
    }
    const next = drop(grid, x, turn);
    if (!next) return;
    const text = moves + x;
    write(text);
    if (!duo && winning(next)) {
      const inputs = [...text].filter((_, i) => !(i % 2)).join('');
      record({ inputs, score: 100 - inputs.length });
    }
  }
  useKeys((e) => {
    if (/^[1-7]$/.test(e.key) && !e.repeat) play(+e.key - 1);
    if (e.code === 'KeyR') reset();
    if (e.code === 'KeyZ') undo();
  });
  const player = (p) => (p === 1 ? t('Fialová', 'Purple') : t('Oranžová', 'Orange'));
  const list = (arr) =>
    arr
      .map((x) => 1 + x)
      .sort()
      .join(', ') || '—';
  const mark = (x) =>
    purple.includes(x) && orange.includes(x)
      ? 'both'
      : purple.includes(x)
        ? 'one'
        : orange.includes(x)
          ? 'two'
          : undefined;
  return (
    <div className="machine connect">
      <div className="toolbar">
        <select
          value={stage}
          aria-label={t('Súper', 'Opponent')}
          onChange={(e) => {
            reset();
            setStage(+e.target.value);
          }}
        >
          <option value="0">{t('Počítač · ľahká', 'CPU · easy')}</option>
          <option value="1">{t('Počítač · stredná', 'CPU · medium')}</option>
          <option value="3">{t('Počítač · ťažká', 'CPU · hard')}</option>
          <option value="2">{t('Dvaja hráči', 'Two players')}</option>
          <option value="4">{t('Taktické úlohy', 'Tactics')}</option>
        </select>
        {!duo && !training && <Record game="flux" t={t} stage={rank} attempt={attempt} />}
        {!training && (
          <button className="secondary right" onClick={reset}>
            <RotateCcw />
            {t('Nová hra', 'New game')}
          </button>
        )}
        {training && (
          <span className="tacticTitle">{t('Fialová je na ťahu', 'Purple to play')}</span>
        )}
      </div>
      <div className="twoPane">
        <div className="gameRack">
          <div className={'flux turn' + turn + (study ? ' studyMove' : '')}>
            {Array.from({ length: 7 }, (_, x) => (
              <Column
                key={x}
                {...{ x, grid, line, last, play, blocked, t }}
                side={turn}
                highlight={answersNow.includes(x)}
                open={(insight && !training) || (training && reply?.correct) ? mark(x) : undefined}
              />
            ))}
          </div>
          <div className="gameSeats">
            <span data-current={turn === 1 && !done && !reply?.correct}>
              <i className="disc d1" />
              {duo ? t('Hráč 1', 'Player 1') : t('Ty', 'You')}
            </span>
            <span data-current={!training && turn === 2 && !done}>
              <i className="disc d2" />
              {duo ? t('Hráč 2', 'Player 2') : t('Počítač', 'CPU')}
            </span>
          </div>
        </div>
        <div className="panel">
          {training ? (
            <Drills
              {...{ t, index, pick, reply, hint }}
              goal={scene.goal}
              reveal={() => signal(!hint)}
            />
          ) : (
            <>
              <div className="yardName">
                {study ? t('Rozbor', 'Analysis') : duo ? t('Dvojhra', 'Versus') : 'Flux Four'} /{' '}
                {t('Ťah', 'Ply')} {history.length}
              </div>
              <h3 role="status">
                {winner
                  ? player(winner) + t(' vyhrala', ' wins')
                  : done
                    ? t('Remíza', 'Draw')
                    : wait
                      ? t('Počítač premýšľa…', 'Thinking…')
                      : t('Na ťahu je ', 'To play · ') + player(turn)}
              </h3>
              {!study && (
                <p>
                  {t(
                    'Klikni na stĺpec alebo stlač 1 až 7. Spoj štyri rovnaké symboly v riadku, stĺpci alebo po uhlopriečke.',
                    'Click a column or press 1 through 7. Line up four matching symbols across, down or diagonally.',
                  )}
                </p>
              )}
              <div className="moveStrip" aria-label={t('Záznam ťahov', 'Move history')}>
                {moves ? (
                  [...moves].map((x, i) => (
                    <button
                      key={i}
                      data-player={1 + (i % 2)}
                      data-future={i >= history.length}
                      aria-label={
                        t('Ťah ', 'Ply ') +
                        (1 + i) +
                        ', ' +
                        t('stĺpec ', 'column ') +
                        (1 + Number(x))
                      }
                      onClick={() => seek(i + 1)}
                    >
                      {1 + Number(x)}
                    </button>
                  ))
                ) : (
                  <span>{t('Tu sa zobrazí priebeh hry.', 'Your game will appear here.')}</span>
                )}
              </div>
              <div className="row">
                {study ? (
                  <>
                    <button
                      className="square"
                      onClick={() => seek(0)}
                      aria-label={t('Začiatok', 'Start position')}
                      disabled={!cursor}
                    >
                      <ChevronFirst />
                    </button>
                    <button
                      className="square"
                      aria-label={t('Predošlý ťah', 'Previous move')}
                      disabled={!cursor}
                      onClick={() => seek(cursor - 1)}
                    >
                      <ChevronLeft />
                    </button>
                    <button
                      className="square"
                      aria-label={t('Ďalší ťah', 'Next move')}
                      disabled={cursor === moves.length}
                      onClick={() => seek(cursor + 1)}
                    >
                      <ChevronRight />
                    </button>
                    <button className="secondary" onClick={() => seek(null)}>
                      {t('Späť do hry', 'Back to game')}
                      <ChevronLast />
                    </button>
                  </>
                ) : (
                  <>
                    <button className="secondary" onClick={undo} disabled={!moves}>
                      <Undo2 />
                      {t('Späť', 'Undo')}
                    </button>
                    <button
                      className="secondary"
                      disabled={!moves}
                      onClick={() => seek(moves.length)}
                    >
                      <Scan />
                      {t('Rozobrať', 'Review')}
                    </button>
                  </>
                )}
              </div>
              <button className="subtle" aria-pressed={insight} onClick={() => show(!insight)}>
                <Lightbulb />
                {t('Víťazné stĺpce', 'Winning columns')}
              </button>
              {insight && (
                <div className="threats">
                  <p>
                    {t(
                      'Kde sa dá v aktuálnej pozícii vyhrať jediným ťahom?',
                      'Which columns win in one move from this position?',
                    )}
                  </p>
                  <span>
                    <i className="disc d1" />
                    {player(1)} · {list(purple)}
                  </span>
                  <span>
                    <i className="disc d2" />
                    {player(2)} · {list(orange)}
                  </span>
                </div>
              )}
              {!moves && (
                <button
                  className="subtle"
                  onClick={() => {
                    reset();
                    setStage(4);
                  }}
                >
                  {t('Vyskúšaj 12 taktických úloh', 'Try 12 tactical puzzles')} →
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

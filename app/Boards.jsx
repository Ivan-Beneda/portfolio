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
  ChevronFirst,
  Box,
  Route,
} from 'lucide-react';
import { alternatives, blueprint, readMoves, exercises } from '../lib/level-options.ts';
import { godotPackage } from '../lib/level-export.ts';
import { Warehouse, PlanMark, Miniature, PenRoute, Distances } from './YardPlans.jsx';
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
function Tiles({
  t,
  code,
  tap,
  edit = false,
  ghost = false,
  shade,
  blocked,
  model,
  facing,
  field,
  numbers,
}) {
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
        const dist = field?.[i];
        const dock = numbers?.targets.indexOf(i) ?? -1;
        const crate = numbers?.boxes.indexOf(i) ?? -1;
        const marked = shade?.has(i) || (field && dist < 0 && tile !== 'X'),
          hot = blocked?.has(i);
        const tag = [crate >= 0 ? String(crate + 1) : '', dock >= 0 ? 'ABC'[dock] : ''].join('');
        const markText =
          field && tile !== 'X'
            ? [dist < 0 ? '×' : String(dist), tag].filter(Boolean).join(' ')
            : '';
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
              (markText ? markText + ' · ' : '') +
              symbols(t)[tile] +
              ' ' +
              ((i % 7) + 1) +
              ', ' +
              (Math.floor(i / 7) + 1) +
              (field && dist >= 0 ? t(' · dolná hranica ', ' · minimum ') + dist : '') +
              (hot
                ? t(' · zablokovaná', ' · stuck')
                : marked
                  ? field
                    ? t(' · cieľ nedostupný', ' · target unreachable')
                    : t(' · slepé pole', ' · dead square')
                  : '')
            }
            onFocus={() => place(i)}
            onPointerDown={(e) => press(e, i)}
            onClick={(e) => {
              if (!edit) tap(i);
              else if (!e.detail) tap([i]);
            }}
          >
            {model ? (
              <Miniature tile={tile} edge={border(i)} facing={facing} />
            ) : (
              <PlanMark tile={tile} />
            )}
            {marked && (
              <span className="kitCross" aria-hidden="true">
                ×
              </span>
            )}
            {field && dist >= 0 && (
              <b className="kitLength" aria-hidden="true">
                {dist}
              </b>
            )}
            {numbers && (dock >= 0 || crate >= 0) && ' '}
            {numbers && (dock >= 0 || crate >= 0) && (
              <span className="kitIndex" aria-hidden="true">
                {crate >= 0 ? crate + 1 : ''}
                {dock >= 0 ? 'ABC'[dock] : ''}
              </span>
            )}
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
    [future, restore] = useState([]);
  const [report, tell] = useState(''),
    [choice, pick] = useState(0),
    [analysis, solveMap] = useState(null);
  const [playing, animate] = useState(false),
    [cursor, seek] = useState(0),
    [marks, shade] = useState(false);
  const [lens, focus] = useState(-1),
    [showProof, review] = useState(false),
    [model, setModel] = useState(false);
  const [loadingArt, markLoading] = useState(false);
  const images = useRef(null),
    viewRequest = useRef(0);
  function prepareModel() {
    if (!images.current) {
      images.current = Promise.all(
        ['classic', 'pieces'].map(async (name) => {
          const img = new Image();
          img.src = '/freight/' + name + '.webp';
          await img.decode();
          return img;
        }),
      ).catch(() => {
        images.current = null;
        return null;
      });
    }
    return images.current;
  }
  const artUnavailable = t(
    'Grafiku sa nepodarilo načítať. Môžeš ďalej kresliť na pôdoryse alebo znovu otvoriť maketu.',
    'The model art did not load. Keep editing the plan or try the model again.',
  );
  async function render(enabled) {
    const n = ++viewRequest.current;
    markLoading(enabled);
    if (!enabled) {
      setModel(false);
      return;
    }
    const files = await prepareModel();
    if (n !== viewRequest.current) return;
    markLoading(false);
    if (!files) {
      setModel(false);
      tell(artUnavailable);
      return;
    }
    tell((old) => (old === artUnavailable ? '' : old));
    setModel(true);
  }
  const [line, write] = useState(''),
    [note, remark] = useState(''),
    [busy, working] = useState(false),
    [tempo, speed] = useState(360);
  const rev = useRef(0),
    request = useRef(0),
    board = useRef(null);
  const parsed = useMemo(() => decode(code), [code]);
  const survey = useMemo(() => (parsed ? blueprint(parsed) : null), [parsed]);
  const stuck = useMemo(() => deadCells(code), [code]);
  const counts = [/[pP]/g, /[bB]/g, /[oBP]/g].map((r) => code.match(r)?.length ?? 0);
  const result = analysis?.routes[choice] ?? null;
  const display = result?.frames[cursor] || code;
  const face = cursor && result ? 'URDL'.indexOf(result.solution[cursor - 1].toUpperCase()) : 2;
  const transient = cursor > 0 || playing;
  const field = lens >= 0 && survey ? survey.zones[lens] : null;
  const currentExercise = exercises.find((e) => e.map === code);
  const regular = levels.indexOf(code);
  const alt = analysis?.routes.filter((r) => !r.custom).at(-1);
  const second = choice === 0 ? alt : analysis?.routes[0];
  const count = analysis?.routes.length || 0;
  const player = display.search(/[pP]/);
  const position = (pos) => (pos % 7) + 1 + ', ' + (Math.floor(pos / 7) + 1);
  const badge =
    regular >= 0
      ? String(regular + 1).padStart(2, '0')
      : currentExercise
        ? String(17 + exercises.indexOf(currentExercise))
        : t('Tvoj', 'Yours');
  const prompt = t(
    'Pridaj jedného hráča, jednu až tri debny a rovnaký počet cieľov.',
    'Place one player, one to three crates and matching targets.',
  );

  function stop() {
    animate(false);
    seek(0);
  }
  function changeLayer(index) {
    stop();
    render(false);
    focus(index);
    if (index >= 0) {
      shade(false);
      if (board.current && board.current.getBoundingClientRect().bottom < 100)
        board.current.scrollIntoView({ block: 'center' });
    }
  }
  function select(index) {
    request.current++;
    working(false);
    stop();
    focus(-1);
    pick(index);
    remark('');
  }
  function replace(next, switching = false) {
    stop();
    if (next === code) return;
    if (!switching) {
      history((h) => [...h.slice(-63), code]);
      restore([]);
    }
    rev.current++;
    request.current++;
    solveMap(null);
    tell('');
    pick(0);
    focus(-1);
    remark('');
    write('');
    working(false);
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
  function paint(cells) {
    replace(paintCells(code, cells, tool));
  }
  function diagnose(plan) {
    const prefix = t('Mapa nemá riešenie. ', 'No solution. ');
    if (plan.reason === 'dead')
      return (
        prefix +
        t(
          'Debna sa zo slepého poľa nedostane na cieľ. Skontroluj pole ',
          'A crate on a dead square cannot reach a target. Check ',
        ) +
        position(plan.survey.dead[0]) +
        '.'
      );
    if (plan.reason === 'conflict')
      return (
        prefix +
        t(
          'Niektoré debny potrebujú ten istý cieľ. Pozri si tabuľku dosahu.',
          'Some crates compete for the same target. See the reachability table.',
        )
      );
    return (
      prefix +
      t(
        'Debny sa navzájom blokujú alebo sa hráč nedostane za debnu.',
        'Crates block each other or the player cannot get behind a crate.',
      )
    );
  }
  function inspect(level, localPlan, path) {
    const base = decode(level);
    if (
      path !== undefined &&
      (path?.length ?? null) !== (localPlan.routes[0]?.path.length ?? null)
    ) {
      tell(
        t(
          'Výpočty sa nezhodli. Znova skontroluj mapu.',
          'The two checks disagree. Validate the map again.',
        ),
      );
      return;
    }
    if (!localPlan.routes.length) {
      if (localPlan.reason === 'dead') shade(true);
      review(true);
      render(false);
      tell(diagnose(localPlan));
      return;
    }
    const routes = localPlan.routes.map(({ path }) => trace(base, path));
    solveMap({ routes });
    tell(
      t(
        'Počet krokov najkratšej trasy je ' + routes[0].solution.length + '.',
        'Shortest solution in ' + routes[0].solution.length + ' moves.',
      ),
    );
  }
  async function check() {
    const n = ++rev.current;
    request.current++;
    working(false);
    select(0);
    solveMap(null);
    if (!parsed) return tell(prompt);
    if (solved(parsed))
      return tell(t('Všetky debny sú už v cieli.', 'All crates are already on targets.'));
    tell(t('Overujem mapu…', 'Checking the map…'));
    const plans = alternatives(parsed);
    const p = await solve(code);
    if (n === rev.current) inspect(code, plans, p);
  }
  function switchMap(next) {
    if (!decode(next)) return;
    prepareModel();
    replace(next);
    choose('X');
    shade(false);
    review(false);
    select(0);
    solveMap(null);
    render(false);
    rev.current++;
    inspect(next, alternatives(decode(next)));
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
  function play() {
    if (cursor === result.solution.length) seek(0);
    focus(-1);
    animate(!playing);
  }
  function jump(index) {
    animate(false);
    focus(-1);
    seek(Math.max(0, Math.min(index, result.solution.length)));
  }
  function importRoute() {
    const path = parsed && readMoves(parsed, line);
    if (!path) {
      remark(
        t(
          'Skontroluj smer, veľké písmená posunov a posledný ťah. Mapa ani trasy sa nezmenili.',
          'Check directions, uppercase pushes and the final move. The map and recordings are intact.',
        ),
      );
      return;
    }
    let routes = analysis.routes.slice();
    const recorded = trace(parsed, path);
    let at = routes.findIndex((r) => r.solution === recorded.solution);
    if (at < 0) {
      if (routes.at(-1).custom) routes.pop();
      at = routes.length;
      routes.push({ ...recorded, custom: true });
    }
    select(at);
    solveMap({ routes });
    remark(
      t(
        'Trasa je platná. Prehraj ju záznamníkom pod mapou.',
        'Valid route. Use playback below the plan.',
      ),
    );
  }
  async function exportProject() {
    const n = ++request.current;
    working(true);
    remark(t('Pripravujem scénu…', 'Preparing the scene…'));
    try {
      const data = await godotPackage(
        code,
        analysis.routes.map((r) => r.solution),
        choice,
        en,
      );
      if (n !== request.current) return;
      download(data, 'Crate-Trail-Godot.zip', 'application/zip');
      remark(
        t(
          'Rozbaľ ZIP, v Godote 4.7 otvor project.godot a stlač F5.',
          'Unzip, import project.godot into Godot 4.7 and press F5.',
        ),
      );
    } catch {
      if (n === request.current)
        remark(
          t(
            'Nepodarilo sa overiť súbory pre Godot. Skontroluj pripojenie a skús to znova.',
            'Could not verify the Godot files. Check your connection and try again.',
          ),
        );
    } finally {
      if (n === request.current) working(false);
    }
  }
  useEffect(() => {
    if (!playing || !result) return;
    if (cursor >= result.solution.length) {
      animate(false);
      return;
    }
    const timer = setTimeout(() => seek(cursor + 1), tempo);
    return () => clearTimeout(timer);
  }, [cursor, playing, result, tempo]);
  useEffect(
    () => () => {
      request.current++;
      rev.current++;
      viewRequest.current++;
    },
    [],
  );
  function keys(e) {
    if (e.target.matches('input,select,textarea') || e.defaultPrevented) return;
    if (e.key === 'Escape' && (transient || lens >= 0)) {
      stop();
      focus(-1);
      e.preventDefault();
    }
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'z' || k === 'y') {
      e.preventDefault();
      if (k === 'y' || e.shiftKey) redo();
      else undo();
    }
  }
  const last = result?.solution.length;
  const selectedTitle = currentExercise
    ? en
      ? currentExercise.en
      : currentExercise.sk
    : regular >= 0
      ? levelName(t, regular)
      : t('Vlastná mapa', 'Custom map');
  const explain =
    survey && counts[2] && lens >= 0
      ? t('Vzdialenosť k cieľu ', 'Push distance to ') + 'ABC'[lens]
      : marks
        ? t('Slepé polia', 'Dead squares')
        : result
          ? t('Riešenie ', 'Route ') + (choice + 1) + ' / ' + count
          : t('Mriežka 7 × 7', '7 × 7 grid');
  return (
    <div className="machine drafts levelKit" onKeyDown={keys}>
      <header className="kitHeader">
        <Warehouse />
        <div className="kitTitle">
          <small>
            {t('VÝKRES', 'DRAWING')} {badge} · CRATE TRAIL
          </small>
          <h3>{selectedTitle}</h3>
        </div>
        <div className="kitExamples">
          <select
            value=""
            onChange={(e) => {
              const v = e.target.value;
              if (v)
                switchMap(
                  v.startsWith('#') ? levels[+v.slice(1)] : exercises.find((x) => x.key === v).map,
                );
            }}
            aria-label={t('Vybrať mapu', 'Choose a map')}
          >
            <option value="" disabled>
              {t('Vybrať mapu', 'Choose a map')}
            </option>
            <optgroup label={t('Pokusy', 'Experiments')}>
              {exercises.map((x, i) => (
                <option key={x.key} value={x.key}>
                  {i + 17} · {en ? x.en : x.sk}
                </option>
              ))}
            </optgroup>
            <optgroup label={t('Sklady', 'Depots')}>
              {levels.map((x, i) => (
                <option key={x} value={'#' + i}>
                  {levelName(t, i)}
                </option>
              ))}
            </optgroup>
          </select>
          <button className="kitExample" onClick={() => switchMap(exercises[0].map)}>
            <Route aria-hidden="true" />
            {t('Skúsiť štyri trasy', 'Try four routes')}
          </button>
        </div>
      </header>
      <div className="kitTools">
        <div>
          <button disabled={!past.length} onClick={undo} title="Ctrl + Z">
            <Undo2 />
            {t('Späť', 'Undo')}
          </button>
          <button
            disabled={!future.length}
            onClick={redo}
            aria-label={t('Obnoviť', 'Redo')}
            title="Ctrl + Y"
          >
            <Redo2 />
          </button>
          <button onClick={() => replace(levels[0].replace(/[opb]/g, '_'))}>
            {t('Prázdna mapa', 'Blank map')}
          </button>
        </div>
        <div>
          <button onClick={open}>
            <FolderOpen />
            {t('Otvoriť', 'Load')}
          </button>
          <button
            onClick={() =>
              tell(
                parsed && save('map', code)
                  ? t('Mapa uložená v prehliadači.', 'Saved in this browser.')
                  : parsed
                    ? t(
                        'Uloženie zlyhalo. Stiahni si XSB.',
                        'Storage unavailable. Download XSB instead.',
                      )
                    : prompt,
              )
            }
          >
            <Save />
            {t('Uložiť', 'Save')}
          </button>
        </div>
        <div>
          <label className="kitImport">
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
            disabled={!parsed}
            aria-label={t('Export mapy XSB', 'Export XSB map')}
            onClick={() => download(toXSB(code), 'crate-trail.xsb')}
          >
            <Download /> XSB
          </button>
        </div>
      </div>
      <div className="kitWorkbench">
        <div className="kitPlate" ref={board}>
          <div className="kitPlateHeader">
            <div>
              <button aria-pressed={!model} onClick={() => render(false)}>
                {t('Pôdorys', 'Plan')}
              </button>
              <button
                aria-pressed={model}
                aria-busy={loadingArt}
                onPointerEnter={prepareModel}
                onFocus={prepareModel}
                onClick={() => {
                  render(true);
                  focus(-1);
                }}
              >
                {loadingArt ? t('Načítavam…', 'Loading…') : t('Maketa', 'Model')}
              </button>
            </div>
            <div>
              <button
                aria-pressed={marks}
                onClick={() => {
                  focus(-1);
                  shade(!marks);
                }}
              >
                <Scan />
                {t('Slepé polia', 'Dead squares')}
              </button>
              <button
                aria-label={t('Otočiť mapu', 'Rotate map')}
                title={t('Otočiť mapu', 'Rotate map')}
                onClick={() => replace(rotateMap(code))}
              >
                <RotateCw />
              </button>
              <button
                aria-label={t('Preklopiť mapu', 'Mirror map')}
                title={t('Preklopiť mapu', 'Mirror map')}
                onClick={() => replace(reflect(code))}
              >
                <FlipHorizontal />
              </button>
            </div>
          </div>
          <div className={'kitBoard' + (model ? ' kitModel' : '')}>
            {!model && (
              <>
                <span className="kitAxis kitAxisX">
                  {Array.from({ length: 7 }, (_, i) => (
                    <b key={i}>{i + 1}</b>
                  ))}
                </span>
                <span className="kitAxis kitAxisY">
                  {Array.from({ length: 7 }, (_, i) => (
                    <b key={i}>{i + 1}</b>
                  ))}
                </span>
              </>
            )}
            <Tiles
              t={t}
              code={display}
              edit
              tap={paint}
              ghost={transient}
              shade={marks && counts[2] ? stuck : null}
              model={model}
              facing={face}
              field={field}
              numbers={lens >= 0 ? parsed : null}
            />
            {result && !model && !field && <PenRoute result={result} cursor={cursor} />}
          </div>
          <div className="kitLegend" data-result={!!result}>
            {result && count > 1 && !field ? (
              <select
                aria-label={t('Trasa na mape', 'Route on plan')}
                value={choice}
                onChange={(e) => select(+e.target.value)}
              >
                {analysis.routes.map((row, i) => (
                  <option key={row.solution} value={i}>
                    {t('Trasa ', 'Route ') +
                      (i + 1) +
                      ' · ' +
                      row.solution.length +
                      ' / ' +
                      row.pushes}
                  </option>
                ))}
              </select>
            ) : (
              <span>{explain}</span>
            )}
            {transient ? (
              <button
                className="kitReturn"
                onClick={stop}
                aria-label={t('Kresliť · späť ku kresleniu', 'Draw · back to drawing')}
                title={t('Späť ku kresleniu', 'Back to drawing') + ' (Esc)'}
              >
                <SquarePen />
                {t('Kresliť', 'Draw')}
              </button>
            ) : field ? (
              <button className="kitReturn" onClick={() => focus(-1)}>
                {t('Zavrieť', 'Close')}
              </button>
            ) : (
              <span>
                {player >= 0
                  ? t('Hráč ', 'Player ') + position(player)
                  : t('Chýba hráč', 'Player missing')}
              </span>
            )}
          </div>
          {result ? (
            <div className="kitPlayer">
              <button aria-label={t('Na začiatok', 'Rewind')} onClick={stop}>
                <ChevronFirst />
              </button>
              <button
                aria-label={t('Predošlý krok', 'Previous step')}
                onClick={() => jump(cursor - 1)}
                disabled={cursor === 0}
              >
                <ChevronLeft />
              </button>
              <button
                className="kitPlay"
                aria-label={playing ? t('Pauza', 'Pause') : t('Prehrať riešenie', 'Play solution')}
                onClick={play}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button
                aria-label={t('Ďalší krok', 'Next step')}
                onClick={() => jump(cursor + 1)}
                disabled={cursor === last}
              >
                <ChevronRight />
              </button>
              <input
                type="range"
                min={0}
                max={last}
                value={cursor}
                aria-label={t('Krok riešenia', 'Solution step')}
                onChange={(e) => jump(+e.target.value)}
              />
              <span>
                {cursor}/{last}
              </span>
              <select
                aria-label={t('Rýchlosť prehrávania', 'Playback speed')}
                value={tempo}
                onChange={(e) => speed(+e.target.value)}
              >
                <option value="720">½×</option>
                <option value="360">1×</option>
                <option value="180">2×</option>
              </select>
            </div>
          ) : (
            <p className="kitCoach">
              {t(
                'Vyber diel. Nakresli ho ťahom, kliknutím alebo šípkami a medzerníkom.',
                'Pick a tile. Paint by dragging, clicking or using the arrows and Space.',
              )}
            </p>
          )}
        </div>
        <div className="kitLedger">
          <div className="kitColumn">
            <div className="kitHeading">
              <h4>{t('Dielce', 'Tiles')}</h4>
              <small>
                {t('Štetec', 'Brush')} · {symbols(t)[tool]}
              </small>
            </div>
            <div className="brushes kitPalette">
              {Object.entries(symbols(t)).map(([k, name]) => (
                <button
                  key={k}
                  aria-pressed={tool === k}
                  onClick={() => {
                    stop();
                    choose(k);
                  }}
                >
                  <PlanMark tile={k} small />
                  {name}
                </button>
              ))}
            </div>
            <div className="kitTotals">
              {[t('Hráč', 'Player'), t('Debny', 'Crates'), t('Ciele', 'Targets')].map(
                (label, i) => (
                  <span
                    key={i}
                    data-error={
                      i === 0
                        ? counts[0] !== 1
                        : counts[1] !== counts[2] || counts[i] < 1 || counts[i] > 3
                    }
                  >
                    {label} <b>{counts[i]}</b>
                  </span>
                ),
              )}
            </div>
            <button className="kitRun" onClick={check}>
              <Footprints />
              {t('Overiť riešenie', 'Validate map')}
              <ChevronRight />
            </button>
            <div className="notice" role="status">
              {report ||
                t(
                  'Na mape môže byť jeden hráč a najviac tri debny.',
                  'Use one player and up to three crates.',
                )}
            </div>
          </div>
          {result ? (
            <div className="kitColumn kitFindings">
              <div className="kitHeading">
                <h4>{t('Trasy', 'Routes')}</h4>
                <small>
                  {count === 1
                    ? t('Jedna najlepšia možnosť', 'One best option')
                    : t('Vyber trasu', 'Select a route')}
                </small>
              </div>
              <div className="kitChoiceList">
                <div className="kitLabels">
                  <span>№</span>
                  <span>{t('Kroky', 'Moves')}</span>
                  <span>{t('Posuny', 'Pushes')}</span>
                </div>
                {analysis.routes.map((r, i) => (
                  <button key={r.solution} aria-pressed={i === choice} onClick={() => select(i)}>
                    <span>{r.custom ? '✎' : String(i + 1).padStart(2, '0')}</span>
                    {[
                      [
                        'moves',
                        r.solution.length,
                        Math.max(...analysis.routes.map((p) => p.solution.length)),
                      ],
                      ['push', r.pushes, Math.max(...analysis.routes.map((p) => p.pushes))],
                    ].map(([label, value, max]) => (
                      <span key={label} className={'kitMeter ' + label}>
                        <b>{value}</b>
                        <i aria-hidden="true" style={{ '--value': (value / max) * 100 + '%' }} />
                      </span>
                    ))}
                    <span className="sr">
                      {r.custom
                        ? t('Vložená trasa', 'Pasted route')
                        : t('Trasa ', 'Route ') + (i + 1)}
                    </span>
                  </button>
                ))}
              </div>
              {result.custom ? (
                <p>
                  {t(
                    'Vlastný zápis. Trasu možno prejsť až do cieľa.',
                    'Your recording reaches the final target.',
                  )}
                </p>
              ) : (
                second !== result &&
                !second.custom && (
                  <p>
                    {choice === 0
                      ? t('Oproti trase s najmenej posunmi', 'Compared with fewest pushes')
                      : t('Oproti najkratšej trase', 'Compared with the shortest route')}
                    <br />
                    {t('Kroky ', 'Moves ')}
                    {(choice === 0 ? '−' : '+') +
                      Math.abs(second.solution.length - result.solution.length)}
                    {' · '}
                    {t('Posuny ', 'Pushes ')}
                    {(choice === 0 ? '+' : '−') + Math.abs(result.pushes - second.pushes)}
                  </p>
                )
              )}
              <code className="kitCode" aria-label="LURD">
                <b>{result.solution.slice(0, cursor)}</b>
                <mark>{result.solution[cursor]}</mark>
                {result.solution.slice(cursor + 1)}
              </code>
            </div>
          ) : (
            <div className="kitColumn kitTry">
              <h4>{t('Ktorá trasa je lepšia?', 'Which route is better?')}</h4>
              <p>
                {t(
                  'Na mape Rozcestie treba presunúť tri debny. Porovnaj najkratšiu cestu s tou, pri ktorej ich potlačíš len trikrát.',
                  'Crossroads has three crates. Compare the shortest route with one that needs just three pushes.',
                )}
              </p>
              <button onClick={() => switchMap(exercises[0].map)}>
                {t('Otvoriť Rozcestie', 'Open Crossroads')}
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
      {result && (
        <div className="kitSends">
          <a href={route('crates', en, code)}>
            <Play />
            {t('Hrať', 'Play')}
          </a>
          <Share t={t} path={route('crates', en, code)} />
          <button onClick={() => download(result.solution + '\n', 'solution.lurd')}>
            <Download /> LURD
          </button>
          <button className="kitPack" disabled={busy} onClick={exportProject}>
            <Box />
            {busy ? t('Balím…', 'Packing…') : t('Projekt pre Godot', 'Godot project')}
            <span>ZIP</span>
          </button>
        </div>
      )}
      {note && (
        <div role="status" className="kitFeedback">
          {note}
        </div>
      )}
      {survey && (
        <details
          className="kitFold"
          open={showProof}
          onToggle={(e) => {
            review(e.currentTarget.open);
            if (!e.currentTarget.open) focus(-1);
          }}
        >
          <summary>
            {t('Dosah cieľov', 'Target reachability')}
            <span>
              {survey.minimum === null
                ? t('Konflikt', 'Conflict')
                : t('Dolná hranica posunov ', 'Push lower bound ') + survey.minimum}
            </span>
          </summary>
          <Distances survey={survey} focus={lens} change={changeLayer} t={t} />
        </details>
      )}
      <details className="kitFold">
        <summary>{t('Ako čítať mapu a riešenie', 'Reading maps and solutions')}</summary>
        <div className="kitGuide">
          <p>
            {t(
              'Šrafované polia sú steny. Krížik označí miesto, z ktorého debnu nedostaneš na žiadny cieľ ani v prázdnom sklade. Horný ľavý roh je 1, 1.',
              'Hatching indicates a wall. A cross marks a square where a crate cannot reach any target, even on an empty board. The top left corner is 1, 1.',
            )}
          </p>
          <p>
            {t(
              'Posun debny sa počíta aj ako krok. Porovnanie vynechá trasu, ak existuje iná s rovnakým alebo menším počtom krokov aj posunov. Pre každú dvojicu čísel ukáže jeden príklad.',
              'A push also counts as a move. The list omits a route if another needs no more moves or pushes. Each distinct pair of counts has a single example.',
            )}
          </p>
          <p>
            {t(
              'XSB obsahuje jednu uzavretú mapu 7 × 7. V zázname LURD sú malé písmená kroky a veľké posuny debny. L je vľavo, U hore, R vpravo a D dole.',
              'XSB contains one enclosed 7 × 7 map. In LURD notation lowercase letters mark walks and capitals mark crate pushes. L is left, U up, R right and D down.',
            )}
          </p>
          <p>
            {t(
              'ZIP obsahuje zdrojový projekt pre Godot 4.7. Rozbaľ ho, otvor project.godot a stlač F5. V hre ovládaš pohyb šípkami a medzerníkom spustíš vybranú trasu.',
              'The ZIP contains a Godot 4.7 source project. Extract it, import project.godot and press F5. Use arrows to move and Space to watch the selected recording.',
            )}
          </p>
          {result && (
            <div className="kitPaste">
              <label>
                {t('Vlastná trasa v zápise LURD', 'Your own LURD recording')}
                <input
                  value={line}
                  type="text"
                  maxLength={1024}
                  onChange={(e) => write(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  placeholder={result.solution.slice(0, 42)}
                />
              </label>
              <button onClick={importRoute}>{t('Overiť zápis', 'Check recording')}</button>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}

export { Flux } from './Podium.jsx';

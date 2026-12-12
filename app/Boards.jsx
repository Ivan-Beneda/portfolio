'use client';
import { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { levels, decode, move, solved, encode, shortest, offsets } from '../lib/crates.ts';
import { drop, opponent, winning, empty } from '../lib/flux.ts';
import { post, Record, Share, route, save, get, useKeys } from './ui.jsx';

const dirNames = (t) => [t('Hore', 'Up'), t('Vpravo', 'Right'), t('Dole', 'Down'), t('Vľavo', 'Left')];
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

function Tiles({ t, code, tap, edit = false }) {
  return (
    <div className="tiles">
      {Array.from(code, (tile, i) => (
        <button
          type="button"
          className={'tile tile-' + tile}
          key={i}
          disabled={edit && (i % 7 === 0 || i % 7 === 6 || i < 7 || i > 41)}
          aria-label={symbols(t)[tile] + ' ' + ((i % 7) + 1) + ', ' + (Math.floor(i / 7) + 1)}
          onClick={() => tap(i)}
        >
          <i />
        </button>
      ))}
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
export function Crates({ t, en, map }) {
  const [stage, setStage] = useState(0),
    [custom, setCustom] = useState(map && decode(map) ? map : null);
  const code = custom || levels[stage];
  const [path, setPath] = useState(''),
    [hint, suggest] = useState(''),
    [attempt, record] = useState(null);
  const rev = useRef(0);
  let board = decode(code);
  for (const d of path) board = move(board, Number(d));
  const win = solved(board);
  function put(next) {
    rev.current++;
    suggest('');
    setPath(next);
    record(null);
  }
  function reset() {
    put('');
  }
  function step(d) {
    if (win) return;
    const next = move(board, d);
    if (!next) {
      suggest(t('Tu sa nedá prejsť.', 'That move is blocked.'));
      return;
    }
    const input = path + d;
    put(input);
    if (!custom && solved(next) && input.length <= 999)
      record({ inputs: input, score: 1000 - input.length });
  }
  useKeys((e) => {
    const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.code);
    if (d >= 0) {
      e.preventDefault();
      step(d);
    }
    if (e.code === 'KeyR') reset();
    if (e.code === 'KeyZ') put(path.slice(0, -1));
  });
  async function ask() {
    const n = ++rev.current;
    suggest('…');
    const p = await solve(encode(board));
    if (n !== rev.current) return;
    suggest(
      p === null
        ? t('Slepá ulička. Vráť ťah.', 'Dead end. Undo a move.')
        : dirNames(t)[+p[0]] + ' · ' + t('Zostáva', 'Remaining') + ' ' + p.length,
    );
  }
  function change(i) {
    reset();
    setCustom(null);
    setStage(i);
  }
  return (
    <div className="machine">
      <div className="toolbar">
        <select
          aria-label={t('Úroveň', 'Level')}
          value={custom ? -1 : stage}
          onChange={(e) => change(+e.target.value)}
        >
          {custom && <option value="-1">{t('Vlastná mapa', 'Custom map')}</option>}
          {levels.map((_, i) => (
            <option value={i} key={i}>
              {t('Úroveň', 'Level')} {i + 1}
            </option>
          ))}
        </select>
        {!custom && <Record game="crates" stage={stage} attempt={attempt} t={t} />}
        <a className="secondary right" href={route('editor', en, code)}>
          <SquarePen />
          {t('Upraviť mapu', 'Edit map')}
        </a>
      </div>
      <div className="twoPane">
        <Tiles
          t={t}
          code={encode(board)}
          tap={(i) => {
            const d = offsets.indexOf(i - board.player);
            if (d >= 0) step(d);
          }}
        />
        <div className="panel">
          <h3 aria-live="polite">
            {win ? t('Hotovo!', 'Solved!') : t('Presuň debny', 'Move the boxes')}
          </h3>
          <p>
            {t(
              'Dotlač všetky debny na zlaté body. Použi šípky alebo ťukni na susedné políčko.',
              'Push every crate onto a golden spot. Use the arrow keys or tap an adjacent cell.',
            )}
          </p>
          <div className="count">
            {t('Ťahy', 'Moves')} <b>{path.length}</b>
          </div>
          {win && !custom && stage < levels.length - 1 ? (
            <button className="primary" onClick={() => change(stage + 1)}>
              {t('Ďalšia úroveň', 'Next level')}
            </button>
          ) : (
            <div className="dpad">
              {icons.map((Icon, i) => (
                <button
                  key={i}
                  className={'square dir' + i}
                  aria-label={dirNames(t)[i]}
                  disabled={win}
                  onClick={() => step(i)}
                >
                  <Icon />
                </button>
              ))}
            </div>
          )}
          <div className="row">
            <button className="secondary" disabled={!path} onClick={() => put(path.slice(0, -1))}>
              <Undo2 />
              {t('Späť', 'Undo')}
            </button>
            <button className="secondary" onClick={reset}>
              <RotateCcw />
              {t('Znova', 'Reset')}
            </button>
          </div>
          {!win && (
            <button className="subtle" onClick={ask}>
              <Lightbulb />
              {t('Nápoveda', 'Hint')}
            </button>
          )}
          <div className="notice" role="status">
            {hint}
          </div>
        </div>
      </div>
    </div>
  );
}
export function Editor({ t, en, map }) {
  const [code, set] = useState(decode(map) ? map : levels[1]);
  const [tool, choose] = useState('X'),
    [history, past] = useState([]),
    [report, tell] = useState(''),
    [valid, allow] = useState(false);
  const rev = useRef(0);
  function replace(next, undo = false) {
    if (!undo) past((h) => [...h.slice(-63), code]);
    rev.current++;
    allow(false);
    tell('');
    set(next);
  }
  function mark(i) {
    const tiles = [...code];
    if (tool === 'p' || tool === 'P') {
      const player = tiles.findIndex((c) => c === 'p' || c === 'P');
      if (player !== -1) tiles[player] = tiles[player] === 'P' ? 'o' : '_';
    }
    tiles[i] = tool;
    replace(tiles.join(''));
  }
  async function check() {
    const n = ++rev.current;
    const parsed = decode(code);
    if (!parsed) {
      tell(
        t(
          'Pridaj jedného hráča, jednu alebo dve debny a rovnaký počet cieľov.',
          'Place one player, one or two crates and the same number of targets.',
        ),
      );
      return;
    }
    if (solved(parsed)) {
      tell(t('Všetky debny sú už v cieli.', 'All crates are already on targets.'));
      return;
    }
    tell(t('Hľadám cestu…', 'Solving…'));
    const p = await solve(code);
    if (n !== rev.current) return;
    allow(!!p);
    tell(
      p
        ? t(
            'Najkratšie riešenie má ' + p.length + ' ťahov.',
            'Shortest solution in ' + p.length + ' moves.',
          )
        : t('Mapa nemá riešenie. Skontroluj rohy.', 'No solution. Check the corners.'),
    );
  }
  function open() {
    const stored = get('map', null);
    if (decode(stored)) replace(stored);
    else tell(t('Zatiaľ nemáš uloženú mapu.', 'No saved map yet.'));
  }
  return (
    <div className="machine">
      <div className="toolbar">
        <button
          className="secondary"
          disabled={!history.length}
          onClick={() => {
            replace(history.at(-1), true);
            past(history.slice(0, -1));
          }}
        >
          <Undo2 />
          {t('Späť', 'Undo')}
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
              decode(code) && save('map', code)
                ? t('Mapa uložená v prehliadači.', 'Saved in this browser.')
                : t('Skontroluj hráča, debny a ciele.', 'Check player, crates and targets.'),
            )
          }
        >
          <Save />
          {t('Uložiť', 'Save')}
        </button>
      </div>
      <div className="twoPane">
        <Tiles t={t} code={code} tap={mark} edit />
        <div className="panel">
          <h3>{t('Navrhni úroveň', 'Build a level')}</h3>
          <p>
            {t(
              'Vyber prvok a klikni do mapy. Potrebuješ hráča a najviac dve dvojice debien a cieľov.',
              'Pick a tile and click the board. Place one player and up to two crate and target pairs.',
            )}
          </p>
          <div className="brushes">
            {Object.entries(symbols(t)).map(([k, name]) => (
              <button key={k} aria-pressed={tool === k} onClick={() => choose(k)}>
                <i className={'tile tile-' + k}>
                  <i />
                </i>
                {name}
              </button>
            ))}
          </div>
          <button className="primary" onClick={check}>
            {t('Overiť riešenie', 'Validate map')}
          </button>
          <div className="notice" role="status">
            {report}
          </div>
          {valid && (
            <div className="row">
              <a className="secondary" href={route('crates', en, code)}>
                <Play />
                {t('Hrať', 'Play')}
              </a>
              <Share t={t} path={route('crates', en, code)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export function Flux({ t }) {
  const [stage, setStage] = useState(0),
    [inputs, set] = useState(''),
    [grid, paint] = useState(empty),
    [turn, change] = useState(1),
    [attempt, record] = useState(null);
  const line = winning(grid),
    winner = line ? grid[line[0]] : 0,
    done = !!winner || !grid.includes(0),
    duo = stage === 2;
  useEffect(() => {
    if (duo || done || turn !== 2) return;
    const timer = setTimeout(() => {
      paint(drop(grid, opponent(grid, stage + 1), 2));
      change(1);
    }, 320);
    return () => clearTimeout(timer);
  }, [turn, grid, stage, duo, done]);
  function reset() {
    paint(empty());
    set('');
    change(1);
    record(null);
  }
  function play(x) {
    if (done || (turn === 2 && !duo)) return;
    const next = drop(grid, x, turn);
    if (!next) return;
    set(inputs + x);
    paint(next);
    change(3 - turn);
    if (!duo && winning(next)) record({ inputs: inputs + x, score: 99 - inputs.length });
  }
  useKeys((e) => {
    if (/^[1-7]$/.test(e.key) && !e.repeat) play(+e.key - 1);
    if (e.code === 'KeyR') reset();
  });
  const player = (p) => (p === 1 ? t('Fialová', 'Purple') : t('Oranžová', 'Orange'));
  return (
    <div className="machine">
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
          <option value="2">{t('Dvaja hráči', 'Two players')}</option>
        </select>
        {!duo && <Record game="flux" t={t} stage={stage} attempt={attempt} />}
        <button className="secondary right" onClick={reset}>
          <RotateCcw />
          {t('Nová hra', 'New game')}
        </button>
      </div>
      <div className="twoPane">
        <div className={'flux turn' + turn}>
          {Array.from({ length: 7 }, (_, x) => (
            <button
              disabled={done || !!grid[x] || (!duo && turn === 2)}
              key={x}
              onClick={() => play(x)}
              aria-label={t('Stĺpec ', 'Column ') + (x + 1)}
            >
              <span>{x + 1}</span>
              {Array.from({ length: 6 }, (_, y) => {
                let i = y * 7 + x;
                return (
                  <i className={'disc d' + grid[i] + (line?.includes(i) ? ' glowing' : '')} key={y} />
                );
              })}
            </button>
          ))}
        </div>
        <div className="panel">
          <h3 role="status">
            {winner
              ? player(winner) + t(' vyhrala', ' wins')
              : done
                ? t('Remíza', 'Draw')
                : !duo && turn === 2
                  ? t('Počítač premýšľa…', 'Thinking…')
                  : t('Na ťahu je ', 'To play · ') + player(turn)}
          </h3>
          <p>
            {t(
              'Klikni na stĺpec alebo stlač kláves 1 až 7. Spoj štyri žetóny svojej farby v riadku, stĺpci alebo po uhlopriečke.',
              'Click a column or press 1 through 7. Line up four of your pieces horizontally, vertically or diagonally.',
            )}
          </p>
          <div className="row">
            <i className="disc d1" />
            {duo ? t('Hráč 1', 'Player 1') : t('Ty', 'You')} <i className="disc d2" />
            {duo ? t('Hráč 2', 'Player 2') : t('Počítač', 'CPU')}
          </div>
        </div>
      </div>
    </div>
  );
}

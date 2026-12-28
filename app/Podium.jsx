'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Undo2,
  Dices,
  Flag,
  Scan,
  X,
  RotateCcw,
  ChevronFirst,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Trophy,
  GitBranch,
} from 'lucide-react';
import {
  answers,
  depths,
  drills,
  drop,
  evaluateMove,
  opponent,
  position,
  threats,
  winning,
} from '../lib/flux.ts';
import { rival, halls, paths, defence, plays, season } from '../lib/podium.ts';
import { call, Crest, Vane, Racetrack, Table, HallStrip } from './Arena.jsx';
import { get, save, useKeys, Record } from './ui.jsx';

const defaults = { sound: true, quiet: false, contrast: false };
function preferences() {
  const p = get('flux.prefs.1', defaults);
  return Object.fromEntries(
    Object.keys(defaults).map((k) => [k, typeof p?.[k] === 'boolean' ? p[k] : defaults[k]]),
  );
}
function Drills({ t, index, pick, goal, reply, hint, reveal, stamps }) {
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
      <div className="f4-topline">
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
      <div className="f4-actions">
        {reply?.correct ? (
          <button className="f4-accent" onClick={() => pick((index + 1) % drills.length)}>
            {index === drills.length - 1
              ? t('Od začiatku', 'Start over')
              : t('Ďalšia úloha', 'Next puzzle')}
            <ChevronRight />
          </button>
        ) : (
          <button onClick={reveal} aria-pressed={hint}>
            <Lightbulb />
            {t('Nápoveda', 'Hint')}
          </button>
        )}
        {reply && <button onClick={() => pick(index)}>{t('Zopakovať', 'Retry')}</button>}
      </div>
      <div className="f4-stamps">
        {drills.map((d, i) => (
          <button
            data-pass={stamps[i] === '1'}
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

function Recap({ t, moves, first, where, seek, auto, playback, branch, tryLine, alt, stepAlt }) {
  const strip = useRef(null);
  const review = where !== null;
  const timeline = branch ? moves.slice(0, where) + alt : moves;
  const to = branch ? timeline.length : (where ?? timeline.length);
  useEffect(() => {
    if (!strip.current) return;
    const target = strip.current.children[Math.max(0, to - 1)];
    if (target)
      strip.current.scrollLeft = Math.max(
        0,
        target.offsetLeft - strip.current.clientWidth + target.clientWidth + 18,
      );
  }, [to]);
  return (
    <>
      <div className="f4-ribbon" ref={strip} aria-label={t('Záznam ťahov', 'Move history')}>
        {timeline ? (
          [...timeline].map((x, i) => (
            <button
              type="button"
              key={i}
              data-player={1 + (i % 2)}
              data-future={i >= to}
              aria-current={i === to - 1 ? 'step' : undefined}
              data-test={branch && i >= where}
              data-seed={i < first}
              disabled={branch}
              aria-label={t('Ťah ', 'Ply ') + (i + 1) + t(', stĺpec ', ', column ') + (+x + 1)}
              onClick={() => seek(i + 1)}
            >
              {+x + 1}
            </button>
          ))
        ) : (
          <span>{t('Tu sa zobrazí záznam ťahov.', 'Your game will appear here.')}</span>
        )}
      </div>
      {review && (
        <div className="f4-actions">
          {branch ? (
            <>
              <button disabled={!alt} onClick={stepAlt}>
                <Undo2 />
                {t('Späť', 'Undo')}
              </button>
              <button onClick={() => tryLine(false)}>
                <X />
                {t('Zahodiť variant', 'Discard variation')}
              </button>
            </>
          ) : (
            <>
              <button
                aria-label={t('Začiatok', 'Start position')}
                disabled={!where}
                onClick={() => seek(0)}
              >
                <ChevronFirst />
              </button>
              <button
                aria-label={t('Predošlý ťah', 'Previous move')}
                disabled={!where}
                onClick={() => seek(where - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label={auto ? t('Pozastaviť', 'Pause') : t('Prehrať', 'Play')}
                aria-pressed={auto}
                onClick={playback}
              >
                {auto ? <Pause /> : <Play />}
              </button>
              <button
                aria-label={t('Ďalší ťah', 'Next move')}
                disabled={where === moves.length}
                onClick={() => seek(where + 1)}
              >
                <ChevronRight />
              </button>
              <button
                onClick={() => tryLine(true)}
                disabled={where === moves.length && !!winning(position(moves).grid)}
              >
                <GitBranch />
                {t('Skúsiť variant', 'Try a variation')}
              </button>
            </>
          )}
          <button className="f4-accent" onClick={() => seek(null)}>
            {t('Späť do hry', 'Back to game')}
          </button>
        </div>
      )}
    </>
  );
}
export function Flux({ t }) {
  const [stage, setStage] = useState(0),
    [normal, setNormal] = useState(''),
    [attempt, record] = useState(null);
  const [book, setBook] = useState(() => season()),
    [settings, tune] = useState(defaults),
    [ready, readyUp] = useState(false),
    [offline, suspend] = useState(false);
  const [index, focus] = useState(0),
    [notice, report] = useState(null),
    [hint, signal] = useState(false);
  const [walk, trail] = useState(''),
    [insight, show] = useState(false);
  const [cursor, setCursor] = useState(null),
    [auto, animate] = useState(false),
    [lineup, variation] = useState(null);
  const [modal, toggle] = useState(false);
  const dialog = useRef(null),
    host = useRef(null),
    refocus = useRef(-1);
  const cup = stage === 5,
    pair = stage === 2,
    single = stage === 4,
    combo = stage === 6;
  const training = single || combo,
    study = cursor !== null,
    branch = study && lineup !== null;
  const round = cup ? index : 0,
    club = halls[round],
    scene = drills[index],
    ex = plays[index];
  const first = combo ? ex.seed : cup ? club.seed : single ? scene.moves : '';
  const moves = cup ? book.current[round] : combo ? walk : single ? '' : normal;
  const all = first + moves;
  const view = study ? all.slice(0, cursor) + (lineup ?? '') : all;
  const { grid: base, last: recent } = useMemo(() => position(view), [view]);
  const grid = single && notice?.correct ? notice.next : base;
  const last = grid === base ? recent : grid.findIndex((v, i) => v !== base[i]);
  const line = winning(grid),
    winner = line ? grid[line[0]] : 0;
  const turn = 1 + (view.length % 2),
    done = !!winner || !grid.includes(0);
  const wait =
    (!training && !study && !pair && !done && turn === 2) || (combo && !done && turn === 2);
  const stop = (study && !branch) || wait || done || (single && notice?.correct) || modal;
  const rank = stage === 3 ? 2 : stage;
  const left = combo ? ex.turns - Math.ceil(walk.length / 2) : 0;
  const open = book.best.findIndex((s) => !s);
  const wins = open < 0 ? halls.length : open;
  const purple = threats(grid, 1),
    orange = threats(grid, 2);
  const tips =
    hint && !done && !wait && !notice?.correct
      ? single
        ? answers(base, scene.goal)
        : combo
          ? paths(base, left)
          : []
      : [];
  useEffect(() => {
    setBook(season(get('flux.cup.1', null)));
    tune(preferences());
    readyUp(true);
  }, []);
  useEffect(() => {
    if (ready) suspend(!save('flux.cup.1', book) || !save('flux.prefs.1', settings));
  }, [ready, book, settings]);
  function effect(type, side) {
    if (settings.sound) call(type, side);
  }
  function preference(key) {
    const next = { ...settings, [key]: !settings[key] };
    tune(next);
    if (next.sound) call('key');
  }
  function changeRound(line) {
    setBook((prior) => {
      const current = prior.current.slice(),
        best = prior.best.slice();
      current[round] = line;
      const g = position(club.seed + line).grid;
      if (
        line &&
        winning(g) &&
        line.length % 2 &&
        (!best[round] || best[round].length > line.length)
      )
        best[round] = line;
      return { ...prior, current, best };
    });
  }
  function put(next) {
    if (cup) changeRound(next);
    else if (combo) trail(next);
    else setNormal(next);
  }
  function seek(next) {
    setCursor(next);
    animate(false);
    variation(null);
  }
  function tryLine(on) {
    variation(on ? '' : null);
    animate(false);
  }
  function discard() {
    signal(false);
    report(null);
    seek(null);
    refocus.current = -1;
  }
  function pick(n) {
    discard();
    focus(n);
    trail('');
    effect('key');
  }
  function choose(n) {
    setNormal('');
    record(null);
    setStage(n);
    show(false);
    pick(
      n === 5
        ? Math.min(wins, halls.length - 1)
        : n === 4
          ? Math.max(0, book.single.indexOf('0'))
          : n === 6
            ? Math.max(0, book.puzzles.indexOf(''))
            : 0,
    );
  }
  function restart() {
    if (study) {
      seek(null);
      return;
    }
    discard();
    put('');
    record(null);
    effect('key');
  }
  function undo() {
    if (branch) {
      variation(lineup.slice(0, -1));
      return;
    }
    if (study || single || !moves) return;
    discard();
    put(moves.slice(0, pair || moves.length % 2 ? -1 : -2));
    record(null);
    effect('key');
  }
  useEffect(() => {
    if (!wait || modal || !ready) return;
    const timer = setTimeout(
      () => {
        const x = cup
          ? rival(round, base)
          : combo
            ? defence(base, left)
            : opponent(base, depths[rank]);
        if (x === -1) return;
        effect('drop', 2);
        put(moves + x);
      },
      settings.quiet ? 65 : 340,
    );
    return () => clearTimeout(timer);
  }, [wait, modal, ready, view, round, stage, index, settings.quiet, settings.sound]);
  useEffect(() => {
    if (!study || !auto || modal) return;
    if (cursor === all.length) {
      animate(false);
      return;
    }
    const id = setTimeout(() => {
      effect('drop', (cursor % 2) + 1);
      setCursor(cursor + 1);
    }, 640);
    return () => clearTimeout(id);
  }, [study, auto, cursor, modal, settings.sound]);
  useEffect(() => {
    if (wait || refocus.current < 0 || stop) return;
    const x = refocus.current;
    refocus.current = -1;
    if (document.activeElement !== document.body) return;
    const buttons = host.current?.querySelectorAll('.f4-lane');
    if (buttons)
      for (let k = 0; k < 7; k++) {
        const el = buttons[(x + k) % 7];
        if (el && !el.disabled) {
          el.focus({ preventScroll: true });
          break;
        }
      }
  }, [stop, wait, view]);
  function play(x) {
    if (stop || !ready || grid[x]) return;
    const next = drop(grid, x, turn);
    if (!next) return;
    const four = !!winning(next);
    if (branch) {
      variation(lineup + x);
      effect('drop', turn);
      return;
    }
    if (single) {
      const answer = evaluateMove(grid, x),
        correct = !!answer?.[scene.goal];
      report({ ...answer, correct });
      if (correct) {
        setBook((prev) => ({
          ...prev,
          single: prev.single.slice(0, index) + '1' + prev.single.slice(index + 1),
        }));
        effect('crowd');
      } else effect('no');
      return;
    }
    if (combo && !paths(base, left).includes(x)) {
      const danger = threats(next, 2)[0];
      report({
        problem:
          danger !== undefined
            ? t('Oranžová by vyhrala v stĺpci ', 'Orange would win in column ') + (danger + 1) + '.'
            : t(
                'Súper má obranu. Vráť sa k pozícii a skús iný stĺpec.',
                'There is a defence. Look again and try a different column.',
              ),
      });
      effect('no');
      return;
    }
    if (
      host.current?.contains(document.activeElement) &&
      document.activeElement?.classList.contains('f4-lane')
    )
      refocus.current = x;
    const result = moves + x;
    report(null);
    signal(false);
    put(result);
    effect('drop', turn);
    if (four) {
      effect('crowd');
      if (combo) {
        setBook((prev) => {
          const puzzles = prev.puzzles.slice();
          puzzles[index] = result;
          return { ...prev, puzzles };
        });
      } else if (!pair && !cup) {
        const inputs = [...result].filter((_, i) => !(i % 2)).join('');
        record({ inputs, score: 100 - inputs.length });
      }
    }
  }
  useKeys((e) => {
    if (modal || document.querySelector('dialog[open], [aria-modal="true"]') || e.repeat) return;
    if (/^[1-7]$/.test(e.key)) play(+e.key - 1);
    if (e.code === 'KeyR') restart();
    if (e.code === 'KeyZ') undo();
    if (e.key === 'Escape' && study) seek(null);
  });
  function player(p) {
    return p === 1 ? t('Fialová', 'Purple') : t('Oranžová', 'Orange');
  }
  function mark(x) {
    if (!insight && !(single && notice?.correct)) return;
    return purple.includes(x)
      ? orange.includes(x)
        ? 'both'
        : 'one'
      : orange.includes(x)
        ? 'two'
        : undefined;
  }
  const list = (a) =>
    a
      .map((x) => 1 + x)
      .sort()
      .join(', ') || '—';
  const won = winner === 1;
  const summary = winner
    ? player(winner) + t(' vyhrala', ' wins')
    : done
      ? t('Remíza', 'Draw')
      : wait
        ? t('Súper premýšľa…', 'Opponent thinking…')
        : t('Na ťahu je ', 'To play · ') + player(turn);
  const comboText = combo
    ? done
      ? t('Kombinácia vyšla', 'Combination complete')
      : wait
        ? t('Obrana…', 'Defending…')
        : left === 1
          ? t('Posledný ťah', 'Last move')
          : t('Vyhraj na ', 'Win in ') + left + t(' ťahy', ' moves')
    : '';
  return (
    <section
      className="stadium"
      ref={host}
      data-quiet={settings.quiet}
      data-contrast={settings.contrast}
      data-mode={stage}
      aria-label="Flux Four"
      aria-busy={!ready}
    >
      <Racetrack
        t={t}
        stage={stage}
        choose={choose}
        settings={settings}
        set={preference}
        open={() => {
          toggle(true);
          dialog.current?.showModal();
        }}
        close={() => toggle(false)}
        dialog={dialog}
        offline={offline}
      />
      <div className="f4-arena">
        <div className="f4-floor">
          <div className="f4-pair">
            <strong data-active={!done && turn === 1}>
              <i className="disc d1" />
              {pair ? t('Hráč 1', 'Player 1') : player(1)}
            </strong>
            <span>
              {cup
                ? t('Hala ', 'Hall ') + (index + 1)
                : training
                  ? t('Úloha ', 'Puzzle ') + (index + 1)
                  : t('Ťah ', 'Ply ') + view.length}
            </span>
            <strong data-active={!done && turn === 2}>
              {cup ? t(...club.team) : pair ? t('Hráč 2', 'Player 2') : player(2)}
              <i className="disc d2" />
            </strong>
          </div>
          <Table
            grid={grid}
            line={line}
            last={last}
            play={play}
            blocked={stop || !ready}
            t={t}
            turn={turn}
            insight={mark}
            tips={tips}
            preview={!stop}
            done={done}
          />
          <div className="f4-rail">
            <span>
              {study && !branch ? (
                t('Rozbor', 'Review')
              ) : done || (single && notice?.correct) ? (
                t('Koniec', 'Full time')
              ) : (
                <>
                  {t('Vhoď žetón', 'Drop a counter')} <b>1 – 7</b>
                </>
              )}
            </span>
            {!single && !branch && (
              <button disabled={!moves || study} onClick={undo} aria-keyshortcuts="Z">
                <Undo2 />
                {t('Späť', 'Undo')}
              </button>
            )}
            {single && <span>{t('Tréning', 'Training')}</span>}
            {!study && (
              <button onClick={restart} aria-keyshortcuts="R">
                <RotateCcw />
                {cup || training ? t('Znovu', 'Retry') : t('Nová hra', 'New game')}
              </button>
            )}
          </div>
        </div>
        <div className="f4-keeper panel">
          <div className="f4-clock">
            <div>
              <small>
                {training
                  ? t('Vyriešené', 'Solved')
                  : cup
                    ? t('Výhry', 'Wins')
                    : t('Kruhy', 'Rings')}
              </small>
              <Vane
                n={
                  training
                    ? single
                      ? book.single.split('1').length - 1
                      : book.puzzles.filter(Boolean).length
                    : cup
                      ? wins
                      : grid.filter((p) => p === 1).length
                }
              />
            </div>
            <div className="f4-mid">
              {cup ? <Crest name={club.id} /> : <Crest name="four" />}
              <small>
                {study
                  ? t('Rozbor', 'Review')
                  : training
                    ? t('Tréning', 'Training')
                    : cup
                      ? t('Pohár', 'Cup')
                      : pair
                        ? t('Dvojhra', 'Versus')
                        : 'CPU'}
              </small>
            </div>
            <div>
              <small>
                {training ? t('Úlohy', 'Puzzles') : cup ? t('Limit', 'Target') : t('Slnká', 'Suns')}
              </small>
              <Vane n={training ? 12 : cup ? club.par : grid.filter((p) => p === 2).length} />
            </div>
          </div>
          <div className="f4-paper">
            {single ? (
              <Drills
                t={t}
                index={index}
                pick={pick}
                reply={notice}
                hint={hint}
                goal={scene.goal}
                reveal={() => signal(!hint)}
                stamps={book.single}
              />
            ) : combo ? (
              <>
                <div className="f4-topline">
                  {t('Kombinácie', 'Combinations')} / {index + 1} {t('z', 'of')} 12
                </div>
                <h3 role="status">{comboText}</h3>
                <p>
                  {t(
                    'Nájdi ťah, po ktorom vyhráš aj pri najlepšej obrane. Súper odpovie, potom dokonči kombináciu.',
                    'Find a move that wins even against the strongest defence. Watch the reply, then finish the combination.',
                  )}
                </p>
                <div className="problemResult" role="status" data-win={won}>
                  {won
                    ? t('Výhra po ', 'Won in ') +
                      Math.ceil(walk.length / 2) +
                      t(' ťahoch.', ' moves.')
                    : notice?.problem ||
                      (hint ? t('Hraj do označeného stĺpca.', 'Play a marked column.') : '')}
                </div>
                <div className="f4-actions">
                  {done ? (
                    <button className="f4-accent" onClick={() => pick((index + 1) % 12)}>
                      {index === 11
                        ? t('Od začiatku', 'Start over')
                        : t('Ďalšia úloha', 'Next puzzle')}
                      <ChevronRight />
                    </button>
                  ) : (
                    <button
                      aria-pressed={hint}
                      onClick={() => {
                        signal(!hint);
                        report(null);
                      }}
                      disabled={wait}
                    >
                      <Lightbulb />
                      {t('Nápoveda', 'Hint')}
                    </button>
                  )}
                </div>
                <div className="f4-stamps">
                  {plays.map((p, i) => (
                    <button
                      key={p.seed}
                      aria-label={t('Kombinácia ', 'Combination ') + (i + 1)}
                      data-pass={!!book.puzzles[i]}
                      aria-pressed={i === index}
                      onClick={() => pick(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                {cup && !study && <HallStrip t={t} hall={round} results={book.best} pick={pick} />}
                <div className="f4-topline">
                  {study
                    ? (branch
                        ? t('Skúšobný variant', 'Variation')
                        : t('Spomalený záznam', 'Replay')) +
                      ' · ' +
                      view.length +
                      ' / ' +
                      (branch ? 42 : all.length)
                    : cup
                      ? t(...club.place) + ' · ' + t(...club.team)
                      : pair
                        ? t('Na jednom zariadení', 'Local match')
                        : t('Rýchly zápas', 'Quick match')}
                </div>
                <h3 role="status">
                  {cup && !study && won && wins === 6 && round === 5
                    ? t('Pohár je tvoj!', 'The cup is yours!')
                    : summary}
                </h3>
                {!study ? (
                  cup ? (
                    <>
                      <p>
                        {won
                          ? Math.ceil(moves.length / 2) <= club.par
                            ? t(
                                'Zlatý pohár za výhru v limite.',
                                'A gold cup for beating the target.',
                              )
                            : t(
                                'Hala získaná. Zopakuj zápas a skús získať zlato.',
                                'Venue won. Play again for gold.',
                              )
                          : done
                            ? t(
                                'Pozri si rozhodujúci ťah alebo skús odvetu.',
                                'Review the decisive move or play a rematch.',
                              )
                            : t(...club.style)}
                      </p>
                      <div className="f4-par">
                        <span>
                          {t('Tvoje ťahy', 'Your moves')} <b>{Math.ceil(moves.length / 2)}</b>
                        </span>
                        <span>
                          {t('Najlepšie', 'Best')}{' '}
                          <b>{book.best[round] ? Math.ceil(book.best[round].length / 2) : '—'}</b>
                        </span>
                        <span>
                          <Trophy />{' '}
                          {book.best.filter((s, i) => s && s.length <= 2 * halls[i].par).length} / 6
                        </span>
                      </div>
                      {done && (
                        <button
                          className="f4-accent"
                          onClick={() => (won && index < 5 ? pick(index + 1) : restart())}
                        >
                          {won && index < 5
                            ? t('Ďalšia hala', 'Next venue')
                            : t('Odveta', 'Rematch')}
                        </button>
                      )}
                    </>
                  ) : (
                    <p>
                      {winner
                        ? t(
                            'Štyri v rade. Pozri si záznam a skús, čo sa dalo zahrať inak.',
                            'Four in a row. Review the match and test a different continuation.',
                          )
                        : t(
                            'Spoj štyri svoje žetóny v riadku, stĺpci alebo po uhlopriečke. Klikni na stĺpec alebo stlač jeho číslo.',
                            'Connect four of your counters across, down or diagonally. Click a column or press its number.',
                          )}
                    </p>
                  )
                ) : (
                  <p>
                    {branch
                      ? t(
                          'Hráš za obe strany. Po návrate do hry ostane zápas nezmenený.',
                          'Play both sides. Your original match will stay intact.',
                        )
                      : t(
                          'Vyber ťah v zázname. Skús inú odpoveď alebo prehraj celý zápas.',
                          'Pick a move on the tape. Try a different reply or play the match back.',
                        )}
                  </p>
                )}
                <Recap
                  t={t}
                  moves={all}
                  first={first.length}
                  where={cursor}
                  seek={seek}
                  auto={auto}
                  playback={() => {
                    if (!auto && cursor === all.length) setCursor(0);
                    animate(!auto);
                  }}
                  branch={branch}
                  tryLine={tryLine}
                  alt={lineup}
                  stepAlt={undo}
                />
                <div className="f4-actions">
                  {!study && (
                    <button disabled={!moves || wait} onClick={() => seek(all.length)}>
                      <Scan />
                      {t('Rozobrať', 'Review')}
                    </button>
                  )}
                  <button aria-pressed={insight} onClick={() => show(!insight)}>
                    <Lightbulb />
                    {t('Víťazné stĺpce', 'Winning columns')}
                  </button>
                </div>
                {insight && (
                  <p className="f4-warning" aria-live="polite">
                    {t('Kruh', 'Ring')} · {list(purple)} &nbsp; {t('Slnko', 'Sun')} · {list(orange)}
                  </p>
                )}
                {!cup && !pair && <Record game="flux" t={t} stage={rank} attempt={attempt} />}
              </>
            )}
          </div>
          {offline && (
            <div className="f4-error" role="status">
              {t('Prehliadač neukladá priebeh.', 'Browser storage unavailable.')}
            </div>
          )}
        </div>
      </div>
      <div role="group" className="f4-doors" aria-label={t('Súťaže', 'Competitions')}>
        {[
          [0, Dices, t('Zápas', 'Match')],
          [5, Trophy, t('Pohár', 'Cup')],
          [4, Flag, t('Taktika', 'Tactics')],
          [6, GitBranch, t('Kombinácie', 'Combos')],
        ].map(([n, Icon, label]) => (
          <button
            key={n}
            aria-pressed={n === 0 ? stage < 4 : stage === n}
            onClick={() => {
              if (n === 0 ? stage >= 4 : stage !== n) choose(n);
            }}
          >
            <Icon />
            <span>{label}</span>
            {n > 0 && (
              <b>
                {n === 5
                  ? wins
                  : n === 4
                    ? book.single.split('1').length - 1
                    : book.puzzles.filter(Boolean).length}
                /{n === 5 ? 6 : 12}
              </b>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}

'use client';
import { useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Settings2,
  X,
  ChevronDown,
  Trophy,
  Check,
  LockKeyhole,
} from 'lucide-react';
import { activate } from './ui.jsx';
import { halls } from '../lib/podium.ts';

// Counter on hardwood, mechanical relay, end-of-match crowd. Sound effects only.
export function call(kind, side = 1) {
  const ctx = activate();
  if (!ctx || kind === 'prime') return;
  try {
    const noise = (time, len, gain, hz, q = 1) => {
      const samples = Math.ceil(ctx.sampleRate * len);
      const b = ctx.createBuffer(1, samples, ctx.sampleRate),
        v = b.getChannelData(0);
      let state = 23141;
      for (let i = 0; i < samples; i++) {
        state = Math.imul(state, 16807) >>> 0;
        v[i] = state / 2147483648 - 1;
      }
      const src = ctx.createBufferSource(),
        bp = ctx.createBiquadFilter(),
        amp = ctx.createGain();
      bp.type = 'bandpass';
      bp.frequency.value = hz;
      bp.Q.value = q;
      src.buffer = b;
      src.connect(bp).connect(amp).connect(ctx.destination);
      const t = ctx.currentTime + time;
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.linearRampToValueAtTime(gain, t + Math.min(0.045, len * 0.08));
      amp.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.start(t);
    };
    if (kind === 'crowd') {
      for (let i = 0; i < 10; i++) noise(i * 0.084, 0.65, 0.063, 550 + i * 193, 0.7);
      for (let i = 0; i < 18; i++) noise(0.07 + i * 0.043, 0.037, 0.17, 1700 + (i % 5) * 200);
    } else if (kind === 'no') {
      noise(0, 0.14, 0.56, 145, 3);
      noise(0.075, 0.12, 0.48, 161, 4);
    } else if (kind === 'key') {
      noise(0, 0.052, 0.47, 1995, 1.5);
      noise(0.025, 0.051, 0.23, 600, 1.5);
    } else {
      noise(0, 0.05, 0.33, side === 1 ? 1620 : 2570);
      noise(0.032, 0.15, 0.57, side === 1 ? 480 : 320, 4);
      noise(0.075, 0.041, 0.19, side === 1 ? 1820 : 2300);
    }
  } catch {}
}
const glyph = [
  'abcdef',
  'bc',
  'abged',
  'abgcd',
  'fgbc',
  'afgcd',
  'afgecd',
  'abc',
  'abcdefg',
  'abcdfg',
];
const bars = [
  '3,1 19,1 21,3 18,5 4,5 1,3',
  '21,4 23,6 23,18 21,20 19,18 19,6',
  '21,22 23,24 23,36 21,38 19,36 19,24',
  '4,37 18,37 21,39 19,41 3,41 1,39',
  '1,22 3,24 3,36 1,38 -1,36 -1,24',
  '1,4 3,6 3,18 1,20 -1,18 -1,6',
  '4,19 18,19 20,21 18,23 4,23 2,21',
];
export function Vane({ n }) {
  return (
    <span className="f4-vane">
      <span className="sr">{n}</span>
      <svg viewBox="-2 0 56 42" aria-hidden="true">
        {Array.from(String(n).padStart(2, '0'), (v, i) => (
          <g transform={'translate(' + i * 29 + ' 0)'} key={i}>
            {bars.map((points, j) => (
              <polygon key={j} points={points} data-on={glyph[+v]?.includes('abcdefg'[j])} />
            ))}
          </g>
        ))}
      </svg>
    </span>
  );
}

export function Crest({ name }) {
  const path = {
    kite: 'M22 1 39 15 22 38 5 15ZM22 8 13 15H22V28L31 15H22Z',
    wing: 'M1 4 22 17 43 4 32 24 26 24 22 39 18 24 12 24Z',
    span: 'M2 32V22A20 20 0 0 1 42 22V32H35V22A13 13 0 0 0 9 22V32ZM14 32V22A8 8 0 0 1 30 22V32H24V22A2 2 0 0 0 20 22V32Z',
    flash: 'M23 2H36L26 15H39L12 40 18 23H6Z',
    pine: 'M21 1 35 17H30L39 26H34L42 34H26V40H18V34H2L10 26H5L14 17H9Z',
    sun: 'M22 0 27 9 38 6 35 16 44 21 35 26 38 36 27 33 22 42 17 33 6 36 9 26 0 21 9 16 6 6 17 9ZM22 14a7 7 0 1 0 .1 0Z',
    four: 'M0 26 15 3H25L10 26ZM13 26 28 3H38L23 26ZM37 10V26H44V33H37V40H28V26Z',
  }[name];
  return (
    <svg className="f4-crest" viewBox="0 0 44 42" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={path} />
    </svg>
  );
}

export function HallStrip({ t, results, hall, pick }) {
  return (
    <div className="f4-halls" role="group" aria-label={t('Šesť hál', 'Six venues')}>
      {halls.map((team, i) => {
        const win = results[i],
          locked = i > 0 && !results[i - 1];
        const label =
          i +
          1 +
          '. ' +
          t(...team.team) +
          ' · ' +
          t(...team.place) +
          (locked
            ? t(' · zamknuté', ' · locked')
            : win
              ? t(' · výhra', ' · won') + ' ' + Math.ceil(win.length / 2)
              : '');
        return (
          <button
            key={team.id}
            aria-label={label}
            title={label}
            disabled={locked}
            aria-pressed={i === hall}
            data-pass={!!win}
            onClick={() => pick(i)}
          >
            <Crest name={team.id} />
            {locked ? (
              <LockKeyhole />
            ) : win ? (
              win.length <= team.par * 2 ? (
                <Trophy />
              ) : (
                <Check />
              )
            ) : (
              <b>{i + 1}</b>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Racetrack({ t, stage, choose, settings, set, open, close, dialog, offline }) {
  const modes = [
    [0, 'Počítač · ľahká', 'CPU · easy'],
    [1, 'Počítač · stredná', 'CPU · medium'],
    [3, 'Počítač · ťažká', 'CPU · hard'],
    [2, 'Dvaja hráči', 'Two players'],
    [5, 'Pohár šiestich hál', 'Six-hall cup'],
    [4, 'Taktické úlohy', 'Tactics'],
    [6, 'Kombinácie', 'Combinations'],
  ];
  return (
    <>
      <div className="f4-bar">
        <strong>
          <Crest name="four" />
          <span>
            Flux <i>Four</i>
          </span>
        </strong>
        <div className="f4-banner" aria-hidden="true" />
        <label className="f4-choice">
          <select
            aria-label={t('Súper', 'Opponent')}
            value={stage}
            onChange={(e) => choose(+e.target.value)}
          >
            {modes.map(([n, sk, en]) => (
              <option key={n} value={n}>
                {t(sk, en)}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <button
          className="f4-knob"
          onClick={() => set('sound')}
          aria-label={t('Zvuk', 'Sound')}
          aria-pressed={settings.sound}
        >
          {settings.sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          className="f4-knob"
          onClick={open}
          aria-haspopup="dialog"
          aria-label={t('Pravidlá a nastavenia', 'Rules and settings')}
        >
          <Settings2 />
        </button>
      </div>
      <dialog className="f4-setup" ref={dialog} onClose={close} aria-labelledby="f4-title">
        <div>
          <h3 id="f4-title">{t('Pravidlá a nastavenia', 'Rules and settings')}</h3>
          <button
            className="f4-knob"
            onClick={() => dialog.current?.close()}
            aria-label={t('Zavrieť', 'Close')}
          >
            <X />
          </button>
        </div>
        <p>
          {t(
            'Vhoď žetón do stĺpca. Štyri spojené kruhy alebo slnká v rade, stĺpci či diagonále vyhrávajú. Čísla 1 až 7 hrajú priamo. V poli použi aj šípky a Enter. Z vracia ťah, R zopakuje zápas.',
            'Drop a counter in a column. Connect four rings or suns across, down or diagonally to win. Keys 1–7 play directly. The board also accepts arrows and Enter. Z takes back a turn and R restarts the match.',
          )}
        </p>
        <p>
          {t(
            'V pohári každý súper hrá inak. Poraz tím, aby si postúpil. Za výhru v limite dostaneš zlatý pohár. Haly s rozostavanou pozíciou počítajú len tvoje nové ťahy.',
            'Each cup rival plays differently. Win to advance. Beat the target for a gold cup. In halls with an opening position only your new moves count.',
          )}
        </p>
        <p>
          {t(
            'V kombináciách nájdi cestu k výhre proti všetkým odpovediam. V rozbore si môžeš skúsiť iný priebeh, potom sa jedným tlačidlom vrátiť do zápasu.',
            'In combinations, find a win against every possible reply. During review you can try another continuation and then return to the match.',
          )}
        </p>
        {['sound', 'quiet', 'contrast'].map((key, i) => (
          <button
            key={key}
            className="f4-switch"
            onClick={() => set(key)}
            aria-pressed={settings[key]}
          >
            {
              [
                t('Zvuk haly', 'Arena sound'),
                t('Obmedziť pohyb', 'Reduce motion'),
                t('Výrazné žetóny', 'Bold counters'),
              ][i]
            }
            <b aria-hidden="true">{settings[key] ? t('Zap.', 'On') : t('Vyp.', 'Off')}</b>
          </button>
        ))}
        <p>
          {offline
            ? t(
                'Ukladanie je zablokované. Výsledky sa po odchode neuchovajú.',
                'Storage is blocked. Results will be lost on leaving.',
              )
            : t(
                'Pohár a tréning sa ukladajú iba v tomto prehliadači. Bežné výhry proti počítaču overuje server.',
                'The cup and training stay in this browser. Regular CPU wins are verified by the server.',
              )}
        </p>
      </dialog>
    </>
  );
}
export function Table({ grid, line, last, play, blocked, t, turn, insight, tips, preview, done }) {
  const board = useRef(null);
  return (
    <div className="f4-case">
      <div
        className="flux f4-table"
        ref={board}
        role="group"
        aria-label={t('Hracie pole', 'Playing board')}
        data-done={done}
        data-turn={turn}
      >
        {Array.from({ length: 7 }, (_, x) => {
          const column = Array.from({ length: 6 }, (_, r) => (5 - r) * 7 + x);
          const entries = column
            .map((i) => grid[i])
            .filter(Boolean)
            .map((s) =>
              s === 1 ? t('fialový kruh', 'purple ring') : t('oranžové slnko', 'orange sun'),
            )
            .join(', ');
          const fall = column.find((i) => !grid[i]);
          const warn = insight(x);
          const note =
            warn === 'one'
              ? t('Vyhrá fialová.', 'Purple wins.')
              : warn === 'two'
                ? t('Vyhrá oranžová.', 'Orange wins.')
                : warn === 'both'
                  ? t('Vyhrajú obe.', 'Both win.')
                  : '';
          return (
            <button
              type="button"
              className="f4-lane"
              aria-label={t('Stĺpec ', 'Column ') + (x + 1)}
              data-tip={tips.includes(x)}
              aria-describedby={'stack' + x}
              disabled={blocked || !!grid[x]}
              key={x}
              onKeyDown={(e) => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
                e.preventDefault();
                let n = e.key === 'Home' ? 6 : e.key === 'End' ? 0 : x,
                  d = e.key === 'ArrowLeft' || e.key === 'End' ? -1 : 1;
                for (let i = 0; i < 7; i++) {
                  n = (n + 7 + d) % 7;
                  if (!grid[n]) break;
                }
                board.current?.querySelectorAll('button')[n]?.focus();
              }}
              onClick={() => play(x)}
            >
              <b>{x + 1}</b>
              {Array.from({ length: 6 }, (_, y) => {
                const i = y * 7 + x;
                return (
                  <i
                    key={y}
                    className={'disc d' + grid[i] + (line?.includes(i) ? ' glowing' : '')}
                    data-mark={i === fall ? warn : undefined}
                    data-landing={i === fall && preview ? turn : undefined}
                    data-last={i === last}
                    style={i === last ? { '--flight': -122 * (y + 1) + '%' } : undefined}
                  />
                );
              })}
              <span id={'stack' + x} className="sr">
                {entries ? t('Odspodu ', 'Bottom to top ') + entries : t('Prázdny', 'Empty')}
                {' ' + note}
                {tips.includes(x) ? t(' Odporúčaný.', ' Suggested.') : ''}
              </span>
            </button>
          );
        })}
        {line && (
          <svg
            className="f4-strike"
            aria-hidden="true"
            viewBox="0 0 700 600"
            preserveAspectRatio="none"
          >
            <line
              x1={(line[0] % 7) * 100 + 50}
              y1={Math.floor(line[0] / 7) * 100 + 50}
              x2={(line[3] % 7) * 100 + 50}
              y2={Math.floor(line[3] / 7) * 100 + 50}
              pathLength="1"
            />
          </svg>
        )}
      </div>
    </div>
  );
}

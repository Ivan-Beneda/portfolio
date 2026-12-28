'use client';
import { useState, useRef, useEffect } from 'react';
import { activate } from './ui.jsx';
import { carrier, coordinate, tide } from '../lib/funicular.ts';
import { X, Check } from 'lucide-react';

// Event sounds use transient taps, friction noise and the two partials of a
// station bell. No sample downloads and no autoplay before a player gesture.
export function dispatchSound(on, kind) {
  if (!on) return;
  const a = activate();
  if (!a) return;
  const time = a.currentTime;
  function ring(freq, to, dt, len, gain, type = 'sine') {
    const source = a.createOscillator(),
      level = a.createGain(),
      start = time + dt;
    source.type = type;
    source.frequency.setValueAtTime(freq, start);
    source.frequency.exponentialRampToValueAtTime(to, start + len);
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(gain, start + 0.003);
    level.gain.exponentialRampToValueAtTime(0.0001, start + len);
    source.connect(level).connect(a.destination);
    source.start(start);
    source.stop(start + len + 0.01);
  }
  function slide(len, hz) {
    const n = Math.floor(a.sampleRate * len),
      buffer = a.createBuffer(1, n, a.sampleRate),
      output = buffer.getChannelData(0);
    let seed = 4917;
    for (let i = 0; i < n; ++i) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      output[i] = (seed / 2147483648) * Math.sin((Math.PI * i) / n) * 0.11;
    }
    const voice = a.createBufferSource(),
      filter = a.createBiquadFilter();
    voice.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.frequency.exponentialRampToValueAtTime(hz * 0.65, time + len);
    voice.connect(filter).connect(a.destination);
    voice.start(time);
  }
  if (kind === 'push' || kind === 'dispatch') {
    slide(0.167, 490);
    ring(175, 52, 0.108, 0.122, 0.104, 'triangle');
  }
  if (kind === 'bell1' || kind === 'bell2' || kind === 'dispatch') {
    const f = kind === 'bell1' ? 924 : kind === 'bell2' ? 730 : 1112;
    ring(f, f * 0.998, 0, 0.733, 0.114);
    ring(f * 2.35, f * 2.34, 0, 0.51, 0.041);
    ring(f * 0.512, f * 0.511, 0.003, 0.43, 0.09);
    if (kind !== 'dispatch') {
      slide(0.317, 1600);
      for (let i = 0; i < 4; i++) ring(142, 71, 0.042 + i * 0.072, 0.05, 0.077, 'triangle');
    }
  } else if (kind === 'foot') {
    ring(258, 116, 0, 0.084, 0.085, 'triangle');
    ring(123, 86, 0.034, 0.064, 0.042);
  } else if (kind === 'rewind') {
    slide(0.092, 1424);
    ring(551, 361, 0, 0.061, 0.043);
  } else if (kind === 'block') {
    ring(95, 57, 0, 0.136, 0.112, 'triangle');
  } else if (kind === 'stamp') {
    ring(150, 53, 0, 0.169, 0.165, 'triangle');
    slide(0.104, 831);
  }
}

export function Piece({ slot, style = {}, mark = '', children }) {
  return (
    <span
      aria-hidden="true"
      className={'parcelPiece ' + mark}
      style={{
        ...style,
        '--slot-x': (slot % 6) * 20 + '%',
        '--slot-y': Math.floor(slot / 6) * 20 + '%',
      }}
    >
      {children}
    </span>
  );
}

// The painted atlas extends 37.5% past the tile. The tracks and the stamped
// landing marks are tied to the floor. Travellers move on a separate layer.
function deckPosition(i) {
  return { left: ((i % 7) * 100) / 7 + '%', top: (Math.floor(i / 7) * 100) / 7 + '%' };
}
function Traveller({ i, slot, car, porter, stamp }) {
  return (
    <span
      aria-hidden="true"
      className={'cargoObject' + (car ? ' riding' : '') + (porter ? ' freightHand' : '')}
      style={deckPosition(i)}
    >
      <span className="footprint" />
      <Piece slot={slot} mark={stamp ? 'reached' : ''} />
    </span>
  );
}

export function Deck({
  t,
  board,
  rail,
  code,
  porter,
  crates,
  docks,
  facing,
  pushing,
  tap,
  shake,
  won,
  ferry,
  shade,
  blocked,
  hint,
  freeze,
}) {
  const ref = useRef(null);

  const [pending, phase] = useState(true);
  useEffect(() => {
    let here = true;
    const paths = ['/freight/' + (rail ? 'lift' : 'classic') + '.webp', '/freight/pieces.webp'];
    Promise.all(
      paths.map((src) => {
        let im = new Image();
        im.src = src;
        return im.decode();
      }),
    )
      .then(() => {
        if (here) phase(false);
      })
      .catch(() => {
        if (here) phase('ink');
      });
    return () => {
      here = false;
    };
  }, [Boolean(rail)]);
  const plateNames = t(['Lanovka I', 'Lanovka II'], ['Cable I', 'Cable II']);
  const squares = t(
    {
      X: 'Stena',
      p: 'Hráč',
      P: 'Hráč v cieli',
      b: 'Debna',
      B: 'Debna v cieli',
      o: 'Cieľ',
      _: 'Podlaha',
    },
    {
      X: 'Wall',
      p: 'Player',
      P: 'Player on target',
      b: 'Box',
      B: 'Box on target',
      o: 'Target',
      _: 'Floor',
    },
  );
  const names = t(['trojuholník', 'kruh'], ['triangle', 'circle']);
  const stream = t('Rieka', 'River');
  const mover = crates.map((i, k) => ({
    i,
    slot: 8 + (rail ? k + 1 : 0) + (rail ? +(i === docks[k]) * 3 : +docks.includes(i) * 3),
    key: 'box' + k,
    stamp: rail ? docks[k] === i : docks.includes(i),
  }));
  mover.push({ i: porter, slot: facing + (pushing ? 4 : 0), key: 'porter', porter: true });
  return (
    <div
      ref={ref}
      className={'railView ' + (rail ? 'streamDeck' : 'forestDeck')}
      data-loading={String(pending)}
      data-award={won}
      aria-busy={pending === true}
    >
      {rail && (
        <div className="yardCompass" aria-hidden="true">
          {'ABCDEFG'.split('').map((letter, i) => (
            <span key={letter} style={{ '--half': (i + 1) * 12.5 + '%' }}>
              <b>{letter}</b>
              <i>{i + 1}</i>
            </span>
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <em
              key={i}
              style={{
                left: 46 + ((i * 3.1) % 8) + '%',
                animationDelay: -i * 0.676 + 's',
                animationDuration: 3.24 + (i % 4) * 0.39 + 's',
              }}
            />
          ))}
        </div>
      )}
      <div
        className="tiles"
        role="group"
        aria-label={rail ? t('Nákladná lanovka', 'Freight cable') : t('Sklad', 'Depot')}
      >
        {Array.from({ length: 49 }, (_, i) => {
          const box = crates.indexOf(i),
            goal = docks.indexOf(i),
            place = i === porter;
          const endpoint = rail ? rail.stops.findIndex((pair) => pair.includes(i)) : -1;
          const track = rail ? rail.stops.findIndex((pair) => i > pair[0] && i < pair[1]) : -1;
          const bridge = !!rail?.footbridge.includes(i);
          const river = !!rail && tide(i) && !bridge;
          const wall = rail ? !rail.walkable[i] && !river : code[i] === 'X';
          const outside = !rail && wall && (i < 7 || i >= 42 || i % 7 === 0 || i % 7 === 6);
          const tile = rail
            ? wall
              ? 'X'
              : place
                ? 'p'
                : box >= 0
                  ? 'b'
                  : goal >= 0
                    ? 'o'
                    : '_'
            : code[i];
          const isBlocked = blocked.has(i),
            off = shade?.has(i);
          const dock = goal < 0 ? '' : rail ? squares.o + ' ' + names[goal] : squares.o;
          const label = rail
            ? [
                river
                  ? stream
                  : wall
                    ? squares.X
                    : place
                      ? squares.p
                      : box >= 0
                        ? squares.b + ' ' + names[box]
                        : goal < 0
                          ? squares._
                          : '',
                dock,
                endpoint < 0 ? '' : plateNames[endpoint],
                coordinate(i),
              ]
                .filter(Boolean)
                .join(' · ')
            : squares[tile] + ' ' + ((i % 7) + 1) + ', ' + (Math.floor(i / 7) + 1);
          const marker = wall
            ? '×'
            : river
              ? '≈'
              : place
                ? '♟'
                : box >= 0
                  ? rail
                    ? ['▲', '●'][box]
                    : '■'
                  : goal >= 0
                    ? rail
                      ? ['△', '○'][goal]
                      : '□'
                    : endpoint >= 0
                      ? endpoint === 0
                        ? 'I'
                        : 'II'
                      : '';
          return (
            <button
              key={i}
              type="button"
              className={'tile tile-' + tile}
              tabIndex={place ? 0 : -1}
              disabled={outside || wall || river || freeze}
              data-square={coordinate(i)}
              data-dead={off ? 'yes' : undefined}
              data-trap={isBlocked ? 'yes' : undefined}
              data-signal={hint === i}
              aria-label={
                label +
                (isBlocked
                  ? t(' · zablokovaná', ' · stuck')
                  : off
                    ? t(' · slepé pole', ' · dead square')
                    : '')
              }
              onClick={(e) => {
                tap(i);
                if (e.detail === 0)
                  requestAnimationFrame(() =>
                    ref.current?.querySelector('[tabindex="0"]')?.focus({ preventScroll: true }),
                  );
              }}
            >
              {pending === 'ink' ? (
                <span aria-hidden="true">{marker}</span>
              ) : (
                <>
                  {wall && !outside && <Piece slot={!rail ? 17 : 18 + (i % 2)} mark="shunter" />}
                  {track >= 0 && <Piece slot={23} mark="railRope" />}
                  {bridge && <Piece slot={20} />}
                  {endpoint >= 0 && <Piece slot={21 + endpoint} mark="platform" />}
                  {goal >= 0 && <Piece slot={rail ? 15 + goal : 14} />}
                  {off && <span className="unsafe" aria-hidden="true" />}
                  {isBlocked && (
                    <span className="badPress" aria-hidden="true">
                      !
                    </span>
                  )}
                  {hint === i && <span className="waypoint" aria-hidden="true" />}
                </>
              )}
            </button>
          );
        })}
        {pending !== 'ink' &&
          mover.map(({ key, ...q }) => <Traveller key={key} {...q} car={q.i === ferry} />)}
        {shake > 0 && (
          <span key={shake} className="bonk" style={deckPosition(porter)} aria-hidden="true" />
        )}
      </div>
      {pending === true && (
        <span className="yardLoading" role="status">
          {t('Príprava trate…', 'Preparing the line…')}
        </span>
      )}
      {won && (
        <div className="depotSeal" aria-hidden="true">
          <Check />
          {t('Vydané', 'Delivered')}
        </div>
      )}
    </div>
  );
}

export function RailStamp({ n, value }) {
  return (
    <div className="railStamp" aria-hidden="true">
      <Piece slot={31 + (n % 5)} />
      <b>{value}</b>
    </div>
  );
}

export function FreightBanner({ t, rail }) {
  return (
    <div className="freightLogo">
      <svg viewBox="0 0 124 64" aria-hidden="true">
        <g fill="#91b8a4">
          <path d="M3 43L20 21L29 32L47 4L70 35L85 15L119 46H3Z" />
          <path d="M4 48V40L18 31L34 35L65 23L91 12L119 33V49Z" fill="#477c72" />
        </g>
        <path
          d="M36 21L47 4L59 20L52 17L51 22L45 14L41 21ZM75 28L85 15L96 26L86 21Z"
          fill="#fff4d0"
        />
        <g fill="none" stroke="#fff4d0" strokeWidth="2">
          <path d="M1 53H122M8 58H116" />
        </g>
        <g fill="#123d3e" stroke="#fdd389" strokeWidth="2">
          <path d="M7 48V37H40V48ZM46 48V37H80V48Z" />
          <path d="M83 47V26H97V34H107V26H113V36L120 41V48Z" fill="#d65d36" />
          <path d="M81 25H100M104 25H115" />
          {[12, 32, 51, 74, 89, 103, 114].map((n) => (
            <circle key={n} cx={n} cy="49" r="4" />
          ))}
        </g>
        <path d="M108 20Q112 12 103 11Q101 6 94 9Q85 6 78 7Q94 11 108 20" fill="#e1ddc2" />
      </svg>
      <span>
        <b>{t('Lesná dráha', 'Timber line')}</b>
        <em>{rail ? t('Za riekou', 'Across the river') : t('Dolné lazy', 'Lower valley')}</em>
      </span>
    </div>
  );
}

export function Rules({ dialog, t, rail, prefs, config }) {
  return (
    <dialog
      ref={dialog}
      className="parcelDialog"
      aria-label={t('Prevádzkový poriadok', 'Line handbook')}
    >
      <form method="dialog">
        <button className="freightClose" aria-label={t('Zavrieť', 'Close')}>
          <X />
        </button>
      </form>
      <p className="ticketSeries">{t('Služobný výtlačok', 'Staff edition')} № 32</p>
      <h3>{t('Prevádzkový poriadok', 'Line handbook')}</h3>
      <dl>
        <dt>{t('Presun', 'Moving')}</dt>
        <dd>
          {t(
            'Šípkami alebo WASD posunieš postavu o pole. Ťuknutím na voľné miesto k nemu prejdeš. Tlač len susednú debnu. Ťahať sa nedá.',
            'Arrows or WASD move one step. Tap an empty square to walk there. You can push one adjacent crate but cannot pull it back.',
          )}
        </dd>
        {rail ? (
          <>
            <dt>{t('Zvon I a II', 'Bells I and II')}</dt>
            <dd>
              {t(
                'Stlač 1 alebo 2. Zvon presunie debnu alebo teba na druhý koniec lana. Na jednom konci musí byť náklad a druhý musí byť voľný. Červená debna patrí na trojuholník, modrá na kruh.',
                'Press 1 or 2. The bell carries a crate or the worker along its cable. One end must be loaded and the other empty. Red goes on the triangle and blue on the circle.',
              )}
            </dd>
          </>
        ) : (
          <>
            <dt>{t('Nakládka', 'Loading')}</dt>
            <dd>
              {t(
                'Na každom kríži musí stáť jedna debna. Číslo v cestovnom lístku udáva najkratšiu trasu. Vlastné sklady kreslíš v editore.',
                'Fill each cross with one crate. The number on your ticket is the shortest route. Create your own yard in the editor.',
              )}
            </dd>
          </>
        )}
        <dt>{t('Cestovný lístok', 'Waybill')}</dt>
        <dd>
          {t(
            'Z vracia krok, Y ho zopakuje. H poradí, R vráti vlak na začiatok. Tlačidlo Záložka odloží pozíciu. Za dokončenie dostaneš pečiatku, za najkratšiu cestu hviezdu.',
            'Z undoes a move, Y redoes it. H gives a hint. R restarts the stage. Bookmark saves your position. Earn a stamp for delivery and a star for the shortest route.',
          )}
        </dd>
      </dl>
      <div className="parcelSettings">
        {[
          ['sound', t('Zvuk dreva a zvoncov', 'Wood and bell sounds')],
          ['still', t('Obmedziť pohyb', 'Reduce motion')],
          ['strong', t('Zvýrazniť políčka', 'Emphasise squares')],
        ].map(([name, label]) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={prefs[name]}
              onChange={(e) => config({ ...prefs, [name]: e.target.checked })}
            />
            {label}
          </label>
        ))}
      </div>
      <form method="dialog">
        <button className="ticketGo">{t('Späť na trať', 'Back to the line')}</button>
      </form>
    </dialog>
  );
}

export function BellKeys({ t, rail, state, press, call, freeze }) {
  return (
    <div className="bellKeys">
      {rail.stops.map(([a, b], k) => {
        const pair = carrier(state, a, b);
        const title = t('Zvon ', 'Bell ') + (k ? 'II' : 'I');
        const label = pair
          ? coordinate(pair[0]) + ' → ' + coordinate(pair[1])
          : t('Nejazdí', 'Stopped');
        return (
          <button
            key={k}
            type="button"
            disabled={freeze}
            data-idle={!pair}
            data-signal={call === k + 4}
            aria-keyshortcuts={String(k + 1)}
            onClick={() => press(k + 4)}
          >
            <span className="bellFigure">
              <Piece slot={30} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{label}</small>
            </span>
            <kbd>{k + 1}</kbd>
          </button>
        );
      })}
    </div>
  );
}

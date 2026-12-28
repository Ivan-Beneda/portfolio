'use client';
import { useEffect, useRef, useState } from 'react';
import {
  align,
  attempt,
  completed,
  keys,
  lanterns,
  ports,
  restore,
  tales,
  trials,
} from '../lib/astrolabe.ts';
import { get, save } from './ui.jsx';
const print = ['harbour', 'clock', 'tower'];
const src = (id) => '/celestial/' + print[id] + '.webp';
const repeat = (length, make) => Array.from({ length }, (_, i) => make(i));
const gold = '#f5cb77',
  glow = '#fff4c4',
  blue = '#09253b',
  teal = '#5fe1d2',
  red = '#ff8863';
const setting = 'star-atlas';
const filigree = 'M0 -21 L4 -5 L21 0 L4 5 L0 21 L-4 5 L-21 0 L-4 -5Z';
const star5 = 'M0 -14 L4 -4 L14 -3 L7 4 L9 14 L0 8 L-9 14 L-7 4 L-14 -3 L-4 -4Z';
const polar = (r, a) => [
  +(r * Math.sin((a * Math.PI) / 180)).toFixed(4),
  +(-r * Math.cos((a * Math.PI) / 180)).toFixed(4),
];
const arc = (r, from, to) =>
  'M' +
  polar(r, from).join(' ') +
  'A' +
  r +
  ' ' +
  r +
  ' 0 ' +
  (to - from > 180 ? 1 : 0) +
  ' 1 ' +
  polar(r, Math.min(to, from + 359.999)).join(' ');
function icon(id) {
  const marks = {
    gear: (
      <>
        <circle r="9" strokeWidth="2" />
        <circle r="3" fill="currentColor" />
        {repeat(8, (i) => (
          <path key={i} transform={'rotate(' + i * 45 + ')'} d="M0 -10v-4" strokeWidth="3" />
        ))}
      </>
    ),
    back: <path d="M14 0H-13 M-3 -10L-13 0 -3 10" strokeWidth="2.5" />,
    go: <path d="M-14 0H13 M3 -10L13 0 3 10" strokeWidth="2.5" />,
    bulb: (
      <>
        <path d="M-6 10H6L8 -5H-8ZM-11 -5L0 -12 11 -5ZM-7 13H7" strokeWidth="2" />
        <path d="M0 -3Q7 6 0 7Q-6 6 0 -3" fill="currentColor" />
      </>
    ),
    sail: (
      <>
        <path d="M-14 5H14L8 11H-7ZM-1 -13L-11 1H-1ZM3 -9L10 1H3Z" strokeWidth="2" />
      </>
    ),
    check: <path d="M-10 0L-3 7 11 -8" strokeWidth="3" />,
    dial: (
      <>
        <circle r="12" />
        <path d="M-4 -3L9 -10 3 3 -8 9Z" fill="currentColor" />
        <circle r="2" fill={blue} />
      </>
    ),
    close: <path d="M-8 -8L8 8M8 -8L-8 8" strokeWidth="2.5" />,
    less: <path d="M-10 0H10" strokeWidth="2.5" />,
    more: <path d="M-10 0H10M0 -10V10" strokeWidth="2.5" />,
  };
  return (
    <svg
      viewBox="-16 -16 32 32"
      width="23"
      height="23"
      className={'atSvg at-' + id}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {marks[id]}
    </svg>
  );
}
function Stars({ n = 0, max = 3 }) {
  return (
    <span className="atStars" aria-hidden="true">
      {repeat(max, (i) => (
        <svg key={i} viewBox="-23 -23 46 46" width="20" height="20" data-on={n > i}>
          <path d="M-12 -12L12 12M-12 12L12 -12" stroke="currentColor" strokeWidth="3" />
          <path d={filigree} stroke="currentColor" strokeWidth="2" />
        </svg>
      ))}
    </span>
  );
}
function Rim({ radius = 124 }) {
  return (
    <g stroke={gold} fill="none">
      <circle r={radius} strokeWidth="2" />
      <circle r={radius - 5} />
      <circle r={radius - 18} />
      {repeat(72, (i) => (
        <path
          key={i}
          transform={'rotate(' + 5 * i + ')'}
          d={'M0 ' + (6 - radius) + 'v' + (i % 6 === 0 ? 11 : i % 2 === 0 ? 7 : 4)}
          strokeWidth={i % 6 === 0 ? 2.3 : 1.2}
        />
      ))}
    </g>
  );
}
function Brass({ x, y, r = 8 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r={r} fill={blue} stroke={gold} strokeWidth="2" />
      <circle r={r * 0.52} fill={gold} />
      <path d={'M-' + r * 0.4 + ' 0H' + r * 0.4} stroke={blue} transform="rotate(-40)" />
    </g>
  );
}
function Meter({ r, n, t, bearing, adjust }) {
  const [a, b, c, d] = r.marks;
  const left = a * n + b,
    right = c * n + d;
  const theta =
    Math.round(15 * Math.tanh((right - left) / Math.max(1, (right + left) * 0.22)) * 100) / 100;
  const dy = 233 - (n / (r.max || 1)) * 179;
  const side = 13.7;
  const f =
    r.kind === 'triangle'
      ? Math.min(
          170 /
            (c ? Math.max(a, (a * b) / Math.hypot(a, n)) : Math.max(a, (a * n) / Math.hypot(a, b))),
          233 / Math.max(n, b),
        )
      : 1;
  const bx = -104,
    ty = -80,
    tx = bx + f * (c ? n : b),
    by = ty + a * f;
  const dist = Math.hypot(a, c ? n : b);
  const tether = c ? b : n;
  const ex = bx + ((tx - bx) * tether) / dist,
    ey = ty + ((by - ty) * tether) / dist;
  const angle = a === 360 ? 0 : a === 180 ? -90 : a === 270 ? -135 : -45;
  // Work in the drawing's coordinate system at any size, including a rotated phone.
  // The range and integer field offer the same operations without a pointer.
  const drag = useRef(null);
  function point(e) {
    if (!adjust || drag.current !== e.pointerId) return;
    const ctm = e.currentTarget.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const limit = r.max;
    let x = 0;
    if (bearing || r.kind === 'angle') {
      if (Math.hypot(p.x, p.y) < 15) return;
      const direction = (Math.atan2(p.x, -p.y) * 180) / Math.PI;
      const zero = bearing ? 0 : angle + b + c;
      const turn = ((Math.round(direction - zero) % 360) + 360) % 360;
      x = bearing ? turn : turn > limit && 360 - turn < turn - limit ? 0 : turn;
    } else if (r.kind === 'water') x = ((93 - p.y) * limit) / 179;
    else if (r.kind === 'tile') x = (p.x + 8 * side) / side;
    else if (r.kind === 'scale') x = ((p.x + 122) * limit) / 244;
    else {
      const cursor = dragScale.current;
      if (c) x = (p.x - bx) / cursor;
      else x = ((p.x - bx) * b + (p.y - ty) * a) / Math.hypot(a, b) / cursor;
    }
    const result = Math.max(0, Math.min(limit, Math.round(x)));
    adjust(String(result), true);
  }
  const dragScale = useRef(f);
  function start(e) {
    if (!adjust || !e.isPrimary || e.button !== 0) return;
    dragScale.current = f;
    drag.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    point(e);
  }
  const stop = (e) => {
    if (drag.current === e.pointerId) drag.current = null;
  };
  let phrase = '',
    body = null;
  const label = (x, y, s, fill = glow, size = 20) => (
    <text x={x} y={y} textAnchor="middle" fill={fill} fontSize={size}>
      {s}
    </text>
  );
  if (r.kind === 'water') {
    phrase = n + ' / ' + a + ' ' + t('l', 'L');
    body = (
      <g>
        <path
          d="M-100 -106H-72V-92H72V-106H100L88 96Q0 128 -88 96Z"
          fill="#144057"
          stroke={gold}
          strokeWidth="3"
        />
        <path
          d={
            'M-74 93V' +
            (dy - 140) +
            'Q-55 ' +
            (dy - 148) +
            ' 0 ' +
            (dy - 140) +
            'T74 ' +
            (dy - 140) +
            'V93Q0 115 -74 93Z'
          }
          fill="#249baf"
        />
        <path
          d={'M-74 ' + (dy - 140) + 'Q-55 ' + (dy - 148) + ' 0 ' + (dy - 140) + 'T74 ' + (dy - 140)}
          stroke={teal}
          strokeWidth="3"
          fill="none"
        />
        {repeat(9, (i) => (
          <path
            key={i}
            d={'M-78 ' + (93 - (i * 179) / 8) + 'h' + (i % 2 === 0 ? 23 : 12)}
            stroke={glow}
            strokeWidth="2"
          />
        ))}
        {repeat(5, (i) => (
          <g key={i}>{label(-128, 99 - (i * 179) / 4, Math.round((a * i) / 4), glow, 17)}</g>
        ))}
        <path
          d="M-74 -86V91M74 -86V91M86 -84L82 81"
          stroke={iceWhite}
          strokeOpacity=".6"
          strokeWidth="3"
        />
        <g transform={'translate(78 ' + (dy - 140) + ')'}>
          <path d="M0 0L17 -10H75L84 0L75 10H17Z" fill={gold} />
          {label(46, 6, n, blue, 18)}
        </g>
        <Brass x={-83} y={-102} />
        <Brass x={83} y={-102} />
      </g>
    );
  } else if (r.kind === 'scale') {
    phrase = t('Ľavá strana ', 'Left ') + left + ' kg · ' + t('pravá ', 'right ') + right + ' kg';
    body = (
      <g>
        <path d="M0 -55L-21 95L-72 105H72L21 95Z" fill="#5a4136" stroke={gold} strokeWidth="2" />
        <path d="M0 -41V83M-42 100H42" stroke={gold} strokeWidth="3" />
        <g transform={'translate(0 -61) rotate(' + theta + ')'}>
          <path
            d="M-104 0Q-48 4 0 -11Q48 4 104 0L104 7Q61 10 0 3Q-61 10 -104 7Z"
            stroke={gold}
            strokeWidth="2"
            fill="#b5773c"
          />
          {[-1, 1].map((dir, k) => (
            <g key={dir} transform={'translate(' + dir * 102 + ' 4) rotate(' + -theta + ')'}>
              <path
                d="M-52 97L0 0L52 97Q0 126 -52 97M0 0V97"
                stroke={gold}
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M-56 97H56L42 106Q0 124 -42 106Z"
                stroke={gold}
                strokeWidth="2"
                fill="#ae6333"
              />
              {repeat(k ? c : a, (i) => (
                <path
                  key={i}
                  transform={
                    'translate(' +
                    ((i % 3) - 1) * 21 +
                    ' ' +
                    (85 - Math.floor(i / 3) * 19) +
                    ') scale(.69)'
                  }
                  d={star5}
                  fill={gold}
                  stroke={glow}
                />
              ))}
              {(k ? d : b) > 0 && (
                <g transform={'translate(0 ' + (k ? (c ? 52 : 80) : 43) + ')'}>
                  <path d="M-19 12H19L15 -12H-15Z" fill={teal} stroke={glow} />
                  {label(0, 6, k ? d : b, blue, 17)}
                </g>
              )}
              {label(0, 135, (k ? right : left) + ' kg', teal)}
              <Brass x={0} y={0} r={6} />
            </g>
          ))}
          <path d="M-6 -8L0 -49L6 -8" fill={glow} />
        </g>
        <Brass x={0} y={-56} r={14} />
        <path d="M-19 -111Q0 -119 19 -111M0 -121V-112" stroke={teal} fill="none" strokeWidth="3" />
      </g>
    );
  } else if (r.kind === 'angle' || bearing) {
    const sweep = bearing ? n : b + c + n;
    const dest = bearing ? 0 : angle + a;
    phrase = bearing
      ? t('Smer ', 'Bearing ') + n + '°'
      : t('Oblúk ', 'Sweep ') + sweep + '° / ' + a + '°';
    body = (
      <g>
        <Rim />
        <circle r="96" fill="#0c3146" stroke={gold} strokeWidth="1.5" />
        {repeat(8, (i) => (
          <g key={i} transform={'rotate(' + 45 * i + ')'}>
            <path
              d="M0 -90L-8 -32L0 -7L8 -32Z"
              fill={i % 2 === 0 ? '#266271' : '#174759'}
              stroke="#327888"
              strokeWidth="1.2"
            />
          </g>
        ))}
        {!bearing && (
          <g transform={'rotate(' + angle + ')'} fill="none">
            <path d={arc(85, 0, b)} stroke={gold} strokeWidth="10" />
            {c > 0 && <path d={arc(85, b + 1, b + c)} stroke={red} strokeWidth="10" />}
            {n > 0 && <path d={arc(72, b + c, b + c + n)} stroke={teal} strokeWidth="7" />}
          </g>
        )}
        {repeat(4, (i) => (
          <g key={i} transform={'translate(' + polar(139, i * 90).join(' ') + ')'}>
            {label(0, 6, 90 * i + '°', glow, 17)}
          </g>
        ))}
        <path transform={'rotate(' + dest + ')'} d="M0 -98L-7 -117H7Z" fill={glow} />
        <g transform={'rotate(' + (sweep + (bearing ? 0 : angle)) + ')'}>
          <path
            d="M0 -104L-10 -25L-5 12L0 55L5 12L10 -25Z"
            fill={gold}
            stroke={blue}
            strokeWidth="2"
          />
          <path d="M0 -99L-7 -22L0 -13Z" fill={teal} />
          <circle cy="-79" r="3" fill={blue} />
        </g>
        <Brass x={0} y={0} r={15} />
        {bearing &&
          repeat(3, (i) => (
            <g key={i} transform={'rotate(' + (i * 120 + 55) + ') translate(0 -66) scale(.43)'}>
              <path d={filigree} fill={glow} />
            </g>
          ))}
      </g>
    );
  } else if (r.kind === 'tile') {
    const cols = c ? 2 * (a + n) : n * a;
    phrase =
      t(c ? 'Obvod ' : 'Obsah ', c ? 'Perimeter ' : 'Area ') +
      cols +
      ' / ' +
      b +
      (c ? ' m' : ' m²');
    body = (
      <g transform={'translate(' + -8 * side + ' ' + (-a * side) / 2 + ')'}>
        <rect
          x="-7"
          y="-7"
          width={16 * side + 14}
          height={a * side + 14}
          fill={blue}
          stroke={gold}
          strokeWidth="3"
        />
        {repeat(16, (i) => (
          <g key={i} transform={'translate(' + i * side + ' 0)'}>
            {repeat(a, (j) => (
              <path
                key={j}
                d={'M0 ' + j * side + 'h' + side + 'v' + side + 'H0Z'}
                fill={i < n ? (j % 2 ? '#218a98' : '#59d6ce') : '#124457'}
                stroke={blue}
                strokeWidth="1.6"
              />
            ))}
          </g>
        ))}
        <path d={'M' + n * side + ' -13v' + (a * side + 26)} stroke={glow} strokeWidth="4" />
        {label(-37, (a * side) / 2 + 6, a + ' m', glow, 18)}
        {label((n * side) / 2, a * side + 42, n + ' m', teal)}
        <path d={'M0 -18v-8h' + n * side + 'v8'} stroke={gold} strokeWidth="2" fill="none" />
        <Brass x={n * side} y={-7} />
      </g>
    );
  } else {
    phrase = t('Dĺžka ', 'Length ') + n + ' m';
    body = (
      <g>
        <path
          d={'M' + bx + ' ' + ty + 'V' + by + 'H' + tx + 'Z'}
          stroke={gold}
          strokeWidth="3"
          fill="#154355"
        />
        <path d={'M' + bx + ' ' + (by - 16) + 'h16v16'} fill="none" stroke={gold} strokeWidth="2" />
        <path
          d={'M' + bx + ' ' + ty + ' L' + ex + ' ' + ey}
          stroke={teal}
          strokeWidth="5"
          strokeDasharray="9 3"
        />
        {label(bx - 34, (by + ty) * 0.5 + 6, a + ' m', glow, 17)}
        {label((bx + tx) / 2, by + 31, (c ? n : b) + ' m', c ? teal : glow, 18)}
        {label((bx + tx) / 2 + 29, (by + ty) * 0.5 - 16, (c ? b : n) + ' m', c ? glow : teal, 18)}
        <Brass x={bx} y={ty} />
        <Brass x={tx} y={by} />
        <Brass x={ex} y={ey} r={6} />
      </g>
    );
  }
  return (
    <figure className="atMachine" data-grab={!!adjust}>
      <svg
        viewBox="-183 -154 366 308"
        aria-hidden="true"
        focusable="false"
        onPointerDown={start}
        onPointerMove={point}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
      >
        <path d="M-180 0H180 M0 -148V148" stroke={teal} opacity=".35" strokeDasharray="6 4" />
        {[60, 100, 148].map((r) => (
          <circle key={r} r={r} fill="none" stroke={teal} opacity=".21" />
        ))}
        {repeat(4, (i) => (
          <path
            key={i}
            transform={
              'translate(' + (i % 2 ? -151 : 151) + ' ' + (i < 2 ? -116 : 116) + ') scale(.45)'
            }
            d={filigree}
            fill={gold}
          />
        ))}
        {body}
      </svg>
      <figcaption>{phrase}</figcaption>
    </figure>
  );
}
const iceWhite = '#defdff';
function strike(ref, type) {
  // Non-musical foley. Dry wood, chain, splash and a long brass strike.
  try {
    const ctx = ref.current ?? (ref.current = new AudioContext());
    if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {});
    const t = ctx.currentTime,
      bright = type === 'lamp' || type === 'finish',
      splash = type === 'sail';
    const duration = splash ? 0.69 : bright ? 0.92 : type === 'tick' ? 0.08 : 0.2;
    const frames = Math.ceil(ctx.sampleRate * duration);
    const b = ctx.createBuffer(1, frames, ctx.sampleRate),
      arr = b.getChannelData(0);
    let seed = 501,
      slow = 0;
    for (let i = 0; i < frames; i++) {
      const s = i / ctx.sampleRate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      slow = 0.88 * slow + 0.12 * noise;
      const sine = (x) => Math.sin(2 * Math.PI * x * s);
      arr[i] =
        (1 - Math.exp(-1100 * s)) *
        (1 - s / duration) *
        (splash
          ? slow * 0.32 * (0.5 + 0.25 * sine(3) + 0.2 * sine(7))
          : bright
            ? 0.058 *
                (sine(701) + 0.56 * sine(1169) + 0.32 * sine(1751) + 0.23 * sine(2926)) *
                Math.exp(-s * 2) +
              noise * 0.04 * Math.exp(-108 * s)
            : type === 'bump'
              ? (0.12 * sine(143) + 0.05 * noise + 0.04 * sine(256)) * Math.exp(-18 * s)
              : (0.07 * noise + 0.1 * sine(type === 'tick' ? 822 : 486)) * Math.exp(-52 * s));
    }
    const source = ctx.createBufferSource();
    source.buffer = b;
    source.connect(ctx.destination);
    source.start(t);
  } catch {}
}
const bearings = [
  [
    'Za svetlami sa týči tretí ostrov. Mara rozvinie plachty a na nočnej oblohe rozozná Labuť.',
    'The third island rises behind the lights. Mara sets sail beneath the Swan.',
  ],
  [
    'Hodinár odomkne prístav. Na jeho bráne žiari druhé súhvezdie v tvare kľúča.',
    'The clockmaker opens the harbour. The second constellation shines over the gate in the shape of a key.',
  ],
  [
    'Strážkyňa nastaví ďalekohľad. Posledné súhvezdie sa vlní nad vodou ako veľryba.',
    'The keeper adjusts her telescope. The last constellation curls over the water like a whale.',
  ],
];
const skyNames = [
  ['Labuť', 'The Swan'],
  ['Kľúč', 'The Key'],
  ['Veľryba', 'The Whale'],
];
const constellations = [
  [
    [25, 84],
    [58, 61],
    [82, 61],
    [93, 41],
    [79, 27],
    [63, 39],
    [65, 51],
    [42, 38],
    [17, 40],
    [25, 84],
    [53, 106],
    [81, 108],
    [121, 89],
    [91, 89],
    [110, 69],
    [82, 61],
  ],
  [
    [22, 91],
    [70, 48],
    [73, 27],
    [98, 22],
    [115, 42],
    [103, 64],
    [83, 66],
    [70, 48],
    [82, 65],
    [34, 106],
    [23, 94],
    [34, 84],
    [45, 96],
    [53, 89],
    [43, 76],
  ],
  [
    [8, 54],
    [24, 40],
    [64, 39],
    [88, 62],
    [109, 61],
    [111, 38],
    [132, 31],
    [128, 54],
    [112, 70],
    [91, 84],
    [62, 92],
    [43, 104],
    [45, 88],
    [21, 81],
    [8, 66],
    [8, 54],
  ],
];
function Sign({ y }) {
  return (
    <svg viewBox="0 0 140 126" width="160" className="atSign" aria-hidden="true">
      <polyline
        stroke={gold}
        fill="none"
        strokeWidth="1.5"
        points={constellations[y].map((x) => x.join(',')).join(' ')}
      />
      {constellations[y].map(([x, z], i) => (
        <path
          key={i}
          style={{ animationDelay: i * 0.055 + 's' }}
          transform={'translate(' + x + ' ' + z + ') scale(' + (i % 4 === 0 ? 0.34 : 0.17) + ')'}
          d={filigree}
          fill={glow}
        />
      ))}
    </svg>
  );
}
function MapSpread({ t, j, state, year, dock, pickYear, read, gear }) {
  const count = lanterns(state, year);
  return (
    <>
      <div className="atTop">
        <h2 className="atName">{t('Hviezdny atlas', 'Star Atlas')}</h2>
        <div className="atChoice" role="group" aria-label={t('Ročník', 'Grade')}>
          <strong>{t('Ročník', 'Grade')}</strong>
          {repeat(3, (y) => (
            <button
              type="button"
              key={y}
              aria-pressed={year === y}
              onClick={() => pickYear(y)}
              aria-label={
                t('Ročník ', 'Grade ') + (y + 7) + (state.lens[y] ? ' · ' + skyNames[y][j] : '')
              }
              data-grade={y + 7}
            >
              {y + 7}
              {!!state.lens[y] && <Stars n={1} max={1} />}
            </button>
          ))}
        </div>
        {gear}
      </div>
      <div className="atArch">
        <svg
          className="atTrack"
          aria-hidden="true"
          viewBox="0 0 1000 500"
          preserveAspectRatio="none"
        >
          <path
            d="M175 275Q359 62 500 208T830 266"
            stroke="#fff1b1"
            fill="none"
            strokeWidth="1.6"
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
          {[
            [353, 146],
            [664, 316],
          ].map(([x, z], i) => (
            <path
              key={i}
              transform={'translate(' + x + ' ' + z + ') scale(.35)'}
              d={filigree}
              fill={glow}
            />
          ))}
        </svg>
        {ports.map((p, i) => {
          const n = state.trails[year * 3 + i].length;
          return (
            <button
              type="button"
              key={print[i]}
              className={'atPort atPort' + i}
              data-port={i}
              onClick={() => dock(i)}
              aria-label={
                p[j] +
                ' · ' +
                n +
                ' / 3 · ' +
                (n === 3 ? t('Navštíviť znova', 'Revisit') : t('Vyplávať', 'Sail'))
              }
              data-lit={n === 3}
            >
              <span className="atLand">
                <img alt="" width="600" height="440" src={src(i)} draggable="false" />
                {n === 3 && <span className="atLit" />}
              </span>
              <span className="atTitle">
                {p[j]}
                <Stars n={n} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="atBottom">
        <span className="atLog">
          {icon('sail')}
          {count === 3
            ? t('Všetky majáky svietia.', 'All three beacons are lit.')
            : t('Vyber ostrov a rozsvieť majáky.', 'Pick an island to light its beacon.')}
        </span>
        <button
          className="atBrass atPilot"
          onClick={() => read(count === 3 && !state.lens[year] ? 'dial' : 'log')}
          data-next={count === 3 && !state.lens[year]}
        >
          {icon('dial')}
          {state.lens[year]
            ? skyNames[year][j]
            : count === 3
              ? t('Nastaviť astroláb', 'Set the astrolabe')
              : t('Lodný denník', 'Voyage log')}{' '}
          <span>{count} / 3</span>
        </button>
      </div>
    </>
  );
}
function Settings({ t, dlg, state, change, blocked }) {
  return (
    <dialog className="atDialog" ref={dlg} aria-label={t('Kapitánova kajuta', 'Captain’s cabin')}>
      <button type="button" aria-label={t('Zavrieť', 'Close')} onClick={() => dlg.current.close()}>
        {icon('close')}
      </button>
      <h3>{t('Kapitánova kajuta', 'Captain’s cabin')}</h3>
      <p>
        {t(
          'Vyber ostrov. Každý ukrýva tri úlohy. Z posledného výsledku na každom ostrove vznikne smer plavby.',
          'Pick an island. Solve its three tasks. Your last reading from each island gives you a bearing for the voyage.',
        )}
      </p>
      <p>
        {t(
          'Napíš číslo alebo pohni posuvníkom šípkami. Enter overí výsledok. Escape ťa vráti na mapu.',
          'Type a number or use the arrow keys on the slider. Enter checks a reading. Escape returns to the chart.',
        )}
      </p>
      {[
        ['sound', 'Zvuky prístrojov', 'Instrument sounds'],
        ['still', 'Obmedziť pohyb', 'Reduce motion'],
        ['bold', 'Vyšší kontrast', 'High contrast'],
      ].map(([key, sk, en]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={state[key]}
            onChange={(e) => change(key, e.target.checked)}
          />
          {t(sk, en)}
        </label>
      ))}
      <p>
        {blocked
          ? t(
              'Ukladanie je zablokované. Hrať môžeš až do zatvorenia stránky.',
              'Saving is blocked. You can play until you leave the page.',
            )
          : t(
              'Postup sa ukladá iba v tomto prehliadači.',
              'Progress is stored only in this browser.',
            )}
      </p>
    </dialog>
  );
}
function ReadingLog({ t, j, year, state, read, dock, home }) {
  const ready = lanterns(state, year) === 3;
  return (
    <div className="atSheet atLedger">
      <p className="atEyebrow">
        {t('Lodný denník', 'Voyage log')} · {t('Ročník', 'Grade')} {year + 7}
      </p>
      <h3 tabIndex={-1} data-turn>
        {state.lens[year] ? skyNames[year][j] : t('Tri posledné merania', 'Three final readings')}
      </h3>
      <p>
        {t(
          'Na každom ostrove označ posledný výsledok na kružnici. Čísla sčítaj ako stupne a nastav astroláb.',
          'Mark the last reading from each island on the dial. Add the numbers as degrees and set the astrolabe.',
        )}
      </p>
      <div>
        {ports.map((name, i) => {
          const trail = state.trails[year * 3 + i];
          return (
            <button type="button" className="atLine" key={i} onClick={() => dock(i)}>
              <img alt="" src={src(i)} width="72" height="52" />
              <span>
                {name[j]}
                <Stars n={trail.length} />
              </span>
              <b>{trail[2] ? trail[2] + '°' : '—'}</b>
              {icon('go')}
            </button>
          );
        })}
      </div>
      {ready ? (
        <button
          className="atBrass"
          data-dial
          onClick={() => read(state.lens[year] ? 'win' : 'dial')}
        >
          {icon('dial')}
          {state.lens[year]
            ? t('Pozorovať oblohu', 'Watch the stars')
            : t('Nastaviť astroláb', 'Set the astrolabe')}
        </button>
      ) : (
        <button className="atBrass" onClick={home}>
          {icon('sail')}
          {t('Späť na mapu', 'Return to chart')}
        </button>
      )}
    </div>
  );
}
function Instrument({ state, t, j, year, which, step, advance, sound, ok, dial }) {
  const messages = [
    ['Zachyť vodu', 'Catch the rain'],
    ['Vyváž hodiny', 'Balance the clock'],
    ['Nasmeruj lúč', 'Guide the beam'],
    ['Zaskli záhradu', 'Glaze the garden'],
    ['Nalaď zvon', 'Adjust the bell'],
    ['Otoč zrkadlo', 'Turn the mirror'],
    ['Nájdi skratku', 'Find a shortcut'],
    ['Uvoľni prevod', 'Free the gears'],
    ['Ukotvi vežu', 'Anchor the tower'],
  ];
  const [value, set] = useState(''),
    [hint, show] = useState(0),
    [result, report] = useState('');
  const input = useRef(null),
    next = useRef(null),
    desk = useRef(null);
  const marks = state.trails.slice(year * 3, year * 3 + 3).map((a) => a[2]);
  const r = dial
    ? {
        kind: 'dial',
        marks: [],
        unit: ['°', '°'],
        max: 359,
        solve: keys[year],
        given: marks.join('° + ') + '° = x',
        sk: 'Na kružnici vyznač súčet troch posledných meraní. O koľko stupňov otočíš ručičku od severu?',
        en: 'Find the sum of your final readings. How many degrees should the hand turn clockwise from north?',
        cue: [
          'Pripočítaj tretí uhol k súčtu prvých dvoch.',
          'Add the first two angles, then the third.',
        ],
        example: [
          'Otočenia o 40°, 80° a 15° nasmerujú ručičku na 135°.',
          'Turns of 40°, 80° and 15° point the hand to 135°.',
        ],
        explain: [
          t('Správny smer plavby je ', 'The correct bearing is ') + keys[year] + '°.',
          t('Správny smer plavby je ', 'The correct bearing is ') + keys[year] + '°.',
        ],
      }
    : trials[which][step];
  const n = Math.min(r.max, Number(value) || 0),
    won = result === 'ok';
  const snap = useRef(-Infinity);
  const change = (x, knob = false) => {
    if (!/^[0-9]{0,3}$/.test(x)) return;
    set(x);
    report('');
    if (knob && performance.now() - snap.current > 68) {
      sound('tick');
      snap.current = performance.now();
    }
  };
  const bump = (by) => change(String(Math.max(0, Math.min(r.max, n + by))), true);
  const submit = (e) => {
    e.preventDefault();
    if (won) return;
    if (value === '' || Number(value) < 1 || Number(value) > r.max) {
      report('outside');
      input.current?.focus();
      sound('bump');
    } else if (n !== r.solve) {
      report(n > r.solve ? 'high' : 'low');
      sound('bump');
      show((p) => Math.max(1, p));
      input.current?.select();
    } else {
      ok(n);
      report('ok');
      sound(dial ? 'finish' : 'lamp');
    }
  };
  useEffect(() => {
    if (won) {
      next.current?.focus({ preventScroll: true });
      next.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [won]);
  const name = dial ? t('Astroláb', 'Astrolabe') : messages[which][j];
  return (
    <div className="atDesk" ref={desk} data-reading={r.kind} data-done={won}>
      <div className="atBox">
        <strong>{dial ? t('Posledná plavba', 'Final passage') : ports[which % 3][j]}</strong>
        <Meter r={r} n={n} t={t} bearing={dial} adjust={won ? null : change} />
        <div className="atBeam">
          <button
            disabled={won}
            aria-label={t('Ubrať jeden', 'Decrease by one')}
            type="button"
            onClick={() => bump(-1)}
          >
            {icon('less')}
          </button>
          <input
            disabled={won}
            type="range"
            min="0"
            max={r.max}
            step="1"
            value={n}
            aria-label={t('Nastavenie prístroja', 'Instrument setting')}
            aria-valuetext={n + ' ' + r.unit[j]}
            onChange={(e) => change(e.target.value, true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit(e);
            }}
            style={{ '--turn': (100 * n) / r.max + '%' }}
          />
          <button
            disabled={won}
            aria-label={t('Pridať jeden', 'Increase by one')}
            type="button"
            onClick={() => bump(1)}
          >
            {icon('more')}
          </button>
        </div>
      </div>
      <div className="atSheet atCard">
        <div className="atEyebrow">
          {dial
            ? t('Tri majáky', 'Three beacons')
            : t('Meranie ', 'Reading ') + (step + 1) + ' / 3'}
          <Stars n={dial ? 3 : step + Number(won)} />
        </div>
        <h3 data-turn tabIndex={-1}>
          {name}
        </h3>
        {!dial && <p className="atTale">{tales[which][j]}</p>}
        <p className="atQuestion">{j ? r.en : r.sk}</p>
        <strong className="atFormula">{j ? r.given.replace(' l · ', ' L · ') : r.given}</strong>
        <form onSubmit={submit} noValidate>
          <label className="atEntry">
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              type="text"
              autoComplete="off"
              maxLength="3"
              placeholder="?"
              aria-label={t('Tvoj výsledok v jednotkách ', 'Your answer in ') + r.unit[j]}
              readOnly={won}
              ref={input}
              value={value}
              onKeyDown={(e) => {
                if (!won && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                  e.preventDefault();
                  bump(e.key === 'ArrowUp' ? 1 : -1);
                }
              }}
              onChange={(e) => change(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              aria-invalid={!!result && !won}
              aria-describedby="atlasNote"
            />
            {r.unit[j]}
          </label>
          {!won ? (
            <button className="atBrass" type="submit">
              {icon('check')}
              {t('Overiť', 'Check')}
            </button>
          ) : (
            <button className="atBrass" data-next-task type="button" ref={next} onClick={advance}>
              {dial
                ? t('Ku hviezdam', 'See the stars')
                : step === 2
                  ? t('Rozsvietiť maják', 'Light beacon')
                  : t('Pokračovať', 'Continue')}
              {icon('go')}
            </button>
          )}
        </form>
        <div id="atlasNote" className="atNote" role="status" aria-live="polite">
          {won ? (
            <>
              <b>{t('Správne. ', 'Correct. ')}</b>
              {r.explain[j]}
            </>
          ) : result ? (
            <>
              <b>
                {result === 'outside'
                  ? t('Zadaj číslo od 1 do ', 'Enter a value from 1 to ') + r.max + '.'
                  : result === 'low'
                    ? t('Skús vyššie číslo.', 'Try a higher reading.')
                    : t('Skús nižšie číslo.', 'Try a lower reading.')}
              </b>
              {hint > 0 ? ' ' + r.cue[j] : ''}
            </>
          ) : hint > 0 ? (
            r.cue[j]
          ) : (
            ''
          )}
        </div>
        {!won && (
          <div className="atHints">
            {hint === 2 && <p>{r.example[j]}</p>}
            <button
              type="button"
              className="atHint"
              aria-expanded={hint > 0}
              onClick={() => {
                show((hint + 1) % 3);
                sound('page');
              }}
            >
              {icon('bulb')}
              {hint === 0
                ? t('Pomôcka', 'Get a hint')
                : hint === 1
                  ? t('Ukázať podobný príklad', 'See a worked example')
                  : t('Skryť pomôcky', 'Hide hints')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
function Constellation({ t, j, state, year, read, pickYear }) {
  const count = completed(state),
    next = state.lens.indexOf(0);
  return (
    <div className="atDawn">
      <div className="atSky">
        {count === 3 ? repeat(3, (y) => <Sign key={y} y={y} />) : <Sign y={year} />}
      </div>
      <div className="atEyebrow">
        {t('Súhvezdia', 'Constellations')} · {count} / 3
      </div>
      <h3 tabIndex={-1} data-turn>
        {count === 3 ? t('Cesta domov', 'Homeward bound') : skyNames[year][j]}
      </h3>
      <p>
        {count === 3
          ? t(
              'Labuť ukázala smer, kľúč odomkol prístav a veľryba previedla flotilu cez úžinu. Mara vrátila mosadznú hviezdu na prove poslednej lode. V zálive je opäť bezpečne.',
              'The Swan showed the way, the Key unlocked the harbour and the Whale led the fleet through the strait. Mara set the brass star back on the prow of the last ship. The bay is safe again.',
            )
          : bearings[year][j]}
      </p>
      <div className="atStarsRow">
        {next !== -1 && (
          <button type="button" className="atBrass" onClick={() => pickYear(next)}>
            {t('Ďalšia trasa', 'Next voyage')} · {next + 7}
            {icon('go')}
          </button>
        )}
        <button
          type="button"
          className={next === -1 ? 'atBrass' : 'atSide'}
          onClick={() => read('log')}
        >
          {icon('dial')}
          {t('Lodný denník', 'Voyage log')}
        </button>
      </div>
    </div>
  );
}
export default function StarAtlas({ t, en }) {
  const [state, assign] = useState(restore),
    [view, see] = useState('map'),
    [year, choose] = useState(0),
    [isle, setIsle] = useState(0),
    [step, stage] = useState(0);
  const [blocked, warn] = useState(false),
    [ready, started] = useState(false);
  const j = Number(en),
    which = year * 3 + isle;
  const shell = useRef(null),
    dlg = useRef(null),
    audio = useRef(null),
    initial = useRef(true);
  const sound = (type) => {
    if (state.sound) strike(audio, type);
  };
  const retain = (next, y = year) => {
    assign(next);
    warn(!save(setting, { ...next, year: y }));
  };
  useEffect(() => {
    const value = get(setting, null);
    const loaded = restore(value);
    if (Number.isInteger(value?.year) && value.year >= 0 && value.year <= 2) choose(value.year);
    assign(loaded);
    try {
      void window.localStorage.length;
    } catch {
      warn(true);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) assign({ ...loaded, still: true });
    started(true);
    return () => {
      audio.current?.close?.()?.catch?.(() => {});
      audio.current = null;
    };
  }, []);
  const home = () => {
    see('map');
    sound('page');
  };
  const read = (next) => {
    see(next);
    sound(next === 'win' ? 'finish' : 'page');
  };
  const dock = (i) => {
    setIsle(i);
    const n = state.trails[3 * year + i].length;
    stage(n % 3);
    see('task');
    sound('sail');
    if (state.ports[year] !== i) {
      const ports = state.ports.slice();
      ports[year] = i;
      retain({ ...state, ports });
    }
  };
  const pickYear = (y) => {
    choose(y);
    retain(state, y);
    sound('page');
    see('map');
  };
  const ok = (x) => {
    const next = view === 'dial' ? align(state, year, x) : attempt(state, which, x);
    if (next !== state) retain(next);
  };
  const advance = () => {
    if (view === 'dial') return read('win');
    if (step === 2) return read('beacon');
    sound('page');
    stage(step + 1);
  };
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    const el = shell.current;
    const dest = el.querySelector(
      view === 'map' ? '[data-port="' + state.ports[year] + '"]' : '[data-turn]',
    );
    if (!el.contains(document.activeElement) && document.activeElement !== document.body) return;
    dest?.focus({ preventScroll: true });
    const box = el.getBoundingClientRect();
    if (box.top < 0 || box.top > 120 || box.bottom > innerHeight + 65)
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [step, view]);
  const settings = (key, v) => {
    if (key === 'sound' && v) strike(audio, 'lamp');
    retain({ ...state, [key]: v });
  };
  const gear = (
    <button
      type="button"
      className="atButton"
      aria-haspopup="dialog"
      aria-label={t('Nastavenia a pomoc', 'Settings and help')}
      onClick={() => {
        dlg.current.showModal();
        sound('page');
      }}
    >
      {icon('gear')}
    </button>
  );
  const shared = { state, t, j, year, pickYear, read, dock, gear, home };
  const remaining = state.trails.slice(year * 3, year * 3 + 3).findIndex((a) => a.length < 3);
  return (
    <>
      <section
        className="starAtlas"
        ref={shell}
        aria-label={t('Hviezdny atlas', 'Star Atlas')}
        data-still={state.still}
        data-view={view}
        data-bold={state.bold}
        data-started={ready}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !dlg.current.open && view !== 'map') {
            e.stopPropagation();
            home();
          }
        }}
      >
        <div className="atVoyage">
          {view === 'map' ? (
            <MapSpread {...shared} />
          ) : (
            <>
              <div className="atTrail">
                <button type="button" className="atBack" onClick={home}>
                  {icon('back')}
                  {t('Mapa', 'Chart')}
                </button>
                <span>
                  {t('Ročník', 'Grade')} {year + 7} <i>✦</i>{' '}
                  {view === 'task' ? ports[isle][j] : t('Hviezdny atlas', 'Star Atlas')}
                </span>
                {gear}
              </div>
              {view === 'log' ? (
                <ReadingLog {...shared} />
              ) : view === 'win' ? (
                <Constellation {...shared} />
              ) : view === 'beacon' ? (
                <div className="atDawn atArrive">
                  <div className="atLand">
                    <img src={src(isle)} width="600" height="440" alt="" />
                    <span className="atLit" />
                  </div>
                  <div className="atEyebrow">
                    {t('Majáky', 'Beacons')} · {lanterns(state, year)} / 3
                  </div>
                  <h3 data-turn tabIndex={-1}>
                    {ports[isle][j]}
                  </h3>
                  <p>
                    {t(
                      'Maják svieti. Do lodného denníka si zapíš uhol podľa posledného merania.',
                      'The beacon is lit. Use your final reading as an angle in the log.',
                    )}{' '}
                    <b>{state.trails[which][2]}°</b>
                  </p>
                  <div className="atStarsRow">
                    {remaining !== -1 ? (
                      <button className="atBrass" onClick={() => dock(remaining)}>
                        {icon('sail')}
                        {ports[remaining][j]}
                      </button>
                    ) : !state.lens[year] ? (
                      <button className="atBrass" onClick={() => read('dial')}>
                        {icon('dial')}
                        {t('Nastaviť astroláb', 'Set the astrolabe')}
                      </button>
                    ) : null}
                    <button className="atSide" onClick={() => read('log')}>
                      {t('Lodný denník', 'Voyage log')}
                    </button>
                  </div>
                </div>
              ) : (
                <Instrument
                  key={view + which + '-' + step}
                  {...shared}
                  which={which}
                  step={step}
                  dial={view === 'dial'}
                  ok={ok}
                  advance={advance}
                  sound={sound}
                />
              )}
            </>
          )}
        </div>
        <Settings t={t} state={state} dlg={dlg} change={settings} blocked={blocked} />
        {blocked && (
          <div role="status" className="atWarning">
            {t(
              'Prehliadač nedovolil uložiť postup. Hra pokračuje iba v tejto karte.',
              'Storage is blocked. You can play for as long as this tab is open.',
            )}
          </div>
        )}
      </section>
      <div className="atProvenance">
        <strong>{t('Hviezdny atlas', 'Star Atlas')}</strong>
        <span>
          {t(
            'Samostatná webová hra vytvorená s pomocou AI. Pôvodný Numerion otvoríš tlačidlom Hrať.',
            'An independent, AI-assisted web game. Select Play to open the original Numerion.',
          )}
        </span>
        <a
          href="https://github.com/Ivan-Beneda/portfolio/blob/main/docs/STAR-ATLAS.md"
          target="_blank"
          rel="noreferrer"
        >
          {t('Kód a pravidlá Atlasu', 'Star Atlas code and rules')}
        </a>
      </div>
    </>
  );
}

// Original two-ink cutaways for the three items and the controls. No remote assets.
const icons = {
  undo: 'M3 11 9 5M3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
  redo: 'm21 11-6-6m6 6-6 6m5-6H10a6 6 0 0 0-6 6v2',
  pin: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  unlock: 'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0L16 6.5M12 14v3',
  arrow: 'M3 12h17M14 5l7 7-7 7',
  back: 'M21 12H4M10 5l-7 7 7 7',
  play: 'M4 7h15m-4-4 4 4-4 4m5 6H5m4-4-4 4 4 4',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18m-14 5 3 3 6-5',
  done: 'M3 12l6 6L21 5',
  down: 'M4 7l8 9 8-9',
  warning: 'M12 3 2 21h20ZM12 10v4m0 3v.2',
  minus: 'M5 12h14',
  circle: 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  star: 'm12 2 3 6.7 7 .9-5.3 5.1 1.4 7L12 18l-6.1 3.7 1.4-7L2 9.6l7-.9Z',
  edit: 'm4 15 11-11 5 5-11 11H4Zm8-8 5 5',
  more: 'M3 12h18m-9-9v18',
};
export function icon(name) {
  return (
    '<svg class="icon ' +
    name +
    '" width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="' +
    (name === 'star' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[name] +
    '"/></svg>'
  );
}
export const logo =
  '<svg class="stamp" aria-hidden="true" width="56" height="56" viewBox="0 0 64 64"><path fill="currentColor" d="M47 6v13l-12-5A19 19 0 0 0 15 40l-9 5A29 29 0 0 1 47 6Z"/><path fill="currentColor" d="M17 58V45l12 5a19 19 0 0 0 20-26l9-5a29 29 0 0 1-41 39Z"/><path fill="#c94b22" d="m22 23 10 5 10-5v14l-10 5-10-5z"/><path stroke="#fff9e8" stroke-width="2" d="M32 29v12"/></svg>';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const cut = (x, y, w, h, fill, r = 0) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  fill +
  '"/>';
const ink = '#103f3b',
  cream = '#fff9e9',
  sun = '#ffa52d',
  leaf = '#93cdb2',
  red = '#e35027';

function calculator() {
  const keys = range(30)
    .map((i) => {
      const col = i % 5,
        row = Math.floor(i / 5);
      const color = i === 29 || i === 4 ? red : i < 5 ? leaf : col > 2 ? ink : cream;
      return cut(8 + col * 15, 49 + row * 11, 11, 7, color, 1.3);
    })
    .join('');
  return (
    '<g transform="translate(49 10) rotate(-13 43 56)">' +
    cut(3, 5, 87, 120, ink, 7) +
    cut(0, 0, 87, 120, cream, 7) +
    cut(8, 9, 71, 29, leaf, 2) +
    cut(12, 13, 28, 21, ink, 1) +
    '<path d="M19 15v17m7-17v17m7-17v17" stroke="' +
    leaf +
    '" stroke-width=".8"/>' +
    '<path d="M48 18h6l-5 10m10-10h6l-7 10h7m6 0v-10m-3 3 3-3M12 43h38M55 43h4M65 43h12"/>' +
    '<g stroke-width="1.25">' +
    keys +
    '</g><path d="M71 107h5m-5 3h5" stroke="' +
    cream +
    '" stroke-width=".8"/></g>'
  );
}
function book() {
  return (
    '<g transform="translate(31 18) rotate(-11 60 51)">' +
    '<path d="M10 9H108v111H10a8 8 0 0 1-8-8V17a8 8 0 0 1 8-8" fill="' +
    ink +
    '"/>' +
    '<path d="M10 3H107v112H10q-8 0-8-8V11" fill="' +
    cream +
    '"/>' +
    '<path d="M9 108h93m-87 4h70" stroke-width=".7"/>' +
    '<path d="M72 104h14v23l-7-5-7 5z" fill="' +
    red +
    '"/>' +
    '<path d="M10 0H107v104H10q-8 0-8 8V8q0-8 8-8" fill="' +
    leaf +
    '"/>' +
    '<path d="M14 1v103M9 2v101M25 14h38m-38 5h20m36 74h18M81 97h18"/>' +
    '<circle cx="61" cy="58" r="31" fill="' +
    cream +
    '"/>' +
    '<path d="M50 72 65 40l14 32z" fill="' +
    sun +
    '"/>' +
    '<path d="m21 69 37-14 14 1 29-8m-30 9 29 2m-29-1 28 12" stroke="' +
    ink +
    '"/>' +
    '<circle cx="65" cy="57" r="3" fill="' +
    red +
    '"/></g>'
  );
}
function charger() {
  return (
    '<g transform="translate(2 5)"><g fill="none" stroke-width="11"><path d="M95 81C162 124 185-5 77 17 2 32 5 126 86 119c32-3 54-27 83-61"/><path d="M95 81C162 124 185-5 77 17 2 32 5 126 86 119c32-3 54-27 83-61" stroke="' +
    cream +
    '" stroke-width="6"/></g>' +
    '<g transform="translate(139 31) rotate(34 14 21)">' +
    cut(6, -6, 16, 19, leaf, 3) +
    cut(0, 6, 28, 34, cream, 6) +
    cut(9, 39, 10, 9, ink, 1) +
    '<path d="M7 34h14m-14-4h14"/></g><g transform="translate(35 42) rotate(-17 39 35)">' +
    cut(-21, 13, 37, 8, leaf, 4) +
    cut(-21, 43, 37, 8, leaf, 4) +
    cut(1, 5, 75, 64, ink, 11) +
    cut(0, 0, 74, 63, cream, 11) +
    cut(60, 14, 8, 34, red, 4) +
    '<path d="m40 10-22 26h13l-4 16 22-24H36z" fill="' +
    sun +
    '"/></g></g>'
  );
}
export function vignette(item) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 188 150" class="cutaway" stroke="' +
    ink +
    '" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<defs><pattern id="dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r=".78" fill="' +
    ink +
    '" stroke="none"/></pattern></defs><rect x="4" y="4" width="180" height="140" stroke="none" fill="url(#dots)"/>' +
    '<circle cx="88" cy="76" r="58" fill="#f3bd51" stroke="none"/>' +
    '<path d="M7 93Q34 10 150 41l6-8m-6 8-8-9m-14 100q42-27 43-59" stroke-width="1.5" stroke-dasharray="4 5"/>' +
    [calculator, book, charger][item]() +
    (item !== 2
      ? '<g transform="rotate(18 157 74)"><path d="M148 43h9v76l-4.5 12-4.5-12z" fill="' +
        cream +
        '"/><path d="M148 49h9v70h-9z" fill="' +
        red +
        '"/><path d="M151 127h3v2h-3Z"/></g>'
      : '') +
    '</svg>'
  );
}

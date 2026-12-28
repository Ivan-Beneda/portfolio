// Original stroke drawings. The ridge follows the sawtooth outline from the trail.
const strokes = {
  ridge:
    'M1 22 17 6l5 5 8-8 12 13 3-3 9 10 M11 22 22 11l3 3 4-5 12 13 M16 22l6-6 2 2 3-3 7 7 M32 5l1-2m4 5 2-1',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4.5 2.6C12.4 12.26 12 13 12 14m0 2.8v.2',
  close: 'M5 5 19 19M19 5 5 19',
  left: 'M15 5 8 12 15 19',
  right: 'M9 5 16 12 9 19',
  up: 'M5 15 12 8 19 15',
  down: 'M5 9 12 16 19 9',
  target: 'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0M2 12h5m5-10v5m5 5h5m-10 5v5m0-10h.01',
  pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
  play: 'M7 4 20 12 7 20z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13.5 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM3 21 21 3',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  shrink: 'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  tour: 'M3 17V5l6-2 6 3 6-2v13l-6 3-6-5-6 2ZM9 3v12m6-9v14',
  stop: 'M4 4h16v16H4z',
  clock: 'M3 8a9 9 0 1 1 0 8M3 4v4h4m5-1v5l3 2',
  still: 'M3 4h18v16H3zM3 16l5-6 5 5 3-3 5 5M17 8h.1',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
  haze: 'M3 15h18M6 19h12M7 15a5 5 0 1 1 10 0M12 4v2m-7 1 1.5 1.5M19 7l-1.5 1.5',
  moon: 'M20 14A9 9 0 0 1 10 4 8.5 8.5 0 1 0 20 14ZM17 4v5m-2.5-2.5h5',
  settings:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  camera: 'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 10h.25',
  lamp: 'M5 12 9 4h6l4 8H5ZM12 12v8m-4 0h8M17 12v4',
  lantern: 'M3 9 12 4l9 5H3ZM6 9l2 11h8l2-11M10 15l2-3 2 3-2 3ZM12 4V2',
  grid: 'M2 4h20v16H2ZM2 9h20M2 15h20M9 4v16m6-16v16',
  reset: 'M4 5v6h6M4 11a8 8 0 1 1 1.8 7',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
};
export function icon(name) {
  if (!Object.hasOwn(strokes, name)) throw Error('Glyph missing');
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${name === 'ridge' ? '55 26' : '24 24'}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
}

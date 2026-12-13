// Angles in degrees. Looking towards the model from +Z gives azimuth zero.
// A detail study has a local pivot in the original GLB coordinate system.
const overview = ['Celok', 'Overview'];
const profile = ['Profil', 'Side'];
const rear = ['Zozadu', 'Rear'];
const top = ['Zhora', 'Top'];
export const catalog = {
  pip: {
    title: ['Pip', 'Pip'], game: 'Copperwake', material: 'Jade',
    alt: [
      'Mosadzný kuriér so svietiacimi očami, červeným šálom a skladacími krídlami.',
      'Brass courier with luminous eyes, a red scarf and folding wings.',
    ],
    control: ['Krídla', 'Wings'], min: 0, max: 100, initial: 46, seconds: 8,
    views: [
      { label: overview, yaw: 150, pitch: 10 },
      { label: rear, yaw: 14, pitch: 13 },
      { label: profile, yaw: 90, pitch: 3 },
      { label: ['Prilba', 'Helmet'], yaw: 192, pitch: 7, anchor: 'Head', target: [0, .145, -.045], span: .66 },
    ],
  },
  tram: {
    title: ['Linka 47', 'Line 47'], game: 'Snowline 47', material: 'Cherry',
    alt: [
      'Červeno-krémová električka so zasneženou strechou, pantografom a dvomi podvozkami.',
      'Red and cream tram with a snowy roof, pantograph and two bogies.',
    ],
    control: ['Dvere', 'Doors'], min: 0, max: 100, initial: 0, seconds: 6,
    views: [
      { label: overview, yaw: 127, pitch: 14, narrow: [155, 22] },
      { label: profile, yaw: 90, pitch: 1 },
      { label: ['Dvere', 'Doors'], yaw: 103, pitch: 4, target: [1.32, 1.77, -3.68], span: 2.8 },
      { label: ['Podvozok', 'Bogie'], yaw: 97, pitch: -6, target: [.9, .51, -3.42], span: 2.94, wide: 1.53 },
    ],
  },
  tug: {
    title: ['Brízka', 'Brízka'], game: 'Harbor Shift', material: 'Baltic blue',
    alt: [
      'Prístavný remorkér s tmavomodrým trupom, komínom, pneumatikami a záchrannými kolesami.',
      'Harbour tug with a navy hull, funnel, tyre fenders and lifebuoys.',
    ],
    control: ['Náklon', 'Heel'], min: -10, max: 10, initial: 0, seconds: 6,
    views: [
      { label: overview, yaw: 34, pitch: 18, narrow: [53, 18] },
      { label: profile, yaw: 0, pitch: 3 },
      { label: top, yaw: 0, pitch: 89.9 },
      { label: ['Kormidelňa', 'Wheelhouse'], yaw: 46, pitch: 8, target: [.16, 1.4, .26], span: 2.1 },
    ],
  },
  lark: {
    title: ['Lark', 'Lark'], game: 'Solstice Drift', material: 'Coral',
    alt: [
      'Klzák s dvojitými krídlami, presklenou kabínou a dvomi svietiacimi turbínami.',
      'Glider with split wings, a glass canopy and a pair of luminous turbines.',
    ],
    control: ['Náklon', 'Bank'], min: -45, max: 45, initial: -12, seconds: 7,
    views: [
      { label: overview, yaw: 148, pitch: 24, narrow: [129, 32] },
      { label: rear, yaw: 8, pitch: 11 },
      { label: top, yaw: 180, pitch: 89.9 },
      { label: ['Turbína', 'Turbine'], yaw: 10, pitch: 6, target: [1.31, .065, 2.37], span: 1.6 },
    ],
  },
};

export function settings(search) {
  const params = new URLSearchParams(search);
  const model = params.get('model');
  const id = Object.hasOwn(catalog, model) ? model : 'pip';
  const lang = params.get('lang') === 'en' ? 'en' : 'sk';
  return { id, lang, item: catalog[id] };
}

export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

export function direction(view, ratio) {
  const narrow = view.narrow ? clamp((1.5 - ratio) / .77, 0, 1) : 0;
  const [yaw, pitch] = view.narrow || [0, 0];
  return {
    yaw: view.yaw + narrow * (yaw - view.yaw),
    pitch: view.pitch + narrow * (pitch - view.pitch),
  };
}
